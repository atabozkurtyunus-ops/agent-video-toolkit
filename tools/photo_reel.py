#!/usr/bin/env python3
"""
A vertical photo reel from a few stills: a title card, one slide per point with a slow zoom and a
text panel, an end card, crossfades and a music bed. Also writes the covers: 1080x1920 for Reels and
Stories, 1000x1500 for Pinterest.

Made for list videos ("3 ideas for ..."), where the pictures carry the topic and the panel carries
the point. No GPU, no paid API: Pillow draws every frame and FFmpeg encodes them.

Spec (JSON):
{
  "title": "Gemütliches Wohnzimmer im Winter",
  "subtitle": "3 einfache Ideen",
  "cover_image": "photos/cover.jpg",
  "slides": [
    {"image": "photos/1.jpg", "heading": "1. Warmes Licht", "text": "Stehlampe und Kerzen statt Deckenlicht"}
  ],
  "end": {"heading": "Speichern für später", "text": "Jeden Tag eine neue Wohnidee"},
  "handle": "Lohnt sich das?",
  "music": "music/bed.mp3",
  "palette": {"panel": "#F4EFE6", "ink": "#3B2A20", "accent": "#B5763F"}
}
Paths are relative to the spec file.

  uv run tools/photo_reel.py spec.json --out out/reel.mp4
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
TITLE_S, SLIDE_S, END_S, FADE_S = 2.5, 3.6, 2.4, 0.4
ZOOM = 0.08
MARGIN = 72
SERIF = ["/usr/share/fonts/truetype/crosextra/Caladea-Bold.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"]
SANS = ["/usr/share/fonts/opentype/inter/Inter-Medium.otf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
DEFAULT_PALETTE = {"panel": "#F4EFE6", "ink": "#3B2A20", "accent": "#B5763F"}


def font(candidates: list[str], size: int) -> ImageFont.FreeTypeFont:
    for path in candidates:
        if Path(path).is_file():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size)


def cover_crop(img: Image.Image, w: int, h: int, scale: float = 1.0) -> Image.Image:
    """Scale to fill w x h (times scale) and crop the centre."""
    img = img.convert("RGB")
    s = max(w / img.width, h / img.height) * scale
    img = img.resize((max(w, round(img.width * s)), max(h, round(img.height * s))), Image.LANCZOS)
    left, top = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((left, top, left + w, top + h))


def wrap(draw: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    for para in text.split("\n"):
        line = ""
        for word in para.split():
            trial = f"{line} {word}".strip()
            if draw.textlength(trial, font=f) <= width or not line:
                line = trial
            else:
                lines.append(line)
                line = word
        lines.append(line)
    return lines


def text_block(draw, xy, lines, f, fill, spacing):
    x, y = xy
    for line in lines:
        draw.text((x, y), line, font=f, fill=fill)
        y += f.size + spacing
    return y


def panel(heading: str, text: str, pal: dict, width: int = W - 2 * MARGIN) -> Image.Image:
    """A flat panel with a heading and a line of text, sized to its content."""
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    fh, ft = font(SERIF, 42), font(SANS, 28)  # smaller after the owner's review (26 December 2026)
    pad = 28
    hl = wrap(probe, heading, fh, width - 2 * pad)
    tl = wrap(probe, text, ft, width - 2 * pad) if text else []
    widest = max([probe.textlength(l, font=fh) for l in hl] + [probe.textlength(l, font=ft) for l in tl])
    width = min(width, round(widest) + 2 * pad + 10)  # the panel hugs its text
    height = pad + len(hl) * (fh.size + 8) + (16 + len(tl) * (ft.size + 10) if tl else 0) + pad
    img = Image.new("RGBA", (width, height), pal["panel"] + "EE")
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, 7, height), fill=pal["accent"])
    y = text_block(d, (pad, pad), hl, fh, pal["ink"], 8)
    if tl:
        text_block(d, (pad, y + 16), tl, ft, pal["ink"], 10)
    return img


GAP = 12


def collage(images: list[Image.Image], w: int = W, h: int = H) -> Image.Image:
    """Two or three photos stacked with a thin gap, sized for the slow zoom."""
    n = len(images)
    bw, bh = round(w * (1 + ZOOM)), round(h * (1 + ZOOM))
    cell = (bh - GAP * (n - 1)) // n
    out = Image.new("RGB", (bw, bh), "#F4EFE6")
    for k, img in enumerate(images):
        out.paste(cover_crop(img, bw, cell), (0, k * (cell + GAP)))
    return out


def points_panel(heading: str, points: list[str], pal: dict, width: int = W - 2 * MARGIN) -> Image.Image:
    """A panel with a heading and short points, each after a check mark."""
    probe = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    fh, ft = font(SERIF, 42), font(SANS, 30)
    pad, mark = 28, 42
    hl = wrap(probe, heading, fh, width - 2 * pad)
    lines = [wrap(probe, pt, ft, width - 2 * pad - mark) for pt in points]
    height = pad + len(hl) * (fh.size + 10) + 20 + sum(len(l) * (ft.size + 10) + 14 for l in lines) + pad
    img = Image.new("RGBA", (width, height), pal["panel"] + "EE")
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, 10, height), fill=pal["accent"])
    y = text_block(d, (pad, pad), hl, fh, pal["ink"], 10) + 20
    for l in lines:
        d.text((pad, y), "\u2713", font=font(SANS, 32), fill=pal["accent"])
        y = text_block(d, (pad + mark, y), l, ft, pal["ink"], 10) + 14
    return img


def title_frame(bg: Image.Image, title: str, subtitle: str, handle: str, pal: dict, w: int = W,
                h: int = H, top: float = 0.16) -> Image.Image:
    """The title card, also the cover: the photo, a panel with the title, the handle."""
    img = cover_crop(bg, w, h).convert("RGBA")
    scale = w / W
    probe = ImageDraw.Draw(img)
    ft, fs, fhd = font(SERIF, round(58 * scale)), font(SANS, round(28 * scale)), font(SANS, round(26 * scale))
    pad, inner = round(32 * scale), w - 2 * round(MARGIN * scale)
    tl = wrap(probe, title, ft, inner - 2 * pad)
    widest = max([probe.textlength(l, font=ft) for l in tl] + [probe.textlength(subtitle, font=fs)])
    inner = min(inner, round(widest) + 2 * pad + 10)
    height = pad + len(tl) * (ft.size + 10) + (fs.size + 24 if subtitle else 0) + pad
    box = Image.new("RGBA", (inner, height), pal["panel"] + "F2")
    d = ImageDraw.Draw(box)
    y = text_block(d, (pad, pad), tl, ft, pal["ink"], 10)
    if subtitle:
        d.text((pad, y + 16), subtitle, font=fs, fill=pal["accent"])
    img.alpha_composite(box, (round(MARGIN * scale), min(round(h * top), h - height - round(240 * scale))))
    if handle:  # the account name on a small solid tag, so it reads on any photo
        d2 = ImageDraw.Draw(img)
        tw = d2.textlength(handle, font=fhd)
        px_, py_ = round(28 * scale), round(14 * scale)
        x0, y0 = (w - tw) / 2 - px_, h - round(190 * scale)
        d2.rectangle((x0, y0, x0 + tw + 2 * px_, y0 + fhd.size + 2 * py_), fill=pal["ink"])
        d2.text((x0 + px_, y0 + py_ - round(4 * scale)), handle, font=fhd, fill=pal["panel"])
    return img.convert("RGB")


def kenburns(img: Image.Image, t: float, dur: float, zoom_in: bool = True) -> Image.Image:
    """The photo at time t of a slow zoom, cropped to the frame."""
    p = min(max(t / dur, 0), 1)
    z = 1 + ZOOM * (p if zoom_in else 1 - p)
    big = img
    cw, ch = round(W / z * big.width / W), round(H / z * big.height / H)
    left, top = (big.width - cw) // 2, (big.height - ch) // 2
    return big.crop((left, top, left + cw, top + ch)).resize((W, H), Image.BILINEAR)


def build_timeline(spec: dict, base: Path, pal: dict) -> list[dict]:
    """Every segment with its duration and a function that draws its frame at time t."""
    segs = []
    cover = Image.open(base / spec["cover_image"])
    title_img = title_frame(cover, spec["title"], spec.get("subtitle", ""), spec.get("handle", ""), pal,
                            top=spec.get("title_top", 0.16))
    title_big = cover_crop(title_img, W, H, 1 + ZOOM)
    ts = spec.get("title_s", TITLE_S)  # durations can follow a narration's lines
    segs.append({"dur": ts, "draw": lambda t, im=title_big, ts=ts: kenburns(im, t, ts, False)})
    for i, s in enumerate(spec["slides"]):
        if s.get("images"):  # a collage: two or three photos stacked, one heading
            photo = collage([Image.open(base / x) for x in s["images"]], W, H)
        else:
            photo = cover_crop(Image.open(base / s["image"]), W, H, 1 + ZOOM)
        pnl = points_panel(s["heading"], s["points"], pal) if s.get("points") else \
            panel(s["heading"], s.get("text", ""), pal)

        dur = s.get("seconds", SLIDE_S)

        def draw(t, photo=photo, pnl=pnl, zin=i % 2 == 0, dur=dur):
            frame = kenburns(photo, t, dur, zin).convert("RGBA")
            frame.alpha_composite(pnl, (MARGIN, H - pnl.height - 260))
            return frame.convert("RGB")
        segs.append({"dur": dur, "draw": draw})
    end = spec.get("end")
    if end:
        last = cover_crop(Image.open(base / (end.get("image") or spec["cover_image"])), W, H, 1 + ZOOM)
        pnl = panel(end["heading"], end.get("text", ""), pal)

        end_s = end.get("seconds", END_S)

        def draw_end(t, photo=last, pnl=pnl, end_s=end_s):
            frame = kenburns(photo, t, end_s, True).convert("RGBA")
            frame.alpha_composite(pnl, (MARGIN, (H - pnl.height) // 2))
            return frame.convert("RGB")
        segs.append({"dur": end_s, "draw": draw_end})
    return segs


CW, CH = 1080, 1350  # Instagram carousel, 4:5


def render_carousel(spec_path: Path, out_dir: Path) -> list[str]:
    """The same spec as stills for a 4:5 carousel: title, one slide per slide, the end card."""
    spec_path = Path(spec_path)
    spec, base = json.loads(spec_path.read_text()), spec_path.parent
    pal = {**DEFAULT_PALETTE, **spec.get("palette", {})}
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    cover = Image.open(base / spec["cover_image"])
    pages = [title_frame(cover, spec["title"], spec.get("subtitle", ""), spec.get("handle", ""), pal, CW, CH,
                         top=spec.get("title_top", 0.16))]
    width = CW - 2 * MARGIN
    for s in spec["slides"]:
        if s.get("images"):
            photo = collage([Image.open(base / x) for x in s["images"]], CW, CH)
        else:
            photo = cover_crop(Image.open(base / s["image"]), CW, CH)
        pnl = points_panel(s["heading"], s["points"], pal, width) if s.get("points") else \
            panel(s["heading"], s.get("text", ""), pal, width)
        page = photo.convert("RGBA")
        page.alpha_composite(pnl, (MARGIN, CH - pnl.height - 120))
        pages.append(page.convert("RGB"))
    end = spec.get("end")
    if end:
        page = cover_crop(Image.open(base / (end.get("image") or spec["cover_image"])), CW, CH).convert("RGBA")
        pnl = panel(end["heading"], end.get("text", ""), pal, width)
        page.alpha_composite(pnl, (MARGIN, (CH - pnl.height) // 2))
        pages.append(page.convert("RGB"))
    paths = []
    for i, page in enumerate(pages[:10], 1):
        p = out_dir / f"carousel_{i:02d}.jpg"
        page.save(p, "JPEG", quality=92)
        paths.append(str(p))
    return paths


def render_frames(segs: list[dict], pipe) -> int:
    """Write every frame to the encoder, crossfading FADE_S between segments."""
    n = 0
    for i, seg in enumerate(segs):
        frames = round(seg["dur"] * FPS)
        fade = round(FADE_S * FPS) if i + 1 < len(segs) else 0
        for f in range(frames - fade):
            pipe.write(seg["draw"](f / FPS).tobytes())
            n += 1
        nxt = segs[i + 1] if fade else None
        for k in range(fade):
            a = seg["draw"]((frames - fade + k) / FPS)
            b = nxt["draw"](k / FPS)
            pipe.write(Image.blend(a, b, (k + 1) / (fade + 1)).tobytes())
            n += 1
        if nxt:
            nxt["skip"] = fade
            orig = nxt["draw"]
            nxt["draw"] = lambda t, orig=orig, off=fade / FPS: orig(t + off)
            nxt["dur"] -= fade / FPS
    return n


def render(spec_path: Path, out: Path, covers: bool = True) -> dict:
    spec = json.loads(spec_path.read_text())
    base = spec_path.parent
    pal = {**DEFAULT_PALETTE, **spec.get("palette", {})}
    segs = build_timeline(spec, base, pal)
    out.parent.mkdir(parents=True, exist_ok=True)
    total = sum(s["dur"] for s in segs) - FADE_S * (len(segs) - 1)
    with tempfile.TemporaryDirectory() as tmp:
        silent = Path(tmp) / "silent.mp4"
        enc = subprocess.Popen(
            ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
             "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "20",
             "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(silent)], stdin=subprocess.PIPE)
        render_frames(segs, enc.stdin)
        enc.stdin.close()
        if enc.wait() != 0:
            raise RuntimeError("ffmpeg failed while encoding the frames")
        music = spec.get("music")
        voice = spec.get("voice")
        if music and voice:  # narration on top, the music ducked under it
            fade_at = max(total - 1.5, 0)
            delay = int(spec.get("voice_delay", 0.4) * 1000)
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-stream_loop", "-1", "-i", str(base / music),
                 "-i", str(base / voice), "-filter_complex",
                 f"[1:a]atrim=0:{total:.2f},volume={spec.get('music_under_voice', 0.16)},afade=t=in:d=0.5,afade=t=out:st={fade_at:.2f}:d=1.5[m];"
                 # a softer voice: less presence around 3 kHz, peaks tamed, the mix a little under -14
                 f"[2:a]equalizer=f=3200:t=q:w=1.2:g=-4,equalizer=f=7000:t=q:w=1:g=-3,"
                 f"acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,adelay={delay}|{delay},apad[v];"
                 "[m][v]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-15:TP=-2:LRA=11[a]",
                 "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
                 "-shortest", "-movflags", "+faststart", str(out)], check=True)
        elif music:
            fade_at = max(total - 1.5, 0)
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-stream_loop", "-1", "-i", str(base / music),
                 "-filter_complex",
                 f"[1:a]atrim=0:{total:.2f},afade=t=in:d=0.5,afade=t=out:st={fade_at:.2f}:d=1.5,"
                 "loudnorm=I=-16:TP=-1.5:LRA=11[a]",
                 "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
                 "-shortest", "-movflags", "+faststart", str(out)], check=True)
        else:
            # Instagram wants an audio track: a silent one keeps the file valid
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", str(silent), "-f", "lavfi", "-i",
                 "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac",
                 "-shortest", "-movflags", "+faststart", str(out)], check=True)
    result = {"video": str(out), "seconds": round(total, 2)}
    if covers:
        cover_src = Image.open(base / spec["cover_image"])
        for name, (w, h) in {"cover": (W, H), "pin_cover": (1000, 1500)}.items():
            path = out.with_name(f"{out.stem}_{name}.jpg")
            title_frame(cover_src, spec["title"], spec.get("subtitle", ""), spec.get("handle", ""), pal,
                        w, h, top=spec.get("title_top", 0.16)).save(path, quality=92)
            result[name] = str(path)
    return result


def main():
    p = argparse.ArgumentParser(description="A vertical photo reel with text panels, music and covers.")
    p.add_argument("spec", help="Reel spec JSON (see the module docstring)")
    p.add_argument("--out", required=True, help="Output MP4")
    p.add_argument("--no-covers", action="store_true", help="Skip the cover images")
    p.add_argument("--json-out", action="store_true", help="Print the result as JSON")
    a = p.parse_args()
    result = render(Path(a.spec), Path(a.out), covers=not a.no_covers)
    print(json.dumps(result) if a.json_out else f"OK {result['video']} ({result['seconds']} s)", file=sys.stdout)


if __name__ == "__main__":
    main()
