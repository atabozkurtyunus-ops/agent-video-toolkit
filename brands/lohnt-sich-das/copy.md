# copy.md: Lohnt sich das?

Written from the Instagram account lohnt.sich.das.de as it stood on 3 December 2026: the bio, a welcome tile,
a three-slide carousel (LED tea lights) and a Reel (cushion covers). The channel also posts to Pinterest.
`copy_lint.py --brand lohnt-sich-das` enforces `copy.json`; this file is the part a person reads.

## What the channel promises

Bio: "Ehrliche Amazon-Funde für Zuhause. Preis · Haken · Fazit. Alle Links nach Nummer."
Welcome tile: "Lohnt sich das? Ehrliche Kauftipps. Haushalt, Technik, Alltag."

So every post answers one question for one product, and it answers it in three parts:

1. **Preis**: what it costs, roughly, and on which day that was true.
2. **Haken**: the catch. Something real a buyer would want to know before buying (batteries not included,
   light is colder than the photo, cover only, no filling).
3. **Fazit**: the verdict, one line: "Lohnt sich, wenn ...", "Lohnt sich nicht, wenn ...".

The first posts show mood photos and a headline but no price, catch or verdict. That gap is the first thing
to close: a post without a Haken is an ad, and "ehrlich" in the bio stops being true.

## Who I am talking to

Someone in Germany furnishing a flat on a budget, scrolling for ideas, who has been burned by a product that
looked better in the photo. They want to know before clicking: what does it cost, what is the catch, is it
for me.

## How I talk

German, always "du". Short lines. Warm and plain, a friend who already bought it, not a shop.

- Hook as the channel's question: "Lohnt sich das?" or a concrete situation ("Kerzenlicht ohne offene
  Flamme?", "Sofa-Update für unter 20 €?").
- Headline in two lines at most: a noun phrase plus a qualifier ("Gemütliches Herbstlicht / ganz ohne offene
  Flamme", "SOFA-UPDATE / für den Herbst").
- Natural flow comes first (the owner's choice, 7 December 2026). Every post still answers Preis, Haken
  and Fazit, but in spoken sentences, not as labels: no "Der Haken:" or "Fazit:" read out or as a
  headline. Say the catch the way a friend would ("Für Kinder unter zehn ist es noch nichts.", "Was mich
  stört: ...") and the verdict as who it is for ("Für laute Abende mit Freunden? Lohnt sich."). On
  screen the structure stays visible through colour: orange for the catch, a teal tick for the verdict.
- Close: "Link im Profil, Nummer 3." or "Welche Farbe würdest du nehmen? Schreib es in die Kommentare."

## Disclosure (not optional)

German law (UWG, MStV) and Amazon's programme both require it. On every post, in this order:

- **On the first slide or first second of a Reel**: "Werbung" or "Anzeige", visible without opening the
  caption. The Reel's strip "WERBUNG | Affiliate-Link | Deko-Beispiel" does this; the tea-light carousel
  carried it on no slide.
- **In the caption's first line**: "Werbung | Affiliate-Link".
- **In the bio**: "Als Amazon-Partner verdiene ich an qualifizierten Verkäufen." (already there).
- **Generated or staged images**: "Deko-Beispiel, Produktdarstellung kann abweichen." on every slide that
  shows the product in a scene it was not photographed in, not only on the last one.

## Hashtags and music

- **At most five hashtags** per post, the last line of the caption. Always `#lohntsichdas` and `#amazonfunde`,
  then three for the product and the season (for example `#spieleabend #musikquiz #geschenkidee`).
- **Music:** a post published through the API cannot take a song from Instagram's library. A Reel carries its
  sound in the video file (our narration and score). A carousel published through the API has no music; when a
  carousel should have music, the owner posts it by hand and picks the song in the app, or it is made as a Reel.

## Images: where they may come from

Amazon's Associates policies forbid changing programme content in any way except scaling it in proportion,
and forbid putting it on social networks where that needs a sublicence (Instagram and Pinterest take one on
upload). Product photos on Amazon also belong to the seller. So in Reels, carousels, Stories and pins:

- **Never** an image downloaded from an Amazon product page or a seller's listing, cropped, overlaid or not.
- **Allowed**: photos or clips the owner took of a product they have; licensed stock with commercial use
  (Pixabay, Pexels), labelled "Symbolbilder" and never presented as the product; generated scenes, labelled
  as such ("Deko-Beispiel"); written permission from the brand, kept with the project.
- Keep each stock photo's page URL in the project (`QUELLEN.txt`).

## What I will not claim

- A price as current. Amazon prices change daily: say "ca.", give the date ("Stand: 03.12."), or say
  "unter 20 €". Check the Amazon Associates programme policies on showing prices before putting an exact
  price in an image that stays online.
- "Getestet" or "ich habe es" unless the product was actually bought and used. Without that, the honest
  word is "gefunden".
- "Testsieger", "der beste", "der günstigste", "nur heute": each needs a source on the day it is posted.
- Star ratings or review counts copied from Amazon into an image: they go stale.
- That a generated image is the product. A generated scene is a "Deko-Beispiel".

## Formats

| Where | Size | Notes |
|---|---|---|
| Instagram carousel | 1080×1350 (4:5) | Slide 1 hook and Werbung label, middle slides Preis and Haken, last slide Fazit and "Link im Profil, Nummer N" |
| Instagram Reel | 1080×1920 (9:16) | 7 to 15 s, label strip and pill "LOHNT SICH DAS?" at the top, headline card in the lower third, a progress bar |
| Pinterest pin | 1000×1500 (2:3) | Headline legible at thumbnail size, the product the hero, Werbung on the image, the link goes to the product |

Look: home photos in warm light, a cream card (`bgOverlay`) carrying a dark-brown headline, navy and yellow
only for the brand itself (avatar, welcome tile, the "LOHNT SICH DAS?" pill). A yellow pill or a teal tick
for "lohnt sich", orange for "Der Haken".

The mark, the type, the label pill and the last frame are shared with Alltag Klar, so the two read as one
family: the rules are in `brands/_family/README.md`. The first carousel set its headline in a serif; from
now on headlines are Fira Sans like everything else.

Images with legible text in them go to Ideogram 4 (`docs/image-tools.md`); a photo that Remotion or a
template puts text over goes to FLUX.2.
