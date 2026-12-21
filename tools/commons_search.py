#!/usr/bin/env python3
"""
Find and download images from Wikimedia Commons, with licence and author.

Coins, paintings, maps and photographs of historical subjects. No key is needed. The tool sends one
API request per search (search, licence and author together), waits between requests, and obeys the
server's Retry-After when Commons answers 429, so it does not get the machine's address blocked.

Usage:
    # List matches with licence and author
    uv run tools/commons_search.py --query "Valens solidus"

    # Download the top usable match (square-cropped width 800 px) with a credit file beside it
    uv run tools/commons_search.py --query "Valens solidus" --output art/valens.jpg --width 800

    # Download one file by its Commons title
    uv run tools/commons_search.py --title "File:Romulus_Augustulus__RIC_X_3419_obverse.jpg" --output art/romulus.jpg

Writes `<name>.attribution.txt` next to each download: licence, author, source page. CC BY and CC BY-SA
images must be credited in the video and its description; run the credit line past copy_lint like any text.
By default only licences that allow commercial use are accepted. Do not use a file without reading its
credit file: Commons licence data is copied from the uploader and not guaranteed.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
from pathlib import Path

import requests

sys.path.insert(0, str(Path(__file__).parent))
from win_encoding import ensure_utf8_output

API = "https://commons.wikimedia.org/w/api.php"
HEADERS = {"User-Agent": "agent-video-toolkit/1.0 (open-source video toolkit; image research)"}
TIMEOUT = 40
GAP = 2.0            # seconds between requests
MAX_RETRY_WAIT = 120  # longest Retry-After we sit through
OK_LICENSES = ("pd", "public domain", "cc0", "cc by", "cc-by", "cc by-sa", "cc-by-sa", "attribution")
BLOCKED = ("nc", "nd", "fair use", "non-free")

_last = 0.0


def _get(url: str, params: dict | None = None, stream: bool = False) -> requests.Response:
    """GET with spacing and Retry-After handling."""
    global _last
    for attempt in range(5):
        wait = GAP - (time.time() - _last)
        if wait > 0:
            time.sleep(wait)
        r = requests.get(url, params=params, headers=HEADERS, timeout=TIMEOUT, stream=stream)
        _last = time.time()
        if r.status_code != 429:
            r.raise_for_status()
            return r
        delay = int(r.headers.get("retry-after", "30") or 30)
        if delay > MAX_RETRY_WAIT:
            sys.exit(f"Commons asks for a {delay}s pause (rate limit). Try again later; do not hammer it.")
        print(f"429 from Commons, waiting {delay}s ...", file=sys.stderr)
        time.sleep(delay + 1)
    sys.exit("Commons kept answering 429. Try again later.")


def _meta(info: dict, key: str) -> str:
    v = (info.get("extmetadata") or {}).get(key, {}).get("value", "")
    return re.sub(r"<[^>]+>", "", v).strip()


def _record(page: dict) -> dict | None:
    ii = (page.get("imageinfo") or [None])[0]
    if not ii:
        return None
    lic = _meta(ii, "LicenseShortName")
    return {
        "title": page["title"],
        "licence": lic,
        "author": _meta(ii, "Artist"),
        "credit": _meta(ii, "Credit"),
        "description": _meta(ii, "ImageDescription")[:160],
        "page": ii.get("descriptionurl", ""),
        "url": ii.get("thumburl") or ii.get("url", ""),
        "size": f"{ii.get('width')}x{ii.get('height')}",
        "usable": usable(lic),
    }


def usable(licence: str) -> bool:
    low = licence.lower()
    if not low or any(re.search(rf"\b{b}\b", low) for b in BLOCKED):
        return False
    return any(low.startswith(o) or o in low for o in OK_LICENSES)


def search(query: str, limit: int, width: int) -> list[dict]:
    p = {
        "action": "query", "format": "json", "generator": "search", "gsrsearch": f"{query} filetype:bitmap",
        "gsrnamespace": 6, "gsrlimit": limit, "prop": "imageinfo", "iiprop": "url|size|extmetadata",
        "iiurlwidth": width,
    }
    pages = _get(API, p).json().get("query", {}).get("pages", {})
    recs = [_record(pg) for pg in sorted(pages.values(), key=lambda x: x.get("index", 0))]
    return [r for r in recs if r]


def by_title(title: str, width: int) -> dict:
    p = {"action": "query", "format": "json", "titles": title, "prop": "imageinfo",
         "iiprop": "url|size|extmetadata", "iiurlwidth": width}
    pages = _get(API, p).json().get("query", {}).get("pages", {})
    rec = _record(next(iter(pages.values()))) if pages else None
    if not rec:
        sys.exit(f"Not found on Commons: {title}")
    return rec


def download(rec: dict, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    with _get(rec["url"], stream=True) as r:
        out.write_bytes(r.content)
    credit = (
        f"File: {rec['title']}\nLicence: {rec['licence']}\nAuthor: {rec['author'] or '(not stated)'}\n"
        f"Credit: {rec['credit']}\nSource: {rec['page']}\nDownloaded: {time.strftime('%Y-%m-%d')}\n"
        "Check the source page before publishing. CC BY / CC BY-SA need the author named in the video "
        "and description.\n"
    )
    out.with_suffix(".attribution.txt").write_text(credit, encoding="utf-8")
    print(f"saved {out} ({rec['size']}) + {out.with_suffix('.attribution.txt').name}")


def main() -> None:
    ensure_utf8_output()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--query", help="search words (English works best)")
    ap.add_argument("--title", help="exact Commons file title, e.g. File:Name.jpg")
    ap.add_argument("--output", help="download here; the top usable match, or the --title file")
    ap.add_argument("--limit", type=int, default=8)
    ap.add_argument("--width", type=int, default=1200, help="download width in px (default 1200)")
    ap.add_argument("--any-licence", action="store_true", help="also accept files whose licence is unclear")
    a = ap.parse_args()
    if not (a.query or a.title):
        ap.error("give --query or --title")

    if a.title:
        recs = [by_title(a.title, a.width)]
    else:
        recs = search(a.query, a.limit, a.width)
        if not recs:
            sys.exit("No matches.")

    for i, r in enumerate(recs):
        flag = "ok " if r["usable"] else "NO "
        print(f"[{i}] {flag}{r['title']}  {r['size']}  {r['licence'] or '?'}  by {r['author'][:50] or '?'}")

    if a.output:
        pick = next((r for r in recs if r["usable"] or a.any_licence), None)
        if not pick:
            sys.exit("None of the matches has a licence this tool accepts (use --any-licence to override).")
        download(pick, Path(a.output))


if __name__ == "__main__":
    main()
