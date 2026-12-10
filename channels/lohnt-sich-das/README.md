# Lohnt sich das? | Home Finds & Wohnideen

A daily German Wohnideen video for Instagram (Reel) and Pinterest (video Pin), posted at 20:00 Berlin time.

## How it runs

- `plan.json` holds one entry a day: title, three ideas, the photo search for each picture, the caption, hashtags
  and the Pin's title and description. After a post it also holds the photo ids, credits and the links.
- `run_day.py` does one day: it fetches the photos from Pixabay when `PIXABAY_API_KEY` is set, else Pexels (skipping any used before), synthesises a music bed
  (`tools/ambient_bed.py`), renders the reel and covers (`tools/photo_reel.py`), publishes with
  `tools/instagram_publish.py` and `tools/pinterest_publish.py`, and writes the results back. A platform that
  fails does not stop the other, and a rerun retries only what failed.
- A weekly scheduled session writes the next seven entries and commits them. A daily scheduled session renders
  the day's post with `--render-only`, sends the preview to the owner and waits: it publishes only after the
  owner approves in that session; the approval is recorded with `--approve`. At 20:00 a second scheduled session
  runs `run_day.py --require-approval`, which posts only an approved entry. Nothing is posted without that approval. Rendering costs nothing; only writing the plan uses the model.

## Checking the photos

`run_day.py --render-only` writes `photos_sheet.jpg` next to the reel: every chosen photo with its slot and
heading. A photo fits when it shows what the heading says, with no people, animals or text in it. For one that
does not fit, rerun with `--reject slide2` (several: `--reject cover,slide3`): the id is remembered in the
entry's `rejected` list and another photo is picked. If the search keeps missing, change that slide's `query`
to the plain object ("floor lamp", "wool blanket").

## Product posts

From 5 December each day is one product with the owner's affiliate link (`link`, tag `lohntsichda04-21`).
The photos are stock photos of the setting, never the product itself, so captions say "Symbolbilder"; every
caption starts with "Anzeige". Copy names only what the product's name says, with no prices, ratings,
bestseller claims or health claims. `cover_people` lets the cover show animals or people (the cat litter post).

## Series format

Product posts are a numbered series, "Lohnt sich das? #N" (counted over product entries in date order). The first
frame is the entry's `hook`, a question; then three slides: "Was ist das?", "Der Haken", "Fazit"; 10 to 20 seconds.
A price goes into the hook only when the owner gives it, with the day it was checked: this toolkit cannot read
Amazon prices. `settings.trial_reels` posts each Reel as a trial (shown to non-followers first).

## Own or AI images

An entry can name its own pictures under `images` (slot to a path in the repo, for example
`"slide1": "channels/lohnt-sich-das/images/<entry>/slide1.jpg"`); those slots are not searched. When the
pictures are made with `tools/fal_image.py`, set `"ai_generated": true`: the Reel and the Pin are then labelled
as AI content.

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

## The morning check of @amazonhome

Each morning's preview starts with `amazonhome_watch.py`:

1. `uv run channels/lohnt-sich-das/amazonhome_watch.py posts --hours 30` lists @amazonhome's recent posts. Pick
   one whose caption names a product that fits the channel (Deko, Haushalt, Technik).
2. `uv run channels/lohnt-sich-das/amazonhome_watch.py search "<product name>"` searches amazon.de and returns
   partner links. Check the hit is the same product before using it. On `"blocked": true`, ask the owner for the
   link.
3. With no fitting post, the plan's entry for the day stays. A replaced entry moves to the plan's `backlog`.
4. Nothing of Amazon's post or product page is reused: no image, video or description. The post is our own
   (`brands/lohnt-sich-das/copy.md`, "Images: where they may come from").
5. The owner chooses the format: a Reel, or a 4:5 carousel (`"format": "carousel"` in the entry;
   `photo_reel.render_carousel` makes the pages and `instagram_publish.py --carousel` posts them).
6. Nothing is posted until the owner approves.
