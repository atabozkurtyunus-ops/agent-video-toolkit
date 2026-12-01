#!/usr/bin/env python3
"""
A calm music bed synthesised from scratch: soft pad chords, a slow piano-like arpeggio and a little
echo. Nothing is sampled, so there is no licence to check and nothing to pay. Each seed picks a key,
a progression and a tempo, so a week of videos does not share one loop.

  uv run tools/ambient_bed.py --seconds 20 --seed 3 --out music/bed.mp3
"""
from __future__ import annotations

import argparse
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 44100
PROGRESSIONS = [  # semitone offsets of chord roots and their qualities
    [(0, "maj7"), (9, "m7"), (5, "maj7"), (7, "6")],
    [(0, "maj7"), (5, "maj7"), (9, "m7"), (7, "sus")],
    [(9, "m7"), (5, "maj7"), (0, "maj7"), (7, "6")],
    [(0, "add9"), (4, "m7"), (5, "maj7"), (7, "sus")],
]
QUALITIES = {"maj7": [0, 4, 7, 11], "m7": [0, 3, 7, 10], "6": [0, 4, 7, 9], "sus": [0, 5, 7, 10],
             "add9": [0, 4, 7, 14]}
KEYS = [48, 50, 52, 53, 55, 57]  # C3, D3, E3, F3, G3, A3


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def envelope(n: int, attack: float, release: float) -> np.ndarray:
    a, r = int(attack * SR), int(release * SR)
    env = np.ones(n)
    if a:
        env[:a] = np.linspace(0, 1, a)
    if r:
        env[-r:] *= np.linspace(1, 0, r)
    return env


def pad(freq: float, seconds: float, rng) -> np.ndarray:
    t = np.arange(int(seconds * SR)) / SR
    detune = [0.997, 1.0, 1.003]
    sig = sum(np.sin(2 * np.pi * freq * d * t + rng.uniform(0, 6.28)) for d in detune)
    sig += 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    return sig / 4 * envelope(len(t), 0.8, 1.0)


def pluck(freq: float, seconds: float) -> np.ndarray:
    t = np.arange(int(seconds * SR)) / SR
    tone = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t) + 0.12 * np.sin(
        2 * np.pi * freq * 3 * t)
    return tone * np.exp(-t * 3.2) * envelope(len(t), 0.005, 0.05)


def lowpass(x: np.ndarray, cutoff: float) -> np.ndarray:
    alpha = 1 - np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alpha * (v - acc)
        y[i] = acc
    return y


def echo(x: np.ndarray, delay: float = 0.33, feedback: float = 0.35, taps: int = 4) -> np.ndarray:
    out = x.copy()
    d = int(delay * SR)
    for k in range(1, taps + 1):
        shifted = np.zeros_like(x)
        shifted[d * k:] = x[:-d * k] if d * k < len(x) else 0
        out += shifted * feedback ** k
    return out


def compose(seconds: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    key = KEYS[seed % len(KEYS)]
    prog = PROGRESSIONS[(seed // len(KEYS)) % len(PROGRESSIONS)]
    bpm = [68, 72, 76, 80][seed % 4]
    beat = 60 / bpm
    bar = beat * 4
    total = int((seconds + 2) * SR)
    mix = np.zeros(total)
    t0, i = 0.0, 0
    while t0 < seconds + 1:
        root, quality = prog[i % len(prog)]
        notes = [key + root + n for n in QUALITIES[quality]]
        start = int(t0 * SR)
        for n in notes:
            p = pad(hz(n), bar + 1.0, rng) * 0.10
            end = min(start + len(p), total)
            mix[start:end] += p[:end - start]
        bass = pad(hz(key + root - 12), bar + 0.5, rng) * 0.12
        end = min(start + len(bass), total)
        mix[start:end] += bass[:end - start]
        pattern = [notes[j % len(notes)] + 12 for j in (0, 2, 1, 3, 2, 1, 3, 2)]
        for j, n in enumerate(pattern):
            if rng.random() < 0.18:
                continue
            s = int((t0 + j * beat / 2) * SR)
            pl = pluck(hz(n), 1.6) * 0.09
            e = min(s + len(pl), total)
            if s < total:
                mix[s:e] += pl[:e - s]
        t0 += bar
        i += 1
    mix = echo(lowpass(mix, 3200))
    mix = mix[:int(seconds * SR)]
    mix *= envelope(len(mix), 0.6, 1.5)
    peak = np.max(np.abs(mix)) or 1
    return mix / peak * 0.8


def write(samples: np.ndarray, out: Path) -> Path:
    out.parent.mkdir(parents=True, exist_ok=True)
    stereo = np.stack([samples, np.roll(samples, int(0.012 * SR))], axis=1)
    pcm = (stereo * 32767).astype(np.int16)
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "bed.wav"
        with wave.open(str(wav), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        if out.suffix.lower() == ".wav":
            out.write_bytes(wav.read_bytes())
        else:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-b:a", "192k", str(out)], check=True)
    return out


def main():
    p = argparse.ArgumentParser(description="A calm synthesised music bed, free of any licence.")
    p.add_argument("--seconds", type=float, default=20)
    p.add_argument("--seed", type=int, default=0, help="Picks key, progression and tempo")
    p.add_argument("--out", required=True, help="MP3 or WAV")
    a = p.parse_args()
    print(write(compose(a.seconds, a.seed), Path(a.out)))


if __name__ == "__main__":
    main()
