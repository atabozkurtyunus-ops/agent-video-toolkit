# One family, no umbrella name

Alltag Klar (YouTube Shorts, @AlltagKlarDE) and Lohnt sich das? (Instagram lohnt.sich.das.de, Pinterest) are
separate brands with separate topics. There is no parent name on screen. Someone who sees both should still
guess they come from the same hands, so a few things are identical in both and everything else belongs to
each brand.

The family grew out of what Alltag Klar already had (December 2026): a navy avatar with a building and a
check badge bottom right, and a navy banner with the name in a bold sans, a short yellow rule under it and
the promise in grey. Lohnt sich das? had arrived at nearly the same mark on its own (navy, a yellow bag, a
badge bottom right), so the rules below make the two match exactly.

This folder has no `brand.json`, so the toolkit doesn't list it as a brand.

## Shared, always the same

| Element | Rule |
|---|---|
| Navy | `#0e2750`: the avatar, the banner or cover, Alltag Klar's whole video ground |
| Yellow | `#f2c94c`: the object in the mark, the rule under a name, the hook headline, the call to action |
| Teal | `#66d2bf`: only the badge on the mark and a "yes" tick |
| Type | Fira Sans, ExtraBold (800) for names and headlines, SemiBold (600) for labels, Regular for body. No second face |
| The mark | A navy circle; one flat yellow object in the middle; a teal badge bottom right with one white sign. Same sizes, same positions, same line widths: only the object and the sign change |
| Banner or cover | Navy; the name centred in white ExtraBold; a short yellow rule under it; the promise in one grey line |
| Label pill | Rounded pill, capitals, letter spacing 2, top left: "ALLTAG KLAR", "LOHNT SICH DAS?" |
| Last frame | The mark at 160 px centred, the name under it, one line of call to action in yellow. Same layout in a Short, a Reel, the last carousel slide and a pin |
| Bio | The same shape: what it is in one line, the promise, where the links are |

## Each brand's own

| | Alltag Klar | Lohnt sich das? |
|---|---|---|
| Object in the mark | A Behörde building | A shopping bag with a tick |
| Sign in the badge | A tick (it is sorted) | `?` (is it worth it) |
| Promise | Geld, Behörden und Papierkram in Deutschland, einfach erklärt | Ehrliche Amazon-Funde für Zuhause: Preis, Haken, Fazit |
| Ground in posts | Flat navy, icon motion graphics | Warm home photos under a cream card |
| Second accent | Red for a warning | Orange for "Der Haken" |

## Narration

Both brands voice with Qwen3-TTS (`--provider qwen3`, Apache-2.0, commercial use allowed), on Modal's
monthly free credits. Not the ElevenLabs free plan: it carries no commercial licence and requires
"elevenlabs.io" in the title, and both channels earn through affiliate links. Use ElevenLabs only on a paid
plan, and only for audio generated while that plan is active.

## Files

- `brands/alltag-klar/assets/mark.svg`, `brands/lohnt-sich-das/assets/mark.svg`: the two marks, fills only,
  so `tools/mark_sheet.py` and the Blender ident can read them.
- `brands/*/assets/avatar.png`: 1080 px renders of the marks to upload as a profile picture.
- `brands/lohnt-sich-das/assets/cover.png`: the Pinterest profile cover in the banner layout.
- `brands/alltag-klar/assets/banner.png` (2560×1440, text inside the 1546×423 safe area) and `watermark.png` (150 px): YouTube channel art.
- `brands/*/brand.json`: navy, yellow, teal and the type are the same values in both.
