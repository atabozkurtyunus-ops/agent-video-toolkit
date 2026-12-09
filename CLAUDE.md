# agent-video-toolkit

An AI-native video production workspace: Remotion (React) videos, ElevenLabs or Qwen3-TTS voiceover, ACE-Step
music, Playwright demo recording, FFmpeg asset processing.

- `_internal/toolkit-registry.json` is the canonical list of skills, commands, tools, templates, components,
  transitions and cloud endpoints (paths, status, options, env vars).
- `docs/claude-reference.md` holds the detail moved out of this file: quick start, every template, Blender,
  Manim, brands and idents, the 13 step workflow, project phases, Remotion media APIs. Read the section you need.
- Start or resume a video with `/video`. First time setup is `/setup` (optional).

## Rules

- **Run tools from the toolkit root** with `uv run tools/<tool>.py`, never from inside `projects/<name>/`
  (paths are relative). This matters most for background commands.
- **QC:** `uv run tools/qc.py --project <project>` before every render, `qc.py --render <file> [--fix]` after it
  (`--fix` brings loudness to -14 LUFS). Check a render for freezes, black gaps and sound sync before presenting.
- **Copy lint:** all words this toolkit makes are public (narration, captions, titles, docs, commit subjects).
  Run them through `uv run tools/copy_lint.py` (`--diff origin/main --commits origin/main` for a branch,
  `--brand <name>` for house style in `brands/<name>/copy.md`). It refuses dashes and stock AI phrasing.
- **Remotion media:** never a raw `<video>` tag. Use `<OffthreadVideo>` and `<Audio>` from `remotion`.
- **Timing:** voiceover drives scene length, about 150 wpm, 30fps. Read `docs/timing.md` before writing a script
  and after generating audio; `uv run tools/sync_timing.py --apply` updates durations.
- **Images:** legible text in the image goes to Ideogram 4; a background Remotion writes over goes to FLUX.2.
- **Demos:** prefer a synthetic UI demo (`Stage`, `Cursor`, screens rebuilt from source) to a Playwright
  recording when the source is readable. Draw charts with `LineChart` / `BarChart`, not a Matplotlib MP4.
- **Optional engines:** suggest Blender only if `uv run tools/blender_render.py doctor --no-bench` exits 0, Manim
  only if `tools/manim_render.py doctor` does, or when the user asks.
- **Registry:** when adding a tool, template, component or skill, register it and mention it in
  `skills/video-toolkit/` if agents outside Claude Code could use it.
- **Toolkit vs project work:** toolkit changes (tracked in `_internal/ROADMAP.md`) and videos (`projects/`, each
  with `project.json`) stay separate.

## Design rules (whatever the design source says)

- Colour follows the story: two or three fields, changing only at a new act, neighbours differing in lightness,
  hard cuts between them. A colour per scene reads as noise.
- One data accent: the brand colour on the narrated bar, line or number; other data one neutral step.
- Five type sizes per video, titles on two lines at most, one title edge for every scene.
- No rows of identical tiles, gradients, glows, shadows at rest, eyebrow labels.
- A hard edged `wipe()` is the default between acts. Direction lives in `design.md`; sources in
  `.claude/skills/video-design/sources.md`.

## Where each tool is documented

Read the file before using a tool in its row.

| Task | Read |
|------|------|
| Voiceover, cloned voices, pronunciation | `docs/voiceover.md` |
| Durations, word budgets, `sync_timing.py`, TTS drift | `docs/timing.md` |
| `qc.py`, loudness, sound effects on movement | `docs/qc.md` |
| Captions, SRT and VTT | `docs/captions.md` |
| Cloud GPU, FLUX.2, Ideogram 4, image editing, upscaling | `docs/image-tools.md` |
| Music, ducking, stock sound effects | `docs/music-and-sound.md` |
| 9:16 or 1:1 cut downs, highlights, redub | `docs/repurposing.md` |
| Talking heads | `docs/soulx.md`, `docs/sadtalker.md` |
| Agent video jobs (`tools/video_job.py`) | `docs/agent-video-jobs.md` |
| YouTube upload, publish kit, channel art | `docs/youtube-upload.md`, `docs/youtube-channel-art.md` |
| Series across sessions | `docs/series.md` |
| Blender, Manim | `docs/blender.md`, `docs/manim.md` |
| Brands, marks, idents | `docs/creating-brands.md` |
| Transitions | `lib/transitions/README.md` |
| Shared components (`Stage`, `Cursor`, `Terminal`, charts, `cue()`) | `.claude/skills/remotion/components.md` |
