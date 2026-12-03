# One family, no umbrella name

Alltag klar (YouTube Shorts) and Lohnt sich das? (Instagram, Pinterest) are separate brands with separate
topics. There is no parent name on screen. Someone who sees both should still guess they come from the same
hands, so a few things are identical in both and everything else belongs to each brand.

This folder has no `brand.json`, so the toolkit doesn't list it as a brand.

## Shared, always the same

| Element | Rule |
|---|---|
| Navy | `#0e2750`: the avatar ground, the welcome or channel tile, Alltag klar's whole video ground |
| Yellow | `#f2c94c`: the icon in the mark, the hook headline, the call to action |
| Teal | `#66d2bf`: only the badge on the mark and a "yes" tick |
| Type | Nunito, Black (900) for headlines, ExtraBold (800) for labels, SemiBold (600) for body. No second face |
| The mark | A navy circle; one flat yellow object in the middle with a white tick on it; a teal badge bottom right with one white sign. Same sizes, same positions, same line widths: only the object and the sign change |
| Label pill | Rounded pill, capitals, letter spacing 2, top left: "ALLTAG KLAR", "LOHNT SICH DAS?" |
| Last frame | The mark at 160 px centred, the brand name under it in the label style, one line of call to action in yellow. Same layout in a Short, a Reel, the last carousel slide and a pin |
| Bio | The same three-line shape: what it is, the promise in three words with dots, where the links are |

## Each brand's own

| | Alltag klar | Lohnt sich das? |
|---|---|---|
| Object in the mark | Calendar (a date to keep) | Shopping bag (a thing to buy) |
| Sign in the badge | `!` (here is the answer) | `?` (is it worth it) |
| Ground | Flat navy, icon motion graphics | Warm home photos under a cream card |
| Second accent | Red for a warning, green for "allowed" | Orange for "Der Haken" |
| Bio promise | Frist · Regel · Tipp | Preis · Haken · Fazit |

The `!` and the `?` are the pair that ties them: one channel asks, the other answers.

## Files

- `brands/alltag-klar/assets/mark.svg`, `brands/lohnt-sich-das/assets/mark.svg`: the two marks.
- `brands/*/brand.json`: navy, yellow, teal and the type are the same values in both.
- Check a mark before using it: `uv run tools/mark_sheet.py --svg brands/<brand>/assets/mark.svg --brand <brand>`.
