#!/usr/bin/env python3
"""
The daily post for "Lohnt sich das? | Home Finds & Wohnideen": take today's entry from plan.json,
fetch its photos from Pixabay (or Pexels), render the reel and covers, publish to Instagram (Reel) and Pinterest
(video Pin), and record what happened in plan.json.

Run from the toolkit root:
  uv run channels/lohnt-sich-das/run_day.py                  # today (Europe/Berlin)
  uv run channels/lohnt-sich-das/run_day.py --date 2026-12-02 --render-only
  uv run channels/lohnt-sich-das/run_day.py --only pinterest

A platform that fails does not stop the other; each result is written to the entry. A platform already
published for the entry is skipped, so a rerun after a failure only retries what failed.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT / "tools"))

PLAN = HERE / "plan.json"
WORK = ROOT / "projects" / "lohnt-sich-das"
BOARD = "Wohnideen"
HANDLE = "Lohnt sich das?"
END = {"heading": "Speichern für später", "text": "Jeden Tag eine neue Wohnidee"}


def today_berlin() -> str:
    return datetime.now(ZoneInfo("Europe/Berlin")).strftime("%Y-%m-%d")


def load_plan() -> dict:
    return json.loads(PLAN.read_text())


def save_plan(plan: dict) -> None:
    PLAN.write_text(json.dumps(plan, indent=2, ensure_ascii=False) + "\n")


def used_photo_ids(plan: dict, except_date: str) -> set[int]:
    ids = set()
    for e in plan["entries"]:
        if e["date"] != except_date:
            ids.update(e.get("photos", {}).values())
    return ids


def fetch_photos(entry: dict, plan: dict, folder: Path) -> dict:
    """Download the cover and one photo per slide; reuse the ids already chosen for this entry.
    Pixabay when PIXABAY_API_KEY is set, else Pexels."""
    import os
    if os.getenv("PIXABAY_API_KEY"):
        import pixabay_photos as px
        source = "Pixabay"
    else:
        import pexels_photos as px
        source = "Pexels"
    chosen = entry.setdefault("photos", {})
    skip = used_photo_ids(plan, entry["date"]) | set(chosen.values()) | set(entry.get("rejected", []))
    wanted = {"cover": entry["cover_query"]}
    people = {"cover"} if entry.get("cover_people") else set()
    if plan.get("settings", {}).get("people"):  # the owner wants people in the videos (December 2026)
        people |= {"cover"} | {f"slide{i + 1}{x}" for i in range(len(entry["slides"])) for x in ("", "b")}
    for i, s in enumerate(entry["slides"]):
        wanted[f"slide{i + 1}"] = s["query"]
        if s.get("query_b"):
            wanted[f"slide{i + 1}b"] = s["query_b"]
        if s.get("people"):
            people |= {f"slide{i + 1}", f"slide{i + 1}b"}
    for name, query in wanted.items():
        out = folder / f"{name}.jpg"
        own = entry.get("images", {}).get(name)
        if own:  # an image made for this entry (AI or own photo), kept in the repo
            import shutil
            shutil.copyfile(ROOT / own, out)
            continue
        if name in chosen:
            if not out.exists():
                src = entry.get("sources", {}).get(name)
                try:
                    px.download({"src": src}, out) if src else px.download(px.get(chosen[name]), out)
                except Exception:
                    px.download(px.get(chosen[name]), out)
            continue
        photo = px.pick(query, out, skip, allow_people=name in people) if source == "Pixabay" else \
            px.pick(query, out, skip)
        chosen[name] = photo["id"]
        skip.add(photo["id"])
        entry.setdefault("credits", {})[name] = f"{photo['photographer']} on {source} ({photo['page']})"
        entry.setdefault("sources", {})[name] = photo["src"]
    return chosen


def slide_spec(i: int, s: dict) -> dict:
    """One slide of the reel spec: a photo or a collage, with text or check-marked points."""
    spec = {"image": f"slide{i + 1}.jpg", "heading": s["heading"], "text": s.get("text", "")}
    if s.get("query_b"):
        spec["images"] = [f"slide{i + 1}.jpg", f"slide{i + 1}b.jpg"]
    if s.get("points"):
        spec["points"] = s["points"]
    if s.get("seconds"):
        spec["seconds"] = s["seconds"]
    return spec


def series_number(entry: dict, plan: dict) -> int | None:
    """The entry's number in the product series: product entries counted in date order."""
    if not entry.get("product"):
        return None
    dated = sorted((e for e in plan["entries"] if e.get("product") and e["date"][:1].isdigit()),
                   key=lambda e: e["date"])
    return next((i + 1 for i, e in enumerate(dated) if e["date"] == entry["date"]), None)


def series_label(entry: dict, plan: dict) -> str:
    n = series_number(entry, plan)
    name = plan.get("settings", {}).get("series", "Lohnt sich das?")
    return f"{name} #{n}" if n else ""


MUSIC_DIR = Path(__file__).resolve().parent / "music"
MUSIC_EXTS = {".mp3", ".wav", ".m4a", ".ogg"}
GAME_WORDS = {"spiel", "spieleabend", "kartenspiel", "brettspiel", "familienspiel", "partyspiel", "lego",
              "nintendo", "switch", "playstation", "ps5", "minecraft", "uno", "quiz"}
FESTIVE_WORDS = {"weihnachten", "weihnachtsdeko", "advent", "adventsdeko", "wichteln", "wichtelgeschenk",
                 "nikolaus", "silvester", "zinngießen", "bleigießen", "schleifen", "christbaum"}


def mood_of(entry: dict) -> str:
    """calm, upbeat or festive: the entry's own "mood", else guessed from its hashtags and title."""
    if entry.get("mood"):
        return entry["mood"]
    words = {w.lower() for w in entry.get("hashtags", [])}
    words |= {w.strip("?!.,:").lower() for w in (entry.get("title", "") + " " + entry.get("product", "")).split()}
    if any(any(f in w for f in FESTIVE_WORDS) for w in words):
        return "festive"
    if any(any(g in w for g in GAME_WORDS) for w in words):
        return "upbeat"
    return "calm"


def pick_track(entry: dict, plan: dict | None, mood: str) -> Path | None:
    """A track the owner put in music/<mood>/, the one used least recently by other entries."""
    folder = MUSIC_DIR / mood
    tracks = sorted(p for p in folder.glob("*") if p.suffix.lower() in MUSIC_EXTS) if folder.is_dir() else []
    if not tracks:
        return None
    last_used = {}
    for e in (plan or {}).get("entries", []):
        if e is not entry and e.get("music"):
            last_used[e["music"]] = max(last_used.get(e["music"], ""), e["date"])
    if entry.get("music") in {f"{mood}/{t.name}" for t in tracks}:
        return MUSIC_DIR / entry["music"]
    return min(tracks, key=lambda t: (last_used.get(f"{mood}/{t.name}", ""), t.name))


def music_bed(entry: dict, folder: Path, plan: dict | None) -> str:
    """Write the music bed into the folder and record what was used in entry["music"]."""
    import shutil
    import ambient_bed
    mood = mood_of(entry)
    track = pick_track(entry, plan, mood)
    if track:  # the owner's tracks differ by 13 LU and some open on silence: trim the start, level them
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(track), "-af",
                        "silenceremove=start_periods=1:start_threshold=-40dB,atrim=0:40,loudnorm=I=-16:TP=-2",
                        "-ar", "48000", str(folder / "bed.mp3")], check=True)
        entry["music"] = f"{mood}/{track.name}"
        return "bed.mp3"
    seed = int(hashlib.sha1(entry["date"].encode()).hexdigest(), 16) % 1000
    ambient_bed.write(ambient_bed.compose(20, seed, mood), folder / "bed.mp3")
    entry["music"] = f"synth:{mood}"
    return "bed.mp3"


def voice_spec(entry: dict, folder: Path) -> dict:
    """The entry's narration (an audio file in the repo), copied next to the reel."""
    if not entry.get("voice"):
        return {}
    import shutil
    src = ROOT / entry["voice"]
    shutil.copyfile(src, folder / ("voice" + src.suffix))
    return {"voice": "voice" + src.suffix}


def render(entry: dict, folder: Path, plan: dict | None = None) -> dict:
    import photo_reel
    music = music_bed(entry, folder, plan)
    label = series_label(entry, plan) if plan else ""
    spec = {
        # A series post opens on its hook question, with the series number under it
        "title": entry.get("hook") or entry["title"],
        "subtitle": " · ".join(x for x in (label or entry.get("subtitle", ""), entry.get("first_frame_label", "")) if x),
        "cover_image": "cover.jpg", "title_top": entry.get("title_top", 0.16),
        "handle": HANDLE, "music": music, **voice_spec(entry, folder),
        **({"title_s": entry["title_s"]} if entry.get("title_s") else {}), "end": entry.get("end", END),
        "slides": [slide_spec(i, s) for i, s in enumerate(entry["slides"])],
    }
    (folder / "spec.json").write_text(json.dumps(spec, indent=2, ensure_ascii=False))
    media = photo_reel.render(folder / "spec.json", folder / "reel.mp4")
    if entry.get("format") == "carousel":  # the owner chose a 4:5 carousel instead of a Reel
        media["carousel"] = photo_reel.render_carousel(folder / "spec.json", folder)
    return media


def contact_sheet(folder: Path, entry: dict) -> Path:
    """The chosen photos side by side with their slot and heading, to check they fit the idea."""
    from PIL import Image, ImageDraw
    from photo_reel import SANS, font
    label_font = font(SANS, 18)
    slots, labels = ["cover"], [entry["title"]]
    for i, s in enumerate(entry["slides"]):
        slots.append(f"slide{i + 1}"); labels.append(s["heading"])
        if s.get("query_b"):
            slots.append(f"slide{i + 1}b"); labels.append(s["heading"] + " (2)")
    w, h = 300, 533
    sheet = Image.new("RGB", (len(slots) * (w + 10), h + 60), "white")
    d = ImageDraw.Draw(sheet)
    for i, (slot, label) in enumerate(zip(slots, labels)):
        img = Image.open(folder / f"{slot}.jpg").convert("RGB")
        img.thumbnail((w, h))
        sheet.paste(img, (i * (w + 10), 0))
        d.text((i * (w + 10) + 4, h + 8), f"{slot}: {label}"[:28], fill="black", font=label_font)
    out = folder / "photos_sheet.jpg"
    sheet.save(out, quality=85)
    return out


def caption(entry: dict, plan: dict | None = None) -> str:
    tags = " ".join(f"#{t}" for t in entry.get("hashtags", []))
    label = series_label(entry, plan) if plan else ""
    head = f"{label}: {entry['title']}\n\n" if label else ""
    body = entry["caption"]
    first, _, rest = body.partition("\n\n")
    if head and rest and first.startswith(("Werbung", "Anzeige")):  # the disclosure stays the first line
        return f"{first}\n\n{head}{rest}\n\n{tags}".strip()
    return f"{head}{body}\n\n{tags}".strip()


def run_tool(args: list[str]) -> dict:
    """Run a publish tool with --json-out and return its last JSON line."""
    proc = subprocess.run([sys.executable, *args, "--json-out"], cwd=ROOT, capture_output=True, text=True)
    sys.stderr.write(proc.stderr)
    lines = [l for l in proc.stdout.strip().splitlines() if l.startswith("{")]
    result = json.loads(lines[-1]) if lines else {"success": False, "error": proc.stderr.strip()[-400:]}
    return result


def publish_instagram(entry: dict, media: dict, dry: bool, plan: dict | None = None) -> dict:
    if media.get("carousel"):
        args = ["tools/instagram_publish.py", "--carousel", *media["carousel"], "--caption", caption(entry, plan)]
        if entry.get("ai_generated"):
            args.append("--ai-generated")
        return run_tool(args + (["--dry-run"] if dry else []))
    args = ["tools/instagram_publish.py", "--video", media["video"], "--caption", caption(entry, plan),
            "--thumb-offset", "0"]
    if (plan or {}).get("settings", {}).get("trial_reels"):
        args.append("--trial")
    if entry.get("ai_generated"):
        args.append("--ai-generated")
    return run_tool(args + (["--dry-run"] if dry else []))


def publish_pinterest(entry: dict, media: dict, dry: bool, plan: dict | None = None) -> dict:
    boards = run_tool(["tools/pinterest_publish.py", "--boards"]) if not dry else {"boards": [{"name": BOARD}]}
    if not dry and boards.get("success") and not any((b.get("name") or "").lower() == BOARD.lower()
                                                     for b in boards.get("boards", [])):
        run_tool(["tools/pinterest_publish.py", "--create-board", BOARD,
                  "--description", "Gemütliche Wohnideen, jeden Tag eine neue"])
    args = ["tools/pinterest_publish.py", "--video", media["video"], "--board", BOARD,
            "--title", entry["pin_title"], "--description", entry["pin_description"],
            "--cover", media["pin_cover"], "--alt-text", entry.get("alt_text", entry["title"])]
    if entry.get("link"):
        args += ["--link", entry["link"]]
    if entry.get("ai_generated"):
        args += ["--ai-disclosure", "AI_MODIFIED"]
    return run_tool(args + (["--dry-run"] if dry else []))


def main():
    p = argparse.ArgumentParser(description="Render and publish today's Wohnideen post.")
    p.add_argument("--date", default=today_berlin(), help="Entry date, YYYY-MM-DD (default: today in Berlin)")
    p.add_argument("--render-only", action="store_true", help="Fetch photos and render, publish nothing")
    p.add_argument("--dry-run", action="store_true", help="Render and run the publish tools with --dry-run")
    p.add_argument("--only", choices=("instagram", "pinterest"), help="Publish to one platform only")
    p.add_argument("--reject", metavar="SLOTS", help="Comma-separated slots (cover, slide1...) whose photo does not "
                                                      "fit: remembered in 'rejected' and picked again")
    p.add_argument("--approve", action="store_true",
                   help="Record the owner's approval for the entry (publishes nothing) and exit")
    p.add_argument("--require-approval", action="store_true",
                   help="Publish only an entry the owner approved; otherwise exit without publishing")
    a = p.parse_args()

    plan = load_plan()
    entry = next((e for e in plan["entries"] if e["date"] == a.date), None)
    if not entry:
        print(json.dumps({"success": False, "error": f"No entry for {a.date} in plan.json"}))
        sys.exit(2)
    folder = WORK / entry["date"]
    folder.mkdir(parents=True, exist_ok=True)
    for slot in (a.reject or "").split(","):
        slot = slot.strip()
        if slot and slot in entry.get("photos", {}):
            entry.setdefault("rejected", []).append(entry["photos"].pop(slot))
            entry.get("credits", {}).pop(slot, None)
            entry.get("sources", {}).pop(slot, None)
            (folder / f"{slot}.jpg").unlink(missing_ok=True)

    if a.approve:
        entry["approved"] = datetime.now(ZoneInfo("Europe/Berlin")).isoformat(timespec="minutes")
        save_plan(plan)
        print(json.dumps({"success": True, "date": entry["date"], "approved": entry["approved"]}))
        return
    if a.require_approval and not a.render_only and not a.dry_run and not entry.get("approved"):
        print(json.dumps({"success": True, "date": entry["date"], "skipped": "not approved by the owner"}))
        return

    fetch_photos(entry, plan, folder)
    save_plan(plan)
    media = render(entry, folder, plan)
    save_plan(plan)  # records the music used
    media["sheet"] = str(contact_sheet(folder, entry))
    print(f"Rendered {media['video']} ({media['seconds']} s); photos to check: {media['sheet']}", file=sys.stderr)
    if a.render_only:
        print(json.dumps({"success": True, "date": entry["date"], **media}))
        return

    results = entry.setdefault("published", {})
    for platform, fn in (("instagram", publish_instagram), ("pinterest", publish_pinterest)):
        if a.only and platform != a.only:
            continue
        if results.get(platform, {}).get("success") and not a.dry_run:
            continue
        r = fn(entry, media, a.dry_run, plan)
        if not a.dry_run:
            results[platform] = {k: r.get(k) for k in ("success", "url", "mediaId", "pinId", "error") if r.get(k)}
            results[platform]["at"] = datetime.now(ZoneInfo("Europe/Berlin")).isoformat(timespec="minutes")
        print(f"{platform}: {'OK ' + str(r.get('url') or '') if r.get('success') else 'FAILED ' + str(r.get('error'))}",
              file=sys.stderr)
    save_plan(plan)
    ok = all(v.get("success") for v in results.values()) if results else a.dry_run
    print(json.dumps({"success": ok, "date": entry["date"], "published": results}, ensure_ascii=False))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
