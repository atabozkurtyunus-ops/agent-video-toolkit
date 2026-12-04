#!/usr/bin/env python3
"""
Search and download free stock photos from Pexels (free for commercial use, no attribution needed;
the photographer is still credited in the JSON this tool writes).

Needs a free API key from pexels.com/api in PEXELS_API_KEY (Pexels reads it from the Authorization
header with no prefix). In a cloud session the key can be a network secret for api.pexels.com instead;
then set PEXELS_API_KEY to any value.

  uv run tools/pexels_photos.py search "cozy living room winter" --orientation portrait --limit 5
  uv run tools/pexels_photos.py get 1571460 --out photos/1.jpg
  uv run tools/pexels_photos.py pick "scandinavian bedroom" --out photos/2.jpg --skip 1571460,1643383
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path
from typing import Optional

import requests
from dotenv import load_dotenv

load_dotenv()
API = "https://api.pexels.com/v1"


class PexelsError(Exception):
    pass


def session() -> requests.Session:
    key = os.getenv("PEXELS_API_KEY")
    if not key:
        raise PexelsError("PEXELS_API_KEY is not set (a free key from pexels.com/api).")
    s = requests.Session()
    s.headers.update({"Authorization": key})
    return s


def _get(s: requests.Session, path: str, **params) -> dict:
    r = s.get(f"{API}{path}", params=params, timeout=60)
    if r.status_code == 401:
        raise PexelsError("Pexels refused the key (401): check PEXELS_API_KEY.")
    if r.status_code == 429:
        raise PexelsError("Pexels rate limit reached (200 requests an hour, 20,000 a month).")
    r.raise_for_status()
    return r.json()


def slim(photo: dict) -> dict:
    return {"id": photo["id"], "width": photo["width"], "height": photo["height"], "alt": photo.get("alt"),
            "photographer": photo.get("photographer"), "page": photo.get("url"),
            "src": photo["src"].get("large2x") or photo["src"]["original"]}


def search(query: str, orientation: str = "portrait", limit: int = 10, s=None) -> list[dict]:
    s = s or session()
    data = _get(s, "/search", query=query, orientation=orientation, per_page=min(limit, 80), size="large")
    return [slim(p) for p in data.get("photos", [])]


def get(photo_id: int, s=None) -> dict:
    return slim(_get(s or session(), f"/photos/{photo_id}"))


def download(photo: dict, out: Path, s=None) -> Path:
    out.parent.mkdir(parents=True, exist_ok=True)
    r = (s or requests).get(photo["src"], timeout=120)
    r.raise_for_status()
    out.write_bytes(r.content)
    return out


def pick(query: str, out: Path, skip: Optional[set] = None, orientation: str = "portrait") -> dict:
    """The first photo for the query that is not in skip, downloaded to out."""
    s = session()
    for photo in search(query, orientation, 30, s):
        if skip and photo["id"] in skip:
            continue
        if orientation == "portrait" and photo["height"] < photo["width"]:
            continue
        download(photo, out)
        return photo
    raise PexelsError(f"No unused {orientation} photo on Pexels for '{query}'.")


def main():
    p = argparse.ArgumentParser(description="Free stock photos from Pexels.")
    sub = p.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("search")
    a.add_argument("query")
    a.add_argument("--orientation", default="portrait", choices=("portrait", "landscape", "square"))
    a.add_argument("--limit", type=int, default=10)
    b = sub.add_parser("get")
    b.add_argument("id", type=int)
    b.add_argument("--out", required=True)
    c = sub.add_parser("pick")
    c.add_argument("query")
    c.add_argument("--out", required=True)
    c.add_argument("--skip", default="", help="Comma-separated photo ids already used")
    c.add_argument("--orientation", default="portrait", choices=("portrait", "landscape", "square"))
    args = p.parse_args()
    try:
        if args.cmd == "search":
            print(json.dumps(search(args.query, args.orientation, args.limit), indent=2, ensure_ascii=False))
        elif args.cmd == "get":
            photo = get(args.id)
            download(photo, Path(args.out))
            print(json.dumps(photo, ensure_ascii=False))
        else:
            skip = {int(x) for x in args.skip.split(",") if x.strip()}
            print(json.dumps(pick(args.query, Path(args.out), skip, args.orientation), ensure_ascii=False))
    except (PexelsError, requests.RequestException) as e:
        print(f"!! {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
