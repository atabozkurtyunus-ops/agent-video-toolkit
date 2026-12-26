#!/usr/bin/env python3
"""Publish to an Instagram professional account and read how its posts do.

Uses the Instagram Graph API with a long-lived token. Nothing goes out without
--publish: every publish command is a dry run first, which checks the caption
(copy lint, and the brand's ad label) and the media, then prints what it would post.

Commands:
    uv run tools/instagram.py whoami
    uv run tools/instagram.py limit
    uv run tools/instagram.py insights [--limit 12] [--save]
    uv run tools/instagram.py post   --image slide.jpg --caption-file caption.txt [--publish]
    uv run tools/instagram.py carousel --image s1.jpg --image s2.jpg ... --caption-file c.txt [--publish]
    uv run tools/instagram.py reel   --video reel.mp4 --caption-file caption.txt [--cover-frame 1500] [--publish]

Media can be a public https URL or a local file. Instagram fetches media from a URL,
so a local file is uploaded first with tools/file_transfer.py (Cloudflare R2 when
configured, see docs/modal-setup.md "Cloudflare R2").

Environment:
    INSTAGRAM_ACCESS_TOKEN  long-lived token for the account
    INSTAGRAM_USER_ID       the Instagram professional account id
    INSTAGRAM_API           "facebook" for a token from Facebook Login (graph.facebook.com),
                            anything else for Instagram Login (graph.instagram.com)
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

import requests

TOOLS = Path(__file__).resolve().parent
ROOT = TOOLS.parent
sys.path.insert(0, str(TOOLS))

API_VERSION = "v21.0"
CAPTION_MAX = 2200
HASHTAG_MAX = 30
CAROUSEL_MAX = 10
# Brands whose posts are ads (affiliate links): the caption must carry the label.
AD_LABEL = re.compile(r"\b(Werbung|Anzeige)\b", re.IGNORECASE)


# --------------------------------------------------------------------------- API


def _base() -> str:
    host = "graph.facebook.com" if os.getenv("INSTAGRAM_API", "").lower() == "facebook" else "graph.instagram.com"
    return f"https://{host}/{API_VERSION}"


def _creds() -> tuple[str, str]:
    token, user = os.getenv("INSTAGRAM_ACCESS_TOKEN"), os.getenv("INSTAGRAM_USER_ID")
    if not token or not user:
        sys.exit("Error: set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_USER_ID")
    return token, user


def api(method: str, path: str, **params) -> dict:
    token, _ = _creds()
    params["access_token"] = token
    if method == "GET":
        r = requests.get(f"{_base()}/{path}", params=params, timeout=60)
    else:
        r = requests.post(f"{_base()}/{path}", data=params, timeout=120)
    data = r.json() if r.content else {}
    if "error" in data:
        err = data["error"]
        raise RuntimeError(f"Instagram API: {err.get('message')} (code {err.get('code')})")
    return data


# ----------------------------------------------------------------------- checks


def check_caption(caption: str, brand: str | None, ad: bool) -> list[str]:
    """Problems that stop a publish. An empty list means the caption may go out."""
    problems = []
    if len(caption) > CAPTION_MAX:
        problems.append(f"caption is {len(caption)} characters; Instagram allows {CAPTION_MAX}")
    tags = re.findall(r"#\w+", caption)
    if len(tags) > HASHTAG_MAX:
        problems.append(f"{len(tags)} hashtags; Instagram allows {HASHTAG_MAX}")
    from copy_lint import brand_rules, lint_text

    rules = brand_rules(brand) if brand else None
    for match, why in lint_text(caption, rules):
        if not why.startswith("check:"):
            problems.append(f"copy lint: '{match}' is {why}")
    if ad:
        first = caption.strip().splitlines()[0] if caption.strip() else ""
        if not AD_LABEL.search(first):
            problems.append('an ad needs "Werbung" or "Anzeige" in the caption\'s first line')
    return problems


def caption_notes(caption: str, brand: str | None) -> list[str]:
    """Brand "check" hits: claims to verify on the day, not a refusal."""
    if not brand:
        return []
    from copy_lint import brand_rules, lint_text

    return [f"check: '{m}' {why[len('check: '):]}" for m, why in lint_text(caption, brand_rules(brand))
            if why.startswith("check:")]


def is_ad_brand(brand: str | None) -> bool:
    """A brand whose copy.md has a Disclosure section posts ads."""
    if not brand:
        return False
    copy_md = ROOT / "brands" / brand / "copy.md"
    return copy_md.exists() and "## Disclosure" in copy_md.read_text()


# ------------------------------------------------------------------------ media


def media_url(src: str, dry_run: bool) -> str:
    """A public URL for a media source: as is for a URL, uploaded for a local file."""
    if re.match(r"https?://", src):
        return src
    path = Path(src)
    if not path.exists():
        sys.exit(f"Error: media not found: {src}")
    if dry_run:
        return f"(local file {path.name}, uploaded on --publish)"
    from file_transfer import upload_to_storage

    url, _ = upload_to_storage(str(path), "instagram")
    if not url:
        sys.exit("Error: could not upload the media. Instagram needs a public URL; configure Cloudflare R2 "
                 "(docs/modal-setup.md) or pass an https URL.")
    return url


def wait_ready(container: str, timeout: int = 600) -> None:
    """Video containers process before they can publish."""
    start = time.time()
    while time.time() - start < timeout:
        status = api("GET", container, fields="status_code,status").get("status_code")
        if status == "FINISHED":
            return
        if status in ("ERROR", "EXPIRED"):
            raise RuntimeError(f"Instagram could not process the media ({status})")
        time.sleep(5)
    raise RuntimeError("Instagram took too long to process the media")


def publish(container: str) -> dict:
    _, user = _creds()
    post_id = api("POST", f"{user}/media_publish", creation_id=container)["id"]
    return api("GET", post_id, fields="id,permalink,timestamp,media_type")


# --------------------------------------------------------------------- commands


def cmd_whoami(_args) -> dict:
    _, user = _creds()
    return api("GET", user, fields="id,username,name,followers_count,media_count")


def cmd_limit(_args) -> dict:
    _, user = _creds()
    data = api("GET", f"{user}/content_publishing_limit", fields="config,quota_usage")
    return data.get("data", [{}])[0]


REEL_METRICS = "reach,saved,shares,total_interactions,views"
POST_METRICS = "reach,saved,shares,total_interactions"


def cmd_insights(args) -> dict:
    _, user = _creds()
    account = api("GET", user, fields="username,followers_count,media_count")
    media = api("GET", f"{user}/media", limit=args.limit,
                fields="id,caption,media_type,media_product_type,timestamp,like_count,comments_count,permalink")
    rows, note = [], None
    for m in media.get("data", []):
        metrics = REEL_METRICS if m.get("media_product_type") == "REELS" else POST_METRICS
        stats = {}
        if note is None:
            try:
                for item in api("GET", f"{m['id']}/insights", metric=metrics).get("data", []):
                    values = item.get("values")
                    stats[item["name"]] = values[0]["value"] if values else item.get("total_value", {}).get("value")
            except RuntimeError as e:
                if "code 10)" in str(e):  # the token lacks instagram_manage_insights: say it once
                    note = ("Reach, saves and shares need the instagram_manage_insights permission on the "
                            "token; likes and comments are shown without it.")
                else:
                    stats["error"] = str(e)
        rows.append({
            "date": m.get("timestamp", "")[:10],
            "type": m.get("media_product_type") or m.get("media_type"),
            "caption": (m.get("caption") or "").splitlines()[0][:60] if m.get("caption") else "",
            "likes": m.get("like_count"),
            "comments": m.get("comments_count"),
            **stats,
            "permalink": m.get("permalink"),
        })
    result = {"account": account, "posts": rows, "taken": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    if note:
        result["note"] = note
    if args.save:
        out = ROOT / "_internal" / "instagram" / account["username"]
        out.mkdir(parents=True, exist_ok=True)
        path = out / f"{result['taken'][:10]}.json"
        path.write_text(json.dumps(result, indent=2, ensure_ascii=False))
        result["saved"] = str(path.relative_to(ROOT))
    return result


def _caption(args) -> str:
    if args.caption_file:
        return Path(args.caption_file).read_text().strip()
    return (args.caption or "").strip()


def _gate(args, caption: str) -> bool:
    """Check the caption; return True to publish, False for a dry run. Exit on a refusal."""
    ad = is_ad_brand(args.brand) and not args.not_ad
    problems = check_caption(caption, args.brand, ad)
    for note in caption_notes(caption, args.brand):
        print(f"Note: {note}", file=sys.stderr)
    if problems and not args.allow_copy:
        sys.exit("Refused:\n  " + "\n  ".join(problems))
    return bool(args.publish)


def cmd_post(args) -> dict:
    caption = _caption(args)
    go = _gate(args, caption)
    url = media_url(args.image, not go)
    if not go:
        return {"dryRun": True, "type": "IMAGE", "image": url, "caption": caption}
    _, user = _creds()
    container = api("POST", f"{user}/media", image_url=url, caption=caption)["id"]
    return publish(container)


def cmd_carousel(args) -> dict:
    if not 2 <= len(args.image) <= CAROUSEL_MAX:
        sys.exit(f"Error: a carousel takes 2 to {CAROUSEL_MAX} images")
    caption = _caption(args)
    go = _gate(args, caption)
    urls = [media_url(src, not go) for src in args.image]
    if not go:
        return {"dryRun": True, "type": "CAROUSEL", "images": urls, "caption": caption}
    _, user = _creds()
    children = []
    for url in urls:
        kind = {"video_url": url, "media_type": "VIDEO"} if url.lower().endswith((".mp4", ".mov")) else {"image_url": url}
        child = api("POST", f"{user}/media", is_carousel_item="true", **kind)["id"]
        if "video_url" in kind:
            wait_ready(child)
        children.append(child)
    container = api("POST", f"{user}/media", media_type="CAROUSEL", children=",".join(children), caption=caption)["id"]
    wait_ready(container)
    return publish(container)


def cmd_reel(args) -> dict:
    caption = _caption(args)
    go = _gate(args, caption)
    url = media_url(args.video, not go)
    if not go:
        return {"dryRun": True, "type": "REELS", "video": url, "caption": caption,
                "shareToFeed": not args.reels_only}
    _, user = _creds()
    params = {"media_type": "REELS", "video_url": url, "caption": caption,
              "share_to_feed": "false" if args.reels_only else "true"}
    if args.cover_frame is not None:
        params["thumb_offset"] = str(args.cover_frame)
    container = api("POST", f"{user}/media", **params)["id"]
    wait_ready(container)
    return publish(container)


# ------------------------------------------------------------------------- main


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("whoami", help="the account the token reaches")
    sub.add_parser("limit", help="posts used of the 24-hour publishing limit")
    ins = sub.add_parser("insights", help="reach, saves, shares and interactions per recent post")
    ins.add_argument("--limit", type=int, default=12)
    ins.add_argument("--save", action="store_true", help="keep a dated snapshot in _internal/instagram/")

    def publishing(sp):
        sp.add_argument("--caption", help="caption text")
        sp.add_argument("--caption-file", help="caption from a file (keeps line breaks)")
        sp.add_argument("--brand", help="brand profile for copy rules; an ad brand needs Werbung in line one")
        sp.add_argument("--not-ad", action="store_true", help="this post has no affiliate link or paid partner")
        sp.add_argument("--allow-copy", action="store_true", help="publish despite copy lint findings")
        sp.add_argument("--publish", action="store_true", help="actually post; without it this is a dry run")

    post = sub.add_parser("post", help="one image")
    post.add_argument("--image", required=True)
    publishing(post)
    car = sub.add_parser("carousel", help="2 to 10 images (or videos), in order")
    car.add_argument("--image", action="append", required=True)
    publishing(car)
    reel = sub.add_parser("reel", help="a Reel from a 9:16 MP4")
    reel.add_argument("--video", required=True)
    reel.add_argument("--cover-frame", type=int, help="cover at this many milliseconds into the video")
    reel.add_argument("--reels-only", action="store_true", help="don't also show it in the profile grid")
    publishing(reel)

    args = p.parse_args()
    handler = {"whoami": cmd_whoami, "limit": cmd_limit, "insights": cmd_insights,
               "post": cmd_post, "carousel": cmd_carousel, "reel": cmd_reel}[args.cmd]
    try:
        result = handler(args)
    except RuntimeError as e:
        print(f"Error: {e}", file=sys.stderr)
        return 1
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
