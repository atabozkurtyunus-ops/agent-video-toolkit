"""run_day.py music: the mood is guessed from the entry, and owner tracks rotate before any repeats."""
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools"))
sys.path.insert(0, str(ROOT / "channels/lohnt-sich-das"))
import run_day  # noqa: E402


class MusicTest(unittest.TestCase):
    def test_mood_of(self):
        self.assertEqual(run_day.mood_of({"hashtags": ["spieleabend"], "title": "Hitster"}), "upbeat")
        self.assertEqual(run_day.mood_of({"hashtags": ["adventsdeko"], "title": "Tannenzweige"}), "festive")
        self.assertEqual(run_day.mood_of({"hashtags": ["kaffee"], "title": "Jura"}), "calm")
        self.assertEqual(run_day.mood_of({"hashtags": ["spieleabend"], "mood": "calm"}), "calm")

    def test_tracks_rotate(self):
        with tempfile.TemporaryDirectory() as tmp:
            old = run_day.MUSIC_DIR
            run_day.MUSIC_DIR = Path(tmp)
            try:
                (Path(tmp) / "upbeat").mkdir()
                for n in ("a.mp3", "b.mp3"):  # a second of silence, then a tone: the silence is trimmed
                    subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "sine=f=440:d=3", "-af",
                                    "adelay=1000", str(Path(tmp) / "upbeat" / n)], check=True)
                today = {"date": "2026-12-06"}
                plan = {"entries": [{"date": "2026-12-05", "music": "upbeat/a.mp3"}, today]}
                self.assertEqual(run_day.pick_track(today, plan, "upbeat").name, "b.mp3")
                self.assertIsNone(run_day.pick_track(today, plan, "calm"))
                out = Path(tmp) / "out"
                out.mkdir()
                self.assertEqual(run_day.music_bed(dict(today, hashtags=["spieleabend"]), out, plan), "bed.mp3")
                secs = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
                                             "csv=p=0", str(out / "bed.mp3")], capture_output=True,
                                            text=True).stdout)
                self.assertLess(secs, 3.5)
            finally:
                run_day.MUSIC_DIR = old


if __name__ == "__main__":
    unittest.main()
