#!/usr/bin/env python3
"""
Publish a rendered video to Instagram as a Reel or a Story, or an image as a post, through the
Instagram Graph API content publishing flow.

Instagram needs a Business or Creator account and a token from a Meta developer app
(docs/instagram-publish.md has the click-path). Two hosts serve the same publishing calls:
  * graph.instagram.com (default): "Instagram API with Instagram Login". No Facebook Page needed;
    the token is generated in the app dashboard for the Instagram account.
  * graph.facebook.com (--api facebook): "Instagram API with Facebook Login". The Instagram account
    is linked to a Facebook Page; set INSTAGRAM_USER_ID to the Instagram account's id.

The token is read from INSTAGRAM_ACCESS_TOKEN, else from the cache for --account in
_internal/.instagram/ (written by --save-token). A cached Instagram Login token is refreshed when it
has less than 10 days left (they last 60 days).

Publishing is three steps: create a media container, wait until Instagram has processed it, publish
it. A video is sent straight from disk with a resumable upload, so it needs no public URL. An image
must be at a public URL (--image-url), or the tool puts it on Cloudflare R2 for an hour when R2 is
configured (tools/file_transfer.py).

Examples:
  uv run tools/instagram_publish.py --check
  uv run tools/instagram_publish.py --video out/short.mp4 --caption "Three charts, one dataset. #dataviz"
  uv run tools/instagram_publish.py --project projects/my-video --json-out
  uv run tools/instagram_publish.py --video out/short.mp4 --story
  uv run tools/instagram_publish.py --image-url https://example.com/card.jpg --caption "New video today"
  uv run tools/instagram_publish.py --project projects/my-video --dry-run
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

import requests
from dotenv import load_dotenv

load_dotenv()
sys.path.insert(0, str(Path(__file__).parent))

GRAPH_VERSION = os.getenv("INSTAGRAM_GRAPH_VERSION", "v24.0")
HOSTS = {"instagram": "https://graph.instagram.com", "facebook": "https://graph.facebook.com"}
RUPLOAD = "https://rupload.facebook.com/ig-api-upload"

CAPTION_MAX = 2200
HASHTAGS_MAX = 30
MENTIONS_MAX = 20
REEL_MIN_SECONDS = 3
REEL_MAX_SECONDS = 15 * 60
STORY_MAX_SECONDS = 60
VIDEO_EXTS = {".mp4", ".mov"}
IMAGE_EXTS = {".jpg", ".jpeg", ".png"}
REFRESH_WHEN_DAYS_LEFT = 10
POLL_SECONDS = 5
PROCESS_TIMEOUT_SECONDS = 15 * 60
RETRIABLE_STATUS = (429, 500, 502, 503, 504)


class InstagramError(Exception):
    """An Instagram call failed; the message says what to do about it."""

    def __init__(self, msg: str, kind: str = "api", status: Optional[int] = None):
        super().__init__(msg)
        self.kind = kind
        self.status = status


def log(msg: str, level: str = "info"):
    """Print to stderr (stdout is reserved for --json-out)."""
    colors = {"info": "\033[94m", "success": "\033[92m", "error": "\033[91m", "warn": "\033[93m"}
    prefix = {"info": "->", "success": "OK", "error": "!!", "warn": "??"}
    print(f"{colors.get(level, '')}{prefix.get(level, '->')} {msg}\033[0m", file=sys.stderr)


def emit_json(payload: dict):
    print(json.dumps(payload))


# ---------------------------------------------------------------------------
# Tokens
# ---------------------------------------------------------------------------
def token_dir() -> Path:
    override = os.getenv("INSTAGRAM_TOKEN_DIR")
    if override:
        return Path(override)
    from config import find_workspace_root
    return find_workspace_root() / "_internal" / ".instagram"


def token_path_for(account: str) -> Path:
    safe = re.sub(r"[^A-Za-z0-9_.-]", "_", account) or "default"
    return token_dir() / f"token_{safe}.json"


def save_token(account: str, token: str, expires_in: Optional[int], api: str,
               user_id: Optional[str] = None) -> Path:
    record = {"access_token": token, "api": api, "user_id": user_id,
              "expires_at": time.time() + int(expires_in) if expires_in else None}
    path = token_path_for(account)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(record, indent=2))
    try:
        os.chmod(path, 0o600)
    except OSError:
        pass
    return path


def refresh_instagram_token(token: str) -> dict:
    """Swap an Instagram Login token for a fresh 60-day one."""
    r = requests.get(f"{HOSTS['instagram']}/refresh_access_token", timeout=60,
                     params={"grant_type": "ig_refresh_token", "access_token": token})
    if r.status_code != 200:
        raise InstagramError(f"Instagram refused the token refresh ({r.status_code}): {r.text[:300]}", "auth",
                             r.status_code)
    return r.json()


def get_access_token(account: str, api: str) -> tuple[str, str, Optional[str]]:
    """The token, where it came from, and a cached user id. Refreshes a cached token near expiry."""
    env = os.getenv("INSTAGRAM_ACCESS_TOKEN")
    if env:
        return env, "INSTAGRAM_ACCESS_TOKEN", None
    path = token_path_for(account)
    if not path.exists():
        raise InstagramError(
            "No Instagram token. Set INSTAGRAM_ACCESS_TOKEN (generate one in your Meta app's Instagram "
            "settings), or cache one with --save-token. See docs/instagram-publish.md.", "auth")
    record = json.loads(path.read_text())
    token, expires_at = record["access_token"], record.get("expires_at")
    if expires_at and time.time() > expires_at:
        raise InstagramError(f"The cached token for '{account}' expired; generate a new one and --save-token it.",
                             "auth")
    if (expires_at and record.get("api", "instagram") == "instagram"
            and expires_at - time.time() < REFRESH_WHEN_DAYS_LEFT * 86400):
        log(f"Refreshing the Instagram token for '{account}'", "info")
        fresh = refresh_instagram_token(token)
        token = fresh["access_token"]
        save_token(account, token, fresh.get("expires_in"), "instagram", record.get("user_id"))
    return token, str(path), record.get("user_id")


# ---------------------------------------------------------------------------
# API client
# ---------------------------------------------------------------------------
class Client:
    def __init__(self, token: str, api: str = "instagram", version: str = GRAPH_VERSION):
        self.token = token
        self.api = api
        self.base = f"{HOSTS[api]}/{version}"
        self.version = version
        self.session = requests.Session()
        self.session.headers.update({"Authorization": f"Bearer {token}"})

    def call(self, method: str, path: str, **kw) -> dict:
        for attempt in range(5):
            r = self.session.request(method, f"{self.base}{path}", timeout=120, **kw)
            if r.status_code in RETRIABLE_STATUS and attempt < 4:
                wait = 2 ** (attempt + 1)
                log(f"Instagram answered {r.status_code}; retrying in {wait}s", "warn")
                time.sleep(wait)
                continue
            if r.status_code >= 400:
                raise InstagramError(explain_error(r.status_code, r.text), "api", r.status_code)
            return r.json() if r.content else {}
        raise InstagramError("Instagram kept failing after retries.")

    def me(self) -> dict:
        if self.api == "instagram":
            return self.call("GET", "/me", params={"fields": "user_id,username,account_type"})
        uid = os.getenv("INSTAGRAM_USER_ID")
        if not uid:
            raise InstagramError("--api facebook needs INSTAGRAM_USER_ID (the Instagram account id linked to "
                                 "your Facebook Page).", "auth")
        data = self.call("GET", f"/{uid}", params={"fields": "id,username"})
        data["user_id"] = data.get("id")
        return data

    def publishing_limit(self, user_id: str) -> dict:
        data = self.call("GET", f"/{user_id}/content_publishing_limit", params={"fields": "quota_usage,config"})
        items = data.get("data") or [{}]
        return items[0]

    def create_container(self, user_id: str, params: dict) -> dict:
        return self.call("POST", f"/{user_id}/media", data=params)

    def container_status(self, container_id: str) -> dict:
        return self.call("GET", f"/{container_id}", params={"fields": "status_code,status"})

    def publish(self, user_id: str, container_id: str) -> dict:
        return self.call("POST", f"/{user_id}/media_publish", data={"creation_id": container_id})

    def permalink(self, media_id: str) -> Optional[str]:
        try:
            return self.call("GET", f"/{media_id}", params={"fields": "permalink"}).get("permalink")
        except InstagramError:
            return None

    def upload_video(self, container: dict, video: Path) -> None:
        """Send the file to the resumable upload address the container came with."""
        uri = container.get("uri") or f"{RUPLOAD}/{self.version}/{container['id']}"
        size = video.stat().st_size
        with open(video, "rb") as fh:
            r = requests.post(uri, data=fh, timeout=60 * 30, headers={
                "Authorization": f"OAuth {self.token}", "offset": "0", "file_size": str(size)})
        if r.status_code != 200:
            raise InstagramError(f"The video upload failed ({r.status_code}): {r.text[:300]}", "upload",
                                 r.status_code)


def explain_error(status: int, text: str) -> str:
    """Instagram's error with the fix that usually goes with it."""
    try:
        err = json.loads(text).get("error", {})
        message = err.get("error_user_msg") or err.get("message") or text
        code = err.get("code")
    except (ValueError, AttributeError):
        message, code = text, None
    message = str(message)[:400].rstrip(". ")
    hint = ""
    if status == 401 or code == 190:
        hint = " The token is wrong or expired: generate a new one."
    elif code in (10, 200) or status == 403:
        hint = " The token lacks a permission: instagram_business_content_publish (Instagram Login) or " \
               "instagram_content_publish (Facebook Login)."
    elif code == 9 or "limit" in message.lower():
        hint = " The publishing limit for the last 24 hours is reached: --check shows it."
    elif code == 36003 or "aspect ratio" in message.lower():
        hint = " Instagram refused the shape: a feed image is 4:5 to 1.91:1; tools/cutdown.py makes 9:16 video."
    return f"Instagram error {status}: {message}.{hint}"


def wait_for_container(client: Client, container_id: str, timeout: int = PROCESS_TIMEOUT_SECONDS,
                       poll: int = POLL_SECONDS, sleep=time.sleep) -> str:
    """Poll until Instagram has processed the container. Returns the final status code."""
    waited = 0
    while True:
        data = client.container_status(container_id)
        code = data.get("status_code")
        if code in ("FINISHED", "PUBLISHED"):
            return code
        if code in ("ERROR", "EXPIRED"):
            detail = data.get("status") or ""
            raise InstagramError(f"Instagram could not process the media ({code}). {detail}".strip() +
                                 " Check it is H.264 MP4 or MOV with AAC audio, 3 s to 15 min.", "media")
        if waited >= timeout:
            raise InstagramError(f"The media was still '{code}' after {timeout // 60} min "
                                 f"(container {container_id}); try again later.", "media")
        sleep(poll)
        waited += poll


# ---------------------------------------------------------------------------
# Building the post
# ---------------------------------------------------------------------------
def probe_video(path: Path) -> Optional[dict]:
    """Width, height and seconds from ffprobe, or None when it can't be read."""
    try:
        out = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
             "stream=width,height:format=duration", "-of", "json", str(path)],
            capture_output=True, text=True, timeout=30, check=True).stdout
        data = json.loads(out)
        stream = data["streams"][0]
        return {"width": int(stream["width"]), "height": int(stream["height"]),
                "seconds": float(data["format"]["duration"])}
    except (OSError, subprocess.SubprocessError, ValueError, KeyError, IndexError):
        return None


def count_hashtags(text: str) -> int:
    return len(re.findall(r"(?<![\w/])#\w+", text or ""))


def count_mentions(text: str) -> int:
    return len(re.findall(r"(?<![\w.])@[\w.]+", text or ""))


CAROUSEL_MIN, CAROUSEL_MAX = 2, 10


def kind_of(args) -> str:
    if getattr(args, "carousel", None):
        return "carousel"
    if args.video:
        return "story" if args.story else "reel"
    return "story_image" if args.story else "image"


def validate(args, kind: str, media_path: Optional[Path], shape: Optional[dict]) -> Optional[str]:
    """The first problem that would make Instagram refuse the post, or None."""
    if kind == "carousel":
        files = [Path(p) for p in args.carousel]
        if not CAROUSEL_MIN <= len(files) <= CAROUSEL_MAX:
            return f"A carousel takes {CAROUSEL_MIN} to {CAROUSEL_MAX} images; got {len(files)}."
        for p in files:
            if not p.is_file():
                return f"File not found: {p}"
            if p.suffix.lower() not in IMAGE_EXTS:
                return f"A carousel takes JPEG (or PNG, converted); got {p.suffix}."
    elif media_path is None and not args.image_url:
        return "Give --video, --image, --image-url, --carousel or --project."
    if media_path is not None and not media_path.is_file():
        return f"File not found: {media_path}"
    if kind in ("reel", "story"):
        if media_path.suffix.lower() not in VIDEO_EXTS:
            return f"A Reel or Story takes MP4 or MOV; got {media_path.suffix}."
        if shape:
            if shape["seconds"] < REEL_MIN_SECONDS:
                return f"The video is {shape['seconds']:.1f}s; Instagram needs at least {REEL_MIN_SECONDS} s."
            limit = STORY_MAX_SECONDS if kind == "story" else REEL_MAX_SECONDS
            if shape["seconds"] > limit:
                return f"The video is {shape['seconds']:.0f}s; a {kind} can be at most {limit} s."
    elif media_path is not None and media_path.suffix.lower() not in IMAGE_EXTS:
        return f"An image post takes JPEG (or PNG, converted); got {media_path.suffix}."
    caption = args.caption or ""
    if len(caption) > CAPTION_MAX:
        return f"The caption is {len(caption)} characters; Instagram allows {CAPTION_MAX}."
    if count_hashtags(caption) > HASHTAGS_MAX:
        return f"The caption has {count_hashtags(caption)} hashtags; Instagram allows {HASHTAGS_MAX}."
    if count_mentions(caption) > MENTIONS_MAX:
        return f"The caption has {count_mentions(caption)} @mentions; Instagram allows {MENTIONS_MAX}."
    if kind.startswith("story") and caption:
        return "A Story has no caption; leave --caption out, or post a Reel."
    return None


def post_notes(kind: str, caption: Optional[str], shape: Optional[dict]) -> list[str]:
    """Advice before publishing, never a refusal."""
    notes = []
    if kind in ("reel", "image", "carousel") and not caption:
        notes.append("no caption: it is what people and Instagram search read under the post.")
    if kind in ("reel", "image", "carousel") and caption and count_hashtags(caption) == 0:
        notes.append("no hashtags: three to five that name the topic help the post be found.")
    if shape and kind in ("reel", "story") and shape["width"] >= shape["height"]:
        notes.append(f"the video is {shape['width']}x{shape['height']}. Reels and Stories fill the screen at "
                     "9:16; tools/cutdown.py --platform reels makes that version.")
    return notes


def build_container_params(args, kind: str, image_url: Optional[str] = None,
                           children: Optional[list] = None) -> dict:
    """The POST /{user}/media form fields."""
    params: dict = {}
    if kind == "reel":
        params.update({"media_type": "REELS", "upload_type": "resumable",
                       "share_to_feed": "false" if args.no_feed else "true"})
        if args.thumb_offset is not None:
            params["thumb_offset"] = str(int(args.thumb_offset * 1000))
        if args.cover_url:
            params["cover_url"] = args.cover_url
        if getattr(args, "trial", False):  # shown to non-followers first; graduate it by hand in the app
            params["trial_params"] = json.dumps({"graduation_strategy": "MANUAL"})
    elif kind == "story":
        params.update({"media_type": "STORIES", "upload_type": "resumable"})
    elif kind == "carousel":
        params["media_type"] = "CAROUSEL"
        params["children"] = ",".join(children) if children else "<child container ids>"
    else:
        params["image_url"] = image_url or "<image_url>"
        if kind == "story_image":
            params["media_type"] = "STORIES"
        if args.alt_text:
            params["alt_text"] = args.alt_text
    if args.caption and not kind.startswith("story"):
        params["caption"] = args.caption
    if args.collaborators:
        params["collaborators"] = json.dumps([c.strip().lstrip("@") for c in args.collaborators.split(",")
                                              if c.strip()])
    if args.ai_generated:
        params["is_ai_generated"] = "true"
    return params


def jpeg_for(path: Path) -> Path:
    """Instagram takes JPEG only: a PNG is converted to a temporary JPEG."""
    if path.suffix.lower() in (".jpg", ".jpeg"):
        return path
    from PIL import Image
    out = Path(tempfile.mkdtemp()) / (path.stem + ".jpg")
    Image.open(path).convert("RGB").save(out, "JPEG", quality=95)
    return out


def public_image_url(path: Path) -> tuple[str, Optional[str]]:
    """Put an image on R2 for an hour and return its URL and object key."""
    from file_transfer import upload_to_r2
    url, key = upload_to_r2(str(path), "instagram")
    if not url:
        raise InstagramError("An image post needs a public URL. Pass --image-url, or configure R2 "
                             "(/setup, R2_* in .env) so the tool can host the file for an hour.", "validation")
    return url, key


# ---------------------------------------------------------------------------
# Projects
# ---------------------------------------------------------------------------
def project_defaults(project: Path) -> dict:
    """Video and caption from project.json, read defensively."""
    data = json.loads((project / "project.json").read_text())
    out: dict = {}
    render = data.get("render") if isinstance(data.get("render"), dict) else {}
    if render.get("file") and (project / render["file"]).is_file():
        out["video"] = project / render["file"]
    elif (project / "out").is_dir():
        renders = sorted((project / "out").glob("*.mp4"), key=lambda p: p.stat().st_mtime)
        if renders:
            out["video"] = renders[-1]
    publish = data.get("publish") if isinstance(data.get("publish"), dict) else {}
    ig = publish.get("instagram") if isinstance(publish.get("instagram"), dict) else {}
    if ig.get("caption"):
        out["caption"] = ig["caption"]
    else:
        title = data.get("title") or data.get("name")
        parts = [p for p in (title, data.get("description")) if p]
        if parts:
            out["caption"] = "\n\n".join(parts)
    return out


def record_in_project(project: Path, result: dict) -> None:
    """Write the post into project.json under publish.instagram, keeping everything else."""
    path = project / "project.json"
    data = json.loads(path.read_text())
    publish = data.setdefault("publish", {})
    if not isinstance(publish, dict):
        return
    entry = publish.setdefault("instagram", {})
    entry.update({k: result[k] for k in ("mediaId", "url", "kind", "username") if result.get(k)})
    entry["publishedAt"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------
def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Publish a Reel, Story or image post to Instagram (Graph API content publishing).",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="Setup and every option: docs/instagram-publish.md")
    what = p.add_argument_group("what to publish")
    what.add_argument("--video", help="Video for a Reel (or a Story with --story): MP4 or MOV")
    what.add_argument("--image", help="JPEG or PNG for an image post (needs R2 to host it, or use --image-url)")
    what.add_argument("--image-url", help="Public JPEG URL for an image post")
    what.add_argument("--carousel", nargs="+", metavar="IMAGE",
                      help=f"{CAROUSEL_MIN} to {CAROUSEL_MAX} JPEG or PNG files for one carousel post, in order "
                           "(hosted on R2 for an hour)")
    what.add_argument("--project", help="Project folder: video and caption from project.json, and the post "
                                        "written back to it")
    what.add_argument("--story", action="store_true", help="Publish as a Story instead of a Reel or post")
    meta = p.add_argument_group("the post")
    cap = meta.add_mutually_exclusive_group()
    cap.add_argument("--caption", help=f"Caption, up to {CAPTION_MAX} characters, {HASHTAGS_MAX} hashtags")
    cap.add_argument("--caption-file", help="Read the caption from a file")
    meta.add_argument("--thumb-offset", type=float, help="Seconds into the Reel for its cover frame")
    meta.add_argument("--cover-url", help="Public image URL for the Reel's cover")
    meta.add_argument("--alt-text", help="Alt text for an image post")
    meta.add_argument("--collaborators", help="Comma-separated usernames to invite as collaborators")
    meta.add_argument("--no-feed", action="store_true", help="Show the Reel in the Reels tab only, not the feed")
    meta.add_argument("--trial", action="store_true",
                      help="Post as a trial Reel: shown to non-followers first, shared to followers when you choose")
    meta.add_argument("--ai-generated", action="store_true", help="Label the post as made with AI")
    acct = p.add_argument_group("account")
    acct.add_argument("--api", choices=sorted(HOSTS), default=os.getenv("INSTAGRAM_API", "instagram"),
                      help="instagram: Instagram Login, graph.instagram.com (default); "
                           "facebook: Facebook Login, graph.facebook.com")
    acct.add_argument("--account", default="default", help="Name for the cached token (several accounts)")
    acct.add_argument("--check", action="store_true", help="Check the token, the account and today's quota")
    acct.add_argument("--save-token", metavar="TOKEN", help="Cache a token for --account (refreshed near expiry)")
    acct.add_argument("--expires-in", type=int, default=60 * 86400,
                      help="Seconds the --save-token token lasts (default 60 days)")
    run = p.add_argument_group("run")
    run.add_argument("--dry-run", action="store_true", help="Validate and print the request without publishing")
    run.add_argument("--allow-copy", action="store_true",
                     help="Publish even if the caption fails tools/copy_lint.py")
    run.add_argument("--json-out", action="store_true", help="One machine-readable JSON line on stdout")
    return p


def fail(args, msg: str, kind: str, code: int = 1, **extra):
    log(msg, "error")
    if args.json_out:
        emit_json({"success": False, "error": msg, "errorType": kind, **extra})
    sys.exit(code)


def main():
    args = build_parser().parse_args()
    r2_key = None
    try:
        if args.save_token:
            path = save_token(args.account, args.save_token, args.expires_in, args.api)
            log(f"Token cached for '{args.account}' at {path}", "success")
            if args.json_out:
                emit_json({"success": True, "action": "save-token", "account": args.account})
            sys.exit(0)

        if args.caption_file:
            args.caption = Path(args.caption_file).read_text().strip()

        project = Path(args.project) if args.project else None
        if project:
            if not (project / "project.json").is_file():
                fail(args, f"No project.json in {project}", "validation")
            for key, value in project_defaults(project).items():
                if key == "video" and (args.video or args.image or args.image_url):
                    continue
                if key == "caption" and args.story:
                    continue
                if not getattr(args, key, None):
                    setattr(args, key, str(value))

        kind = kind_of(args)
        media_path = Path(args.video or args.image) if (args.video or args.image) else None

        if not args.check:
            shape = probe_video(media_path) if args.video and media_path.is_file() else None
            err = validate(args, kind, media_path, shape)
            if err:
                fail(args, err, "validation")
            if args.caption and not args.allow_copy:
                from copy_lint import lint_text
                found = [f"caption: '{m}' is {why}" for m, why in lint_text(args.caption)]
                if found:
                    fail(args, "Copy lint refused the post (fix the wording, or --allow-copy if it's meant):\n  "
                         + "\n  ".join(found), "copy", findings=found)
            for note in post_notes(kind, args.caption, shape):
                log(f"Note: {note}", "warn")

            if args.dry_run:
                params = build_container_params(args, kind, args.image_url)
                log(f"Dry run: the {kind} container request (nothing published):", "info")
                print(json.dumps(params, indent=2), file=sys.stderr)
                try:
                    get_access_token(args.account, args.api)
                    auth = "ready"
                except InstagramError as e:
                    auth = str(e)
                log(f"Auth: {auth}", "success" if auth == "ready" else "warn")
                if args.json_out:
                    emit_json({"success": True, "dryRun": True, "kind": kind, "params": params,
                               "authReady": auth == "ready", "shape": shape})
                sys.exit(0)

        token, source, cached_uid = get_access_token(args.account, args.api)
        client = Client(token, args.api)
        me = client.me()
        user_id = me.get("user_id") or cached_uid
        if not user_id:
            fail(args, "Instagram did not return the account id; check the token's account.", "auth")

        if args.check:
            limit = client.publishing_limit(user_id)
            quota = limit.get("config", {}).get("quota_total")
            log(f"Token from {source}; account '{me.get('username')}' ({me.get('account_type', 'unknown type')}), "
                f"id {user_id}; posts in the last 24 h: {limit.get('quota_usage')}"
                + (f" of {quota}" if quota else ""), "success")
            if me.get("account_type") == "PERSONAL":
                log("A personal account cannot publish through the API: switch it to Business or Creator.", "warn")
            if args.json_out:
                emit_json({"success": True, "action": "check", "username": me.get("username"), "userId": user_id,
                           "accountType": me.get("account_type"), "api": args.api,
                           "quotaUsage": limit.get("quota_usage"), "quotaTotal": quota})
            sys.exit(0)

        # --- Publish ----------------------------------------------------------------
        r2_keys = []
        children = None
        if kind == "carousel":
            log(f"Hosting {len(args.carousel)} images on R2 for an hour", "info")
            children = []
            for p in args.carousel:
                url_i, key_i = public_image_url(jpeg_for(Path(p)))
                r2_keys.append(key_i)
                child = client.create_container(user_id, {"image_url": url_i, "is_carousel_item": "true"})
                wait_for_container(client, child["id"])
                children.append(child["id"])
        image_url = args.image_url
        if kind in ("image", "story_image") and not image_url:
            log("Hosting the image on R2 for an hour", "info")
            image_url, r2_key = public_image_url(jpeg_for(media_path))

        container = client.create_container(user_id, build_container_params(args, kind, image_url, children))
        container_id = container["id"]
        if kind in ("reel", "story"):
            log(f"Uploading {media_path.stat().st_size / 1e6:.1f} MB", "info")
            client.upload_video(container, media_path)
        log("Waiting for Instagram to process the media", "info")
        wait_for_container(client, container_id)
        media_id = client.publish(user_id, container_id)["id"]
        url = client.permalink(media_id)
        result = {"success": True, "mediaId": media_id, "url": url, "kind": kind, "containerId": container_id,
                  "username": me.get("username"), "api": args.api}
        log(f"Published: {url or media_id}", "success")
        if project:
            record_in_project(project, result)
            log(f"Recorded in {project / 'project.json'} under publish.instagram", "info")
        if args.json_out:
            emit_json(result)
    except InstagramError as e:
        fail(args, str(e), e.kind, status=e.status)
    except requests.RequestException as e:
        fail(args, f"Could not reach Instagram: {e}", "network")
    finally:
        for key in [r2_key] + list(locals().get("r2_keys") or []):
            if key:
                try:
                    from file_transfer import delete_from_r2
                    delete_from_r2(key)
                except Exception:
                    pass


if __name__ == "__main__":
    main()
