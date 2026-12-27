"""pixabay_photos.py: pick prefers photos whose tags match the query and leaves out people and animals."""

from __future__ import annotations

import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))

import pixabay_photos as px  # noqa: E402


def photo(pid, tags, w=800, h=1200):
    return {"id": pid, "width": w, "height": h, "alt": tags, "photographer": "x", "page": "p", "src": "s"}


class PickTest(unittest.TestCase):
    def run_pick(self, hits, query="floor lamp living room", skip=None):
        with tempfile.TemporaryDirectory() as d, mock.patch.object(px, "search", return_value=hits), \
                mock.patch.object(px, "download", side_effect=lambda p, out, s=None: out) as dl:
            chosen = px.pick(query, Path(d) / "a.jpg", skip)
            dl.assert_called_once()
            return chosen["id"]

    def test_best_tag_match_wins_over_popularity(self):
        hits = [photo(1, "interior, blue, mirror"), photo(2, "floor lamp, living room, sofa")]
        self.assertEqual(self.run_pick(hits), 2)

    def test_people_animals_landscape_and_skipped_are_left_out(self):
        hits = [photo(1, "living room, woman, lamp"), photo(2, "living room, dog, lamp"),
                photo(3, "living room, lamp", w=1600, h=900), photo(4, "floor lamp, living room"),
                photo(5, "living room")]
        self.assertEqual(self.run_pick(hits, skip={4}), 5)

    def test_nothing_left_raises(self):
        with self.assertRaises(px.PixabayError):
            self.run_pick([photo(1, "girl, sofa")])


if __name__ == "__main__":
    unittest.main()
