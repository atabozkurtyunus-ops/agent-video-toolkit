"""photo_reel.py and ambient_bed.py: a short reel renders with music and covers at the right sizes."""

from __future__ import annotations

import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))

import ambient_bed  # noqa: E402
import photo_reel  # noqa: E402


def probe(path: Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height:format=duration",
                          "-of", "json", str(path)], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


@unittest.skipUnless(subprocess.run(["which", "ffmpeg"], capture_output=True).returncode == 0, "needs ffmpeg")
class PhotoReelTest(unittest.TestCase):
    def test_reel_with_bed_and_covers(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            for i, colour in enumerate(["#8a6", "#a86", "#68a"]):
                Image.new("RGB", (800, 1200), colour).save(d / f"{i}.jpg")
            ambient_bed.write(ambient_bed.compose(8, seed=1), d / "bed.mp3")
            (d / "spec.json").write_text(json.dumps({
                "title": "Drei Ideen", "subtitle": "Test", "cover_image": "0.jpg", "handle": "Test",
                "slides": [{"image": "1.jpg", "heading": "1. Licht", "text": "Eine Lampe"},
                           {"image": "2.jpg", "heading": "2. Stoffe", "text": "Eine Decke"}],
                "end": {"heading": "Speichern", "text": "Mehr morgen"}, "music": "bed.mp3"}))
            result = photo_reel.render(d / "spec.json", d / "out" / "reel.mp4")
            info = probe(d / "out" / "reel.mp4")
            kinds = {s["codec_type"]: s for s in info["streams"]}
            self.assertEqual((kinds["video"]["width"], kinds["video"]["height"]), (1080, 1920))
            self.assertIn("audio", kinds)
            expected = photo_reel.TITLE_S + 2 * photo_reel.SLIDE_S + photo_reel.END_S - 3 * photo_reel.FADE_S
            self.assertAlmostEqual(float(info["format"]["duration"]), expected, delta=0.2)
            self.assertEqual(Image.open(result["cover"]).size, (1080, 1920))
            self.assertEqual(Image.open(result["pin_cover"]).size, (1000, 1500))

    def test_beds_differ_by_seed(self):
        a, b = ambient_bed.compose(3, seed=0), ambient_bed.compose(3, seed=7)
        self.assertEqual(len(a), 3 * ambient_bed.SR)
        self.assertGreater(abs(a - b).mean(), 0.01)
        self.assertLessEqual(abs(a).max(), 0.81)

    def test_every_mood_renders(self):
        for mood in ambient_bed.MOODS:
            x = ambient_bed.compose(3, seed=2, mood=mood)
            self.assertEqual(len(x), 3 * ambient_bed.SR, mood)
            self.assertLessEqual(abs(x).max(), 0.81, mood)
        self.assertGreater(abs(ambient_bed.compose(3, 2, "upbeat") - ambient_bed.compose(3, 2, "calm")).mean(), 0.01)


if __name__ == "__main__":
    unittest.main()
