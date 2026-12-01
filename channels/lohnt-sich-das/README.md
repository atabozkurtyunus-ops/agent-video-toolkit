# Lohnt sich das? | Home Finds & Wohnideen

A daily German Wohnideen video for Instagram (Reel) and Pinterest (video Pin), posted at 20:00 Berlin time.

## How it runs

- `plan.json` holds one entry a day: title, three ideas, the photo search for each picture, the caption, hashtags
  and the Pin's title and description. After a post it also holds the photo ids, credits and the links.
- `run_day.py` does one day: it fetches the photos from Pixabay when `PIXABAY_API_KEY` is set, else Pexels (skipping any used before), synthesises a music bed
  (`tools/ambient_bed.py`), renders the reel and covers (`tools/photo_reel.py`), publishes with
  `tools/instagram_publish.py` and `tools/pinterest_publish.py`, and writes the results back. A platform that
  fails does not stop the other, and a rerun retries only what failed.
- A weekly scheduled session writes the next seven entries and commits them. A daily scheduled session runs
  `run_day.py` and commits `plan.json`. Rendering costs nothing; only writing the plan uses the model.

## Writing entries

- German, short: a title under 40 characters, a subtitle like "3 einfache Ideen", three ideas with a heading of
  two to four words and one line of text.
- Photo searches (the `query` fields) in English, concrete: the object and the room ("knitted blanket sofa pillows").
- A caption of one or two sentences that ends in a question or an invitation, five hashtags without `#`.
- No product claims and no brand names: the account recommends ideas, not products, until real products and
  links are supplied.
- Every line goes through `uv run tools/copy_lint.py`.

## Needs

`PIXABAY_API_KEY` (an environment variable: Pixabay reads the key from the URL) or `PEXELS_API_KEY`, an Instagram token and a Pinterest token (see `docs/instagram-publish.md` and
`docs/pinterest-publish.md`). Without the tokens, `--render-only` still makes the video and covers.
