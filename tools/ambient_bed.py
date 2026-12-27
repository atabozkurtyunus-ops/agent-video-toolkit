#!/usr/bin/env python3
"""
A music bed synthesised from scratch. Nothing is sampled, so there is no licence to check and nothing
to pay. Each seed picks a key, a progression and a tempo, so a week of videos does not share one loop.

Moods:
  calm     soft pad chords, a slow piano-like arpeggio and a little echo (68 to 80 BPM)
  upbeat   bright plucks, a bass on the beat, kick, hi-hat and claps (108 to 120 BPM)
  festive  sleigh bells, a glockenspiel melody over warm chords (96 to 104 BPM)

  uv run tools/ambient_bed.py --seconds 20 --seed 3 --mood upbeat --out music/bed.mp3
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


MOODS = ("calm", "upbeat", "festive")
UPBEAT_PROGRESSIONS = [
    [(0, "add9"), (7, "sus"), (9, "m7"), (5, "maj7")],
    [(5, "maj7"), (7, "6"), (0, "add9"), (9, "m7")],
    [(0, "6"), (5, "add9"), (7, "sus"), (7, "6")],
]


def noise_hit(seconds: float, decay: float, rng, cutoff: float | None = None) -> np.ndarray:
    n = int(seconds * SR)
    t = np.arange(n) / SR
    x = rng.uniform(-1, 1, n)
    if cutoff:  # crude high-pass: noise minus its low-passed self
        x = x - lowpass(x, cutoff)
    return x * np.exp(-t * decay)


def kick(seconds: float = 0.35) -> np.ndarray:
    t = np.arange(int(seconds * SR)) / SR
    sweep = 50 + 90 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(sweep) / SR) * np.exp(-t * 9)


def bell(freq: float, seconds: float) -> np.ndarray:
    """A glockenspiel-like tone: inharmonic partials that ring and fade."""
    t = np.arange(int(seconds * SR)) / SR
    tone = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2.76 * t) * np.exp(-t * 6)
            + 0.2 * np.sin(2 * np.pi * freq * 5.4 * t) * np.exp(-t * 10))
    return tone * np.exp(-t * 2.5) * envelope(len(t), 0.002, 0.05)


def _add(mix: np.ndarray, sig: np.ndarray, at: float, gain: float) -> None:
    s = int(at * SR)
    if s >= len(mix):
        return
    e = min(s + len(sig), len(mix))
    mix[s:e] += sig[:e - s] * gain


def _finish(mix: np.ndarray, perc: np.ndarray, seconds: float, cutoff: float, wet: float) -> np.ndarray:
    """Soften the tonal parts; the percussion stays bright and dry so it is not filtered away."""
    mix = lowpass(mix, cutoff)
    mix = mix * (1 - wet) + echo(mix, feedback=0.3, taps=3) * wet + perc
    mix = mix[:int(seconds * SR)]
    mix *= envelope(len(mix), 0.3, 1.2)
    peak = np.max(np.abs(mix)) or 1
    return mix / peak * 0.8


def compose_upbeat(seconds: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    key = KEYS[seed % len(KEYS)] + 2
    prog = UPBEAT_PROGRESSIONS[seed % len(UPBEAT_PROGRESSIONS)]
    beat = 60 / [108, 112, 116, 120][(seed // 3) % 4]
    bar = beat * 4
    mix = np.zeros(int((seconds + 2) * SR))
    perc = np.zeros_like(mix)
    k, hat, clap = kick(), noise_hit(0.06, 60, rng, 6000), noise_hit(0.18, 25, rng, 1500)
    t0, i = 0.0, 0
    while t0 < seconds + 1:
        root, quality = prog[i % len(prog)]
        notes = [key + root + n for n in QUALITIES[quality]]
        for n in notes[:3]:
            _add(mix, pad(hz(n), bar + 0.3, rng), t0, 0.05)
        for b in range(4):
            at = t0 + b * beat
            _add(perc, k, at, 0.55)
            _add(mix, pluck(hz(key + root - 12), beat * 0.9), at, 0.22)  # bass on every beat
            if b in (1, 3):
                _add(perc, clap, at, 0.25)
            for h in (0, 0.5):
                _add(perc, hat, at + h * beat, 0.12 if h else 0.07)
        pattern = (0, 1, 2, 3, 2, 1, 0, 2) if i % 2 == 0 else (2, 3, 1, 2, 0, 3, 2, 1)
        for j, idx in enumerate(pattern):
            if rng.random() < 0.12:
                continue
            _add(mix, pluck(hz(notes[idx % len(notes)] + 12), 0.5), t0 + j * beat / 2, 0.11)
        t0 += bar
        i += 1
    return _finish(mix, perc, seconds, 6000, 0.25)


def compose_festive(seconds: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    key = KEYS[seed % len(KEYS)] + 5
    prog = [(0, "6"), (5, "maj7"), (7, "sus"), (0, "add9")] if seed % 2 else \
        [(0, "maj7"), (9, "m7"), (5, "6"), (7, "sus")]
    beat = 60 / [96, 100, 104][seed % 3]
    bar = beat * 4
    mix = np.zeros(int((seconds + 2) * SR))
    perc = np.zeros_like(mix)
    shake = noise_hit(0.12, 30, rng, 7000)
    t0, i = 0.0, 0
    while t0 < seconds + 1:
        root, quality = prog[i % len(prog)]
        notes = [key + root + n for n in QUALITIES[quality]]
        for n in notes:
            _add(mix, pad(hz(n), bar + 0.8, rng), t0, 0.07)
        _add(mix, pad(hz(key + root - 12), bar + 0.4, rng), t0, 0.12)
        for b in range(8):  # sleigh bells on every eighth, accented on the beat
            _add(perc, shake, t0 + b * beat / 2, 0.16 if b % 2 == 0 else 0.08)
        melody = [notes[idx] + 24 for idx in ((0, 2, 1, 3) if i % 2 == 0 else (3, 1, 2, 0))]
        for j, n in enumerate(melody):
            if j and rng.random() < 0.2:
                continue
            _add(mix, bell(hz(n), 1.5), t0 + j * beat, 0.12)
        t0 += bar
        i += 1
    return _finish(mix, perc, seconds, 8000, 0.35)


def compose(seconds: float, seed: int, mood: str = "calm") -> np.ndarray:
    if mood == "upbeat":
        return compose_upbeat(seconds, seed)
    if mood == "festive":
        return compose_festive(seconds, seed)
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
    p = argparse.ArgumentParser(description="A synthesised music bed, free of any licence.")
    p.add_argument("--seconds", type=float, default=20)
    p.add_argument("--seed", type=int, default=0, help="Picks key, progression and tempo")
    p.add_argument("--mood", choices=MOODS, default="calm")
    p.add_argument("--out", required=True, help="MP3 or WAV")
    a = p.parse_args()
    print(write(compose(a.seconds, a.seed, a.mood), Path(a.out)))


if __name__ == "__main__":
    main()
