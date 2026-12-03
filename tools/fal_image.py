#!/usr/bin/env python3
"""
Generate an image with FLUX on fal.ai (an HTTPS API, so it works where Modal's gRPC does not).

Needs a fal.ai API key in FAL_KEY (fal.ai, Dashboard, Keys). It is sent as "Authorization: Key ...".
FLUX.1 [dev] costs about $0.025 a megapixel; a 768x1344 image is about 2.5 cents.

Without fal.ai credit, HF_TOKEN (a free Hugging Face token with the Inference preset) makes FLUX.1 [schnell]
images from the account's monthly free credit: set IMAGE_VIA=hf, or leave FAL_KEY unset.

  uv run tools/fal_image.py --prompt "red velvet bow on a christmas tree" --out bow.jpg
  uv run tools/fal_image.py --prompt "..." --width 768 --height 1344 --seed 7 --model fal-ai/flux/schnell --out a.jpg
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path

import requests
from dotenv import load_dotenv

load_dotenv()
DEFAULT_MODEL = "fal-ai/flux/dev"


class FalError(Exception):
    pass


HF_SCHNELL = "black-forest-labs/FLUX.1-schnell"


def generate_hf(prompt: str, out: Path, width: int, height: int, seed: int | None) -> dict:
    """FLUX.1 [schnell] through Hugging Face Inference Providers, paid from the account's monthly free
    credit. Tries Hugging Face's own inference first, then fal-ai routed through Hugging Face."""
    token = os.getenv("HF_TOKEN")
    headers = {"Authorization": f"Bearer {token}"}
    errors = []
    params = {"width": width, "height": height, "num_inference_steps": 4}
    if seed is not None:
        params["seed"] = seed
    r = requests.post(f"https://router.huggingface.co/hf-inference/models/{HF_SCHNELL}", headers=headers,
                      json={"inputs": prompt, "parameters": params}, timeout=300)
    if r.status_code == 200 and r.headers.get("content-type", "").startswith("image/"):
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(r.content)
        return {"out": str(out), "seed": seed, "model": HF_SCHNELL, "via": "hf-inference"}
    errors.append(f"hf-inference {r.status_code}: {r.text[:200]}")
    body = {"prompt": prompt, "image_size": {"width": width, "height": height}, "num_images": 1,
            "num_inference_steps": 4, "enable_safety_checker": True, "output_format": "jpeg"}
    if seed is not None:
        body["seed"] = seed
    r = requests.post("https://router.huggingface.co/fal-ai/fal-ai/flux/schnell", headers=headers, json=body,
                      timeout=300)
    if r.status_code == 200:
        url = r.json()["images"][0]["url"]
        img = requests.get(url, timeout=120)
        img.raise_for_status()
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(img.content)
        return {"out": str(out), "seed": seed, "model": "fal-ai/flux/schnell", "via": "hf router"}
    errors.append(f"fal-ai via hf {r.status_code}: {r.text[:200]}")
    raise FalError("Hugging Face could not make the image: " + " | ".join(errors))


def generate(prompt: str, out: Path, width: int = 768, height: int = 1344, seed: int | None = None,
             model: str = DEFAULT_MODEL, steps: int | None = None) -> dict:
    key = os.getenv("FAL_KEY")
    if os.getenv("HF_TOKEN") and (not key or os.getenv("IMAGE_VIA") == "hf"):
        return generate_hf(prompt, out, width, height, seed)
    if not key:
        raise FalError("Neither FAL_KEY (fal.ai) nor HF_TOKEN (Hugging Face) is set.")
    body: dict = {"prompt": prompt, "image_size": {"width": width, "height": height}, "num_images": 1,
                  "enable_safety_checker": True, "output_format": "jpeg"}
    if seed is not None:
        body["seed"] = seed
    if steps:
        body["num_inference_steps"] = steps
    r = requests.post(f"https://fal.run/{model}", json=body, timeout=300,
                      headers={"Authorization": f"Key {key}"})
    if r.status_code == 401:
        raise FalError("fal.ai refused the key (401): check FAL_KEY.")
    if r.status_code == 403:  # fal: do not retry; the body says why (often "Exhausted balance")
        raise FalError(f"fal.ai locked the request (403): {r.text[:300]}. If it says the balance is exhausted, "
                       "add credit at fal.ai/dashboard/usage-billing/credits. Do not retry before that.")
    if r.status_code == 402 or "balance" in r.text.lower():
        raise FalError(f"fal.ai: no credit left ({r.status_code}). Add credit on fal.ai, Billing.")
    if r.status_code >= 400:
        raise FalError(f"fal.ai error {r.status_code}: {r.text[:300]}")
    data = r.json()
    url = data["images"][0]["url"]
    img = requests.get(url, timeout=120)
    img.raise_for_status()
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(img.content)
    return {"out": str(out), "seed": data.get("seed"), "model": model, "url": url}


def main():
    p = argparse.ArgumentParser(description="FLUX image on fal.ai.")
    p.add_argument("--prompt", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--width", type=int, default=768)
    p.add_argument("--height", type=int, default=1344)
    p.add_argument("--seed", type=int)
    p.add_argument("--steps", type=int)
    p.add_argument("--model", default=DEFAULT_MODEL, help="fal model id (default fal-ai/flux/dev)")
    a = p.parse_args()
    try:
        print(json.dumps(generate(a.prompt, Path(a.out), a.width, a.height, a.seed, a.model, a.steps)))
    except (FalError, requests.RequestException) as e:
        print(f"!! {e}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
