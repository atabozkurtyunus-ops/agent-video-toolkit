#!/usr/bin/env bash
# FLUX images for the Samtschleifen post (fal.ai, needs FAL_KEY). Run from the toolkit root.
set -euo pipefail
export IMAGE_VIA=${IMAGE_VIA:-hf}
D=channels/lohnt-sich-das/images/extra-samtschleifen
STYLE="photorealistic interior photo, soft natural light, shallow depth of field, no people, no text, no logos"
uv run tools/fal_image.py --seed 11 --out $D/cover.jpg --prompt "Tall green christmas tree in a bright Scandinavian living room, decorated with large bordeaux red velvet ribbon bows evenly spaced, warm white fairy lights, a few gold baubles, $STYLE"
uv run tools/fal_image.py --seed 12 --out $D/slide1.jpg --prompt "Close-up of a large bordeaux red velvet ribbon bow tied to a fir branch, the soft plush velvet texture and sheen clearly visible, long ribbon tails hanging down, $STYLE"
uv run tools/fal_image.py --seed 13 --out $D/slide2.jpg --prompt "Section of a christmas tree with several large bordeaux red velvet bows evenly spaced between the branches, warm white lights, $STYLE"
uv run tools/fal_image.py --seed 14 --out $D/slide3.jpg --prompt "A bordeaux red velvet ribbon bow neatly tied around a single fir branch with a simple knot, velvet texture visible, cosy evening light, christmas tree in background, $STYLE"
