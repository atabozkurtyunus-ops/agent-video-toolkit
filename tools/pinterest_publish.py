#!/usr/bin/env python3
"""
Publish a rendered video or an image to Pinterest as a Pin, through the Pinterest API v5.

Pinterest acts on behalf of a Pinterest account, so it needs an OAuth access token from a
Pinterest developer app (docs/pinterest-publish.md has the click-path). The token is read from,
in order:
  1. PINTEREST_ACCESS_TOKEN (a token generated in the developer portal, or any valid token)
  2. the cached token for --account in _internal/.pinterest/ (written by --auth-code),
     refreshed with PINTEREST_APP_ID and PINTEREST_APP_SECRET when it has expired

A video Pin takes three calls: register the upload (POST /media), send the file to the
upload URL Pinterest returns, then wait until the media is processed and create the Pin
(POST /pins). An image Pin is a single POST /pins with the image inline.

Examples:
  # Is the token good, which account is it, which boards are there
  uv run tools/pinterest_publish.py --check

  # Publish a video Pin to a board by name, cover frame at 2 s
  uv run tools/pinterest_publish.py --video out/short.mp4 --board "Videos" \\
      --title "One chart, three designs" --description "How the same data reads three ways." \\
      --link https://example.com --cover-time 2

  # Take the video, title and description from a project and write the Pin back to it
  uv run tools/pinterest_publish.py --project projects/my-video --board "Videos"

  # An image Pin
  uv run tools/pinterest_publish.py --image out/thumb.png --board "Videos" --title "Thumbnail"

  # Validate everything and print the request without publishing
  uv run tools/pinterest_publish.py --video out/short.mp4 --board "Videos" --title "T" --dry-run
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import re
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
from urllib.parse import urlencode

import requests
from dotenv import load_dotenv

load_dotenv()
sys.path.insert(0, str(Path(__file__).parent))

API_BASE = "https://api.pinterest.com/v5"
SANDBOX_BASE = "https://api-sandbox.pinterest.com/v5"
AUTHORIZE_URL = "https://www.pinterest.com/oauth/"
SCOPES = "boards:read,boards:write,pins:read,pins:write,user_accounts:read"

# Limits from Pinterest's OpenAPI description (PinCreate).
TITLE_MAX = 100
DESCRIPTION_MAX = 800
ALT_TEXT_MAX = 500
LINK_MAX = 2048
VIDEO_EXTS = {".mp4", ".mov", ".m4v"}
IMAGE_TYPES = {".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}
AI_DISCLOSURES = ("AI_MODIFIED", "SYNTHETIC_PERFORMER")
MEDIA_POLL_SECONDS = 5
MEDIA_TIMEOUT_SECONDS = 15 * 60
RETRIABLE_STATUS = (429, 500, 502, 503, 504)


class PinterestError(Exception):
    """A Pinterest call failed; the message says what to do about it."""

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
    override = os.getenv("PINTEREST_TOKEN_DIR")
    if override:
        return Path(override)
    from config import find_workspace_root
    return find_workspace_root() / "_internal" / ".pinterest"


def token_path_for(account: str) -> Path:
    safe = re.sub(r"[^A-Za-z0-9_.-]", "_", account) or "default"
    return token_dir() / f"token_{safe}.json"


def save_token(account: str, data: dict) -> Path:
    """Cache a token response, with an absolute expiry, readable only by the owner."""
    now = time.time()
    record = {
        "access_token": data["access_token"],
        "refresh_token": data.get("refresh_token"),
        "scope": data.get("scope"),
        "expires_at": now + int(data.get("expires_in") or 0) if data.get("expires_in") else None,
        "refresh_token_expires_at": (now + int(data["refresh_token_expires_in"])
                                     if data.get("refresh_token_expires_in") else None),
    }
    path = token_path_for(account)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(record, indent=2))
    try:
        os.chmod(path, 0o600)
    except OSError:
        pass
    return path


def app_credentials() -> tuple[str, str]:
    app_id, secret = os.getenv("PINTEREST_APP_ID"), os.getenv("PINTEREST_APP_SECRET")
    if not app_id or not secret:
        raise PinterestError("PINTEREST_APP_ID and PINTEREST_APP_SECRET are needed for this step "
                             "(the app's ID and secret key from developers.pinterest.com/apps).", "auth")
    return app_id, secret


def token_request(base: str, form: dict) -> dict:
    app_id, secret = app_credentials()
    basic = base64.b64encode(f"{app_id}:{secret}".encode()).decode()
    r = requests.post(f"{base}/oauth/token", data=form, timeout=60,
                      headers={"Authorization": f"Basic {basic}"})
    if r.status_code != 200:
        raise PinterestError(f"Pinterest refused the token request ({r.status_code}): {r.text[:300]}", "auth",
                             r.status_code)
    return r.json()


def get_access_token(account: str, base: str) -> tuple[str, str]:
    """The token to use and where it came from. Refreshes a cached token that has expired."""
    env = os.getenv("PINTEREST_ACCESS_TOKEN")
    if env:
        return env, "PINTEREST_ACCESS_TOKEN"
    path = token_path_for(account)
    if not path.exists():
        raise PinterestError(
            "No Pinterest token. Set PINTEREST_ACCESS_TOKEN (generate one on your app's page at "
            "developers.pinterest.com/apps), or log in with --auth-url and --auth-code. "
            "See docs/pinterest-publish.md.", "auth")
    record = json.loads(path.read_text())
    expires_at = record.get("expires_at")
    if expires_at and time.time() > expires_at - 300:
        if not record.get("refresh_token"):
            raise PinterestError(f"The cached token for '{account}' has expired and has no refresh token; "
                                 "log in again with --auth-url and --auth-code.", "auth")
        log(f"Refreshing the Pinterest token for '{account}'", "info")
        fresh = token_request(base, {"grant_type": "refresh_token", "refresh_token": record["refresh_token"]})
        fresh.setdefault("refresh_token", record["refresh_token"])
        save_token(account, fresh)
        return fresh["access_token"], str(path)
    return record["access_token"], str(path)


# ---------------------------------------------------------------------------
# API client
# ---------------------------------------------------------------------------
class Client:
    def __init__(self, token: str, base: str = API_BASE):
        self.base = base
        self.session = requests.Session()
        self.session.headers.update({"Authorization": f"Bearer {token}"})

    def call(self, method: str, path: str, **kw) -> dict:
        for attempt in range(5):
            r = self.session.request(method, f"{self.base}{path}", timeout=120, **kw)
            if r.status_code in RETRIABLE_STATUS and attempt < 4:
                wait = int(r.headers.get("Retry-After") or 2 ** (attempt + 1))
                log(f"Pinterest answered {r.status_code}; retrying in {wait}s", "warn")
                time.sleep(wait)
                continue
            if r.status_code >= 400:
                raise PinterestError(explain_error(r.status_code, r.text, self.base), "api", r.status_code)
            return r.json() if r.content else {}
        raise PinterestError("Pinterest kept failing after retries.")

    def user_account(self) -> dict:
        return self.call("GET", "/user_account")

    def boards(self) -> list[dict]:
        out, bookmark = [], None
        while True:
            params = {"page_size": 100}
            if bookmark:
                params["bookmark"] = bookmark
            page = self.call("GET", "/boards", params=params)
            out.extend(page.get("items", []))
            bookmark = page.get("bookmark")
            if not bookmark:
                return out

    def create_board(self, name: str, privacy: str, description: Optional[str]) -> dict:
        body = {"name": name, "privacy": privacy}
        if description:
            body["description"] = description
        return self.call("POST", "/boards", json=body)

    def register_video(self) -> dict:
        return self.call("POST", "/media", json={"media_type": "video"})

    def media_status(self, media_id: str) -> dict:
        return self.call("GET", f"/media/{media_id}")

    def create_pin(self, body: dict) -> dict:
        return self.call("POST", "/pins", json=body)


def explain_error(status: int, text: str, base: str) -> str:
    """Pinterest's error with the fix that usually goes with it."""
    try:
        message = json.loads(text).get("message") or text
    except ValueError:
        message = text
    message = str(message)[:400].rstrip(". ")
    hint = ""
    if status == 401:
        hint = " The token is missing, wrong or expired: generate a new one, or log in again."
    elif status == 403:
        hint = " The token lacks a scope (pins:write, boards:write) or the app's access tier does not allow it."
        if "trial" in message.lower() and base == API_BASE:
            hint += " A Trial app writes to the sandbox: add --sandbox, or apply for Standard access."
    elif status == 404:
        hint = " The board or media does not exist for this account."
    elif status == 429:
        hint = " Rate limited: wait and try again later."
    return f"Pinterest error {status}: {message}.{hint}"


def upload_video_file(media: dict, video: Path) -> None:
    """POST the file to the upload URL with every upload parameter Pinterest returned."""
    url = media.get("upload_url")
    params = media.get("upload_parameters") or {}
    if not url:
        raise PinterestError("Pinterest registered the upload but returned no upload URL.")
    with open(video, "rb") as fh:
        r = requests.post(url, data=params, files={"file": (video.name, fh)}, timeout=60 * 30)
    if r.status_code not in (200, 201, 204):
        raise PinterestError(f"The video upload failed ({r.status_code}): {r.text[:300]}", "upload", r.status_code)


def wait_for_media(client: Client, media_id: str, timeout: int = MEDIA_TIMEOUT_SECONDS,
                   poll: int = MEDIA_POLL_SECONDS, sleep=time.sleep) -> str:
    """Poll until Pinterest has processed the video. Returns the final status."""
    waited = 0
    while True:
        status = client.media_status(media_id).get("status")
        if status == "succeeded":
            return status
        if status == "failed":
            raise PinterestError("Pinterest could not process the video. Check it is H.264 MP4 or MOV, "
                                 "at least 4 s long, and plays from start to end.", "media")
        if waited >= timeout:
            raise PinterestError(f"The video was still '{status}' after {timeout // 60} min; "
                                 f"try again later with the same media id {media_id}.", "media")
        sleep(poll)
        waited += poll


# ---------------------------------------------------------------------------
# Building the Pin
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


def pin_notes(title: Optional[str], description: Optional[str], link: Optional[str],
              alt_text: Optional[str], shape: Optional[dict]) -> list[str]:
    """Advice before publishing, never a refusal."""
    notes = []
    if not title:
        notes.append("no title: a Pin without one shows only the description in search.")
    if not description:
        notes.append("no description: Pinterest search reads it, so a sentence or two helps the Pin be found.")
    if not link:
        notes.append("no --link: a Pin can send people to the video's page, a site or a shop.")
    if not alt_text and shape is None:
        notes.append("no --alt-text: it describes the image for screen readers.")
    if shape:
        w, h = shape["width"], shape["height"]
        if w >= h:
            notes.append(f"the video is {w}x{h}, landscape or square. Pinterest shows vertical video larger "
                         "(2:3 or 9:16): tools/cutdown.py makes a 9:16 version.")
    return notes


def validate(args, kind: str, media_path: Optional[Path], shape: Optional[dict]) -> Optional[str]:
    """The first problem that would make Pinterest refuse the Pin, or None."""
    if not args.board:
        return "--board is needed (a board name or id; --boards lists them)."
    if media_path is None and not args.image_url:
        return "Give --video, --image, --image-url or --project."
    if media_path is not None and not media_path.is_file():
        return f"File not found: {media_path}"
    if kind == "video":
        if media_path.suffix.lower() not in VIDEO_EXTS:
            return f"A video Pin takes {', '.join(sorted(VIDEO_EXTS))}; got {media_path.suffix}."
        if shape and shape["seconds"] < 4:
            return f"The video is {shape['seconds']:.1f}s; Pinterest needs at least 4 s."
        if args.cover and Path(args.cover).suffix.lower() not in IMAGE_TYPES:
            return "--cover must be a PNG or JPEG."
        if args.cover and not Path(args.cover).is_file():
            return f"Cover not found: {args.cover}"
    if kind == "image" and media_path is not None and media_path.suffix.lower() not in IMAGE_TYPES:
        return f"An image Pin takes PNG or JPEG; got {media_path.suffix}."
    for name, value, limit in (("title", args.title, TITLE_MAX), ("description", args.description, DESCRIPTION_MAX),
                               ("alt text", args.alt_text, ALT_TEXT_MAX), ("link", args.link, LINK_MAX)):
        if value and len(value) > limit:
            return f"The {name} is {len(value)} characters; Pinterest allows {limit}."
    if args.link and not re.match(r"^https?://", args.link):
        return "--link must start with http:// or https://"
    return None


def b64_file(path: Path) -> str:
    return base64.b64encode(path.read_bytes()).decode()


def build_pin_body(args, board_id: str, kind: str, media_path: Optional[Path],
                   media_id: Optional[str] = None, inline_image: bool = True) -> dict:
    """The POST /pins body. With inline_image False (a dry run) image data is left out."""
    body: dict = {"board_id": board_id}
    for key, value in (("title", args.title), ("description", args.description),
                       ("link", args.link), ("alt_text", args.alt_text),
                       ("board_section_id", args.section)):
        if value:
            body[key] = value
    if kind == "video":
        source: dict = {"source_type": "video_id", "media_id": media_id or "<media_id>"}
        if args.cover:
            cover = Path(args.cover)
            source["cover_image_content_type"] = IMAGE_TYPES[cover.suffix.lower()]
            source["cover_image_data"] = b64_file(cover) if inline_image else f"<{cover.name} as base64>"
        elif args.cover_url:
            source["cover_image_url"] = args.cover_url
        else:
            source["cover_image_key_frame_time"] = int(args.cover_time)
        body["media_source"] = source
    elif args.image_url:
        body["media_source"] = {"source_type": "image_url", "url": args.image_url}
    else:
        body["media_source"] = {
            "source_type": "image_base64",
            "content_type": IMAGE_TYPES[media_path.suffix.lower()],
            "data": b64_file(media_path) if inline_image else f"<{media_path.name} as base64>",
        }
    if args.ai_disclosure:
        body["ai_disclosures"] = {"values": args.ai_disclosure}
    return body


def resolve_board(boards: list[dict], wanted: str) -> Optional[dict]:
    """A board by id, else by name (case-insensitive)."""
    for b in boards:
        if b.get("id") == wanted:
            return b
    matches = [b for b in boards if (b.get("name") or "").strip().lower() == wanted.strip().lower()]
    return matches[0] if matches else None


# ---------------------------------------------------------------------------
# Projects
# ---------------------------------------------------------------------------
def project_defaults(project: Path) -> dict:
    """Video, title and description from project.json, read defensively."""
    data = json.loads((project / "project.json").read_text())
    out: dict = {}
    render = data.get("render") if isinstance(data.get("render"), dict) else {}
    if render.get("file") and (project / render["file"]).is_file():
        out["video"] = project / render["file"]
    else:
        renders = sorted((project / "out").glob("*.mp4"), key=lambda p: p.stat().st_mtime) \
            if (project / "out").is_dir() else []
        if renders:
            out["video"] = renders[-1]
    publish = data.get("publish") if isinstance(data.get("publish"), dict) else {}
    pin = publish.get("pinterest") if isinstance(publish.get("pinterest"), dict) else {}
    youtube = publish.get("youtube") if isinstance(publish.get("youtube"), dict) else {}
    out["title"] = pin.get("title") or youtube.get("title") or publish.get("title") or data.get("title") \
        or data.get("name")
    out["description"] = pin.get("description") or data.get("description")
    out["link"] = pin.get("link") or youtube.get("url")
    return {k: v for k, v in out.items() if v}


def record_in_project(project: Path, result: dict) -> None:
    """Write the Pin into project.json under publish.pinterest, keeping everything else."""
    path = project / "project.json"
    data = json.loads(path.read_text())
    publish = data.setdefault("publish", {})
    if not isinstance(publish, dict):
        return
    entry = publish.setdefault("pinterest", {})
    entry.update({k: result[k] for k in ("pinId", "url", "boardId", "boardName", "title") if result.get(k)})
    entry["publishedAt"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------
def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Publish a video or image to Pinterest as a Pin (API v5).",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="Setup and every option: docs/pinterest-publish.md")
    what = p.add_argument_group("what to publish")
    what.add_argument("--video", help="Video file for a video Pin (.mp4, .mov, .m4v, at least 4 s)")
    what.add_argument("--image", help="PNG or JPEG for an image Pin")
    what.add_argument("--image-url", help="Public image URL for an image Pin")
    what.add_argument("--project", help="Project folder: video, title and description from project.json, "
                                        "and the Pin written back to it")
    meta = p.add_argument_group("the Pin")
    meta.add_argument("--board", help="Board name or id (--boards lists them)")
    meta.add_argument("--section", help="Board section id")
    meta.add_argument("--title", help=f"Title, up to {TITLE_MAX} characters")
    desc = meta.add_mutually_exclusive_group()
    desc.add_argument("--description", help=f"Description, up to {DESCRIPTION_MAX} characters")
    desc.add_argument("--description-file", help="Read the description from a file")
    meta.add_argument("--link", help="Where the Pin sends people (http or https URL)")
    meta.add_argument("--alt-text", help=f"Alt text, up to {ALT_TEXT_MAX} characters")
    meta.add_argument("--cover", help="Cover image for a video Pin (PNG or JPEG)")
    meta.add_argument("--cover-url", help="Cover image URL for a video Pin")
    meta.add_argument("--cover-time", type=float, default=0,
                      help="Seconds into the video to use as the cover when no --cover is given (default 0)")
    meta.add_argument("--ai-disclosure", action="append", choices=AI_DISCLOSURES,
                      help="Declare AI content on the Pin (repeatable): AI_MODIFIED, SYNTHETIC_PERFORMER")
    acct = p.add_argument_group("account")
    acct.add_argument("--account", default="default", help="Name for the cached token (several accounts)")
    acct.add_argument("--sandbox", action="store_true", help="Use api-sandbox.pinterest.com (Trial apps)")
    acct.add_argument("--check", action="store_true", help="Check the token and list the account and boards")
    acct.add_argument("--boards", action="store_true", help="List boards and exit")
    acct.add_argument("--create-board", metavar="NAME", help="Create a board and exit")
    acct.add_argument("--board-privacy", default="PUBLIC", choices=("PUBLIC", "SECRET", "PROTECTED"))
    acct.add_argument("--auth-url", metavar="REDIRECT_URI",
                      help="Print the Pinterest login URL for the app, with this redirect URI")
    acct.add_argument("--auth-code", metavar="CODE", help="Exchange the code from the login redirect for a "
                                                           "token and cache it (needs --redirect-uri)")
    acct.add_argument("--redirect-uri", help="The redirect URI used with --auth-url")
    run = p.add_argument_group("run")
    run.add_argument("--dry-run", action="store_true", help="Validate and print the request without publishing")
    run.add_argument("--allow-copy", action="store_true",
                     help="Publish even if the title or description fail tools/copy_lint.py")
    run.add_argument("--json-out", action="store_true", help="One machine-readable JSON line on stdout")
    return p


def fail(args, msg: str, kind: str, code: int = 1, **extra):
    log(msg, "error")
    if args.json_out:
        emit_json({"success": False, "error": msg, "errorType": kind, **extra})
    sys.exit(code)


def run_auth(args, base: str) -> None:
    if args.auth_url:
        app_id = os.getenv("PINTEREST_APP_ID")
        if not app_id:
            fail(args, "PINTEREST_APP_ID is needed to build the login URL.", "auth")
        url = AUTHORIZE_URL + "?" + urlencode({"client_id": app_id, "redirect_uri": args.auth_url,
                                               "response_type": "code", "scope": SCOPES})
        log("Open this URL, allow the app, and copy the 'code' from the address you land on:", "info")
        print(url)
        sys.exit(0)
    if not args.redirect_uri:
        fail(args, "--auth-code needs --redirect-uri (the same one the login URL used).", "validation")
    data = token_request(base, {"grant_type": "authorization_code", "code": args.auth_code,
                                "redirect_uri": args.redirect_uri})
    path = save_token(args.account, data)
    log(f"Token cached for '{args.account}' at {path}", "success")
    if args.json_out:
        emit_json({"success": True, "action": "auth", "account": args.account})
    sys.exit(0)


def main():
    args = build_parser().parse_args()
    base = SANDBOX_BASE if args.sandbox or os.getenv("PINTEREST_SANDBOX") == "1" else API_BASE

    try:
        if args.auth_url or args.auth_code:
            run_auth(args, base)

        if args.description_file:
            args.description = Path(args.description_file).read_text().strip()

        # --- Project defaults -------------------------------------------------------
        project = Path(args.project) if args.project else None
        if project:
            if not (project / "project.json").is_file():
                fail(args, f"No project.json in {project}", "validation")
            for key, value in project_defaults(project).items():
                if not getattr(args, key, None) and not (key == "video" and (args.image or args.image_url)):
                    setattr(args, key, str(value))

        kind = "video" if args.video else "image"
        media_path = Path(args.video or args.image) if (args.video or args.image) else None
        publishing = not (args.check or args.boards or args.create_board)

        shape = None
        if publishing:
            shape = probe_video(media_path) if kind == "video" and media_path and media_path.is_file() else None
            err = validate(args, kind, media_path, shape)
            if err:
                fail(args, err, "validation")
            if not args.allow_copy:
                from copy_lint import lint_text
                found = [f"{where}: '{m}' is {why}" for where, text in
                         (("title", args.title), ("description", args.description), ("alt text", args.alt_text))
                         if text for m, why in lint_text(text)]
                if found:
                    fail(args, "Copy lint refused the Pin (fix the wording, or --allow-copy if it's meant):\n  "
                         + "\n  ".join(found), "copy", findings=found)
            for note in pin_notes(args.title, args.description, args.link, args.alt_text, shape):
                log(f"Note: {note}", "warn")

        if args.dry_run and publishing:
            body = build_pin_body(args, "<board_id>", kind, media_path, inline_image=False)
            log("Dry run: the Pin request (nothing published):", "info")
            print(json.dumps(body, indent=2), file=sys.stderr)
            try:
                get_access_token(args.account, base)
                auth = "ready"
            except PinterestError as e:
                auth = str(e)
            log(f"Auth: {auth}", "success" if auth == "ready" else "warn")
            if args.json_out:
                emit_json({"success": True, "dryRun": True, "kind": kind, "body": body,
                           "authReady": auth == "ready", "shape": shape})
            sys.exit(0)

        token, source = get_access_token(args.account, base)
        client = Client(token, base)

        # --- Account actions --------------------------------------------------------
        if args.check:
            account = client.user_account()
            boards = client.boards()
            log(f"Token from {source}; account '{account.get('username')}' "
                f"({account.get('account_type', 'unknown type')}), {len(boards)} boards", "success")
            for b in boards:
                log(f"  {b.get('id')}  {b.get('name')}  [{b.get('privacy')}]", "info")
            if account.get("account_type") and account["account_type"] != "BUSINESS":
                log("A Business account is what Pinterest expects for publishing through the API.", "warn")
            if args.json_out:
                emit_json({"success": True, "action": "check", "username": account.get("username"),
                           "accountType": account.get("account_type"), "sandbox": base == SANDBOX_BASE,
                           "boards": [{k: b.get(k) for k in ("id", "name", "privacy")} for b in boards]})
            sys.exit(0)
        if args.boards:
            boards = client.boards()
            for b in boards:
                log(f"{b.get('id')}  {b.get('name')}  [{b.get('privacy')}]", "info")
            if args.json_out:
                emit_json({"success": True, "boards": [{k: b.get(k) for k in ("id", "name", "privacy")}
                                                       for b in boards]})
            sys.exit(0)
        if args.create_board:
            board = client.create_board(args.create_board, args.board_privacy, args.description)
            log(f"Board '{board.get('name')}' created: {board.get('id')}", "success")
            if args.json_out:
                emit_json({"success": True, "board": {k: board.get(k) for k in ("id", "name", "privacy")}})
            sys.exit(0)

        # --- Publish ----------------------------------------------------------------
        boards = client.boards()
        board = resolve_board(boards, args.board)
        if not board:
            names = ", ".join(f"'{b.get('name')}'" for b in boards) or "none"
            fail(args, f"No board '{args.board}' on this account (boards: {names}). "
                       f"Create it with --create-board.", "validation")

        media_id = None
        if kind == "video":
            log(f"Registering the upload for {media_path.name}", "info")
            media = client.register_video()
            media_id = media["media_id"]
            log(f"Uploading {media_path.stat().st_size / 1e6:.1f} MB", "info")
            upload_video_file(media, media_path)
            log("Waiting for Pinterest to process the video", "info")
            wait_for_media(client, media_id)

        pin = client.create_pin(build_pin_body(args, board["id"], kind, media_path, media_id))
        pin_id = pin.get("id")
        url = f"https://www.pinterest.com/pin/{pin_id}/" if pin_id else None
        result = {"success": True, "pinId": pin_id, "url": url, "boardId": board["id"],
                  "boardName": board.get("name"), "title": args.title, "kind": kind,
                  "mediaId": media_id, "sandbox": base == SANDBOX_BASE}
        log(f"Pin published: {url}", "success")
        if project:
            record_in_project(project, result)
            log(f"Recorded in {project / 'project.json'} under publish.pinterest", "info")
        if args.json_out:
            emit_json(result)
    except PinterestError as e:
        fail(args, str(e), e.kind, status=e.status)
    except requests.RequestException as e:
        fail(args, f"Could not reach Pinterest: {e}", "network")


if __name__ == "__main__":
    main()
