#!/usr/bin/env python3
"""
Search and download free stock photos from Pixabay (Content License: free for commercial use, no
attribution needed; the photographer is still credited in the JSON this tool writes).

Needs a free API key in PIXABAY_API_KEY: log in at pixabay.com and open pixabay.com/api/docs, where
the key is shown. Pixabay reads the key from the URL, so it has to be an environment variable (a
network secret, which is sent as a header, does not reach it). Pixabay asks API users to download
images rather than link to them, which is what this tool does. Images come at up to 1280 px.

Same interface as tools/pexels_photos.py:
  uv run tools/pixabay_photos.py search "cozy living room" --limit 5
  uv run tools/pixabay_photos.py get 1835923 --out photos/1.jpg
  uv run tools/pixabay_photos.py pick "scandinavian bedroom" --out photos/2.jpg --skip 1835923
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
API = "https://pixabay.com/api/"
ORIENTATION = {"portrait": "vertical", "landscape": "horizontal", "square": "all"}


class PixabayError(Exception):
    pass


def _key() -> str:
    key = os.getenv("PIXABAY_API_KEY")
    if not key:
        raise PixabayError("PIXABAY_API_KEY is not set (log in at pixabay.com, the key is on pixabay.com/api/docs).")
    return key


def _get(**params) -> dict:
    r = requests.get(API, params={"key": _key(), **params}, timeout=60)
    if r.status_code in (400, 401, 403) and "key" in r.text.lower():
        raise PixabayError(f"Pixabay refused the key ({r.status_code}): check PIXABAY_API_KEY.")
    if r.status_code == 429:
        raise PixabayError("Pixabay rate limit reached (100 requests a minute).")
    r.raise_for_status()
    return r.json()


def slim(hit: dict) -> dict:
    return {"id": hit["id"], "width": hit.get("imageWidth"), "height": hit.get("imageHeight"),
            "alt": hit.get("tags"), "photographer": hit.get("user"), "page": hit.get("pageURL"),
            "src": hit.get("largeImageURL") or hit.get("webformatURL")}


def search(query: str, orientation: str = "portrait", limit: int = 20, s=None) -> list[dict]:
    data = _get(q=query[:100], image_type="photo", orientation=ORIENTATION[orientation], safesearch="true",
                per_page=max(3, min(limit, 200)), order="popular")
    return [slim(h) for h in data.get("hits", [])]


def get(photo_id: int, s=None) -> dict:
    hits = _get(id=photo_id).get("hits", [])
    if not hits:
        raise PixabayError(f"No Pixabay photo with id {photo_id}.")
    return slim(hits[0])


def download(photo: dict, out: Path, s=None) -> Path:
    out.parent.mkdir(parents=True, exist_ok=True)
    r = requests.get(photo["src"], timeout=120)
    r.raise_for_status()
    out.write_bytes(r.content)
    return out


PEOPLE = {"girl", "woman", "women", "man", "men", "people", "person", "child", "children", "kid", "boy",
           "model", "portrait", "lady", "baby", "family", "couple", "face", "hand", "hands", "selfie",
          "dog", "puppy", "cat", "kitten", "pet", "animal", "bird", "corgi", "horse"}


def tags_of(photo: dict) -> set[str]:
    return {t.strip().lower() for t in (photo.get("alt") or "").split(",") if t.strip()}


def score(photo: dict, query: str) -> int:
    """How many words of the query the photo's tags contain."""
    words = {w.lower() for w in query.split() if len(w) > 2}
    tag_words = {w for t in tags_of(photo) for w in t.split()}
    return len(words & tag_words)


def pick(query: str, out: Path, skip: Optional[set] = None, orientation: str = "portrait",
         allow_people: bool = False) -> dict:
    """The unused photo whose tags match the query best (popular first on a tie), downloaded to out.
    Photos tagged with people are left out unless allow_people."""
    candidates = []
    for rank, photo in enumerate(search(query, orientation, 60)):
        if skip and photo["id"] in skip:
            continue
        if orientation == "portrait" and (photo["height"] or 0) < (photo["width"] or 0):
            continue
        if (photo.get("src") or "").lower().endswith(".png"):  # cut-outs with transparency, not photos
            continue
        if not allow_people and {w for t in tags_of(photo) for w in t.split()} & PEOPLE:
            continue
        candidates.append((-score(photo, query), rank, photo))
    if not candidates:
        raise PixabayError(f"No unused {orientation} photo on Pixabay for '{query}'.")
    photo = min(candidates, key=lambda c: (c[0], c[1]))[2]
    download(photo, out)
    return photo


def main():
    p = argparse.ArgumentParser(description="Free stock photos from Pixabay.")
    sub = p.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("search")
    a.add_argument("query")
    a.add_argument("--orientation", default="portrait", choices=tuple(ORIENTATION))
    a.add_argument("--limit", type=int, default=10)
    b = sub.add_parser("get")
    b.add_argument("id", type=int)
    b.add_argument("--out", required=True)
    c = sub.add_parser("pick")
    c.add_argument("query")
    c.add_argument("--out", required=True)
    c.add_argument("--skip", default="", help="Comma-separated photo ids already used")
    c.add_argument("--orientation", default="portrait", choices=tuple(ORIENTATION))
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
    except (PixabayError, requests.RequestException) as e:
        print(f"!! {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
