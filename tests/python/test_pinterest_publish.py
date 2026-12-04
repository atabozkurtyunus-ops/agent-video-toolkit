"""pinterest_publish.py: the Pin body, validation, boards, media polling, projects and a full publish with
Pinterest's API replaced by a fake."""

from __future__ import annotations

import io
import json
import os
import subprocess
import sys
import tempfile
import unittest
from contextlib import redirect_stdout, redirect_stderr
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))

import pinterest_publish as pp  # noqa: E402

PNG = bytes.fromhex("89504e470d0a1a0a0000000d4948445200000001000000010806000000"
                    "1f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082")


def args(**kw):
    base = dict(board="Videos", title="A title", description="A description", link="https://example.com",
                alt_text=None, section=None, cover=None, cover_url=None, cover_time=0, ai_disclosure=None,
                image_url=None)
    base.update(kw)
    return SimpleNamespace(**base)


class Resp:
    def __init__(self, status=200, body=None, headers=None):
        self.status_code = status
        self._body = body if body is not None else {}
        self.text = json.dumps(self._body)
        self.content = self.text.encode()
        self.headers = headers or {}

    def json(self):
        return self._body


class BodyTest(unittest.TestCase):
    def test_video_body_uses_media_id_and_key_frame(self):
        body = pp.build_pin_body(args(cover_time=2.4), "123", "video", Path("v.mp4"), "987")
        self.assertEqual(body["board_id"], "123")
        self.assertEqual(body["media_source"], {"source_type": "video_id", "media_id": "987",
                                                "cover_image_key_frame_time": 2})
        self.assertEqual(body["title"], "A title")
        self.assertNotIn("alt_text", body)

    def test_video_cover_file_is_inline_base64(self):
        with tempfile.TemporaryDirectory() as d:
            cover = Path(d) / "c.png"
            cover.write_bytes(PNG)
            body = pp.build_pin_body(args(cover=str(cover)), "1", "video", Path("v.mp4"), "9")
        src = body["media_source"]
        self.assertEqual(src["cover_image_content_type"], "image/png")
        self.assertNotIn("cover_image_key_frame_time", src)
        self.assertTrue(src["cover_image_data"].startswith("iVBOR"))

    def test_image_file_and_url(self):
        with tempfile.TemporaryDirectory() as d:
            img = Path(d) / "i.jpg"
            img.write_bytes(b"jpeg")
            body = pp.build_pin_body(args(), "1", "image", img)
            self.assertEqual(body["media_source"]["content_type"], "image/jpeg")
            dry = pp.build_pin_body(args(), "1", "image", img, inline_image=False)
            self.assertEqual(dry["media_source"]["data"], "<i.jpg as base64>")
        body = pp.build_pin_body(args(image_url="https://x/i.png"), "1", "image", None)
        self.assertEqual(body["media_source"], {"source_type": "image_url", "url": "https://x/i.png"})

    def test_ai_disclosure(self):
        body = pp.build_pin_body(args(ai_disclosure=["AI_MODIFIED"]), "1", "video", Path("v.mp4"), "9")
        self.assertEqual(body["ai_disclosures"], {"values": ["AI_MODIFIED"]})


class ValidateTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.video = Path(self.dir.name) / "v.mp4"
        self.video.write_bytes(b"x")

    def tearDown(self):
        self.dir.cleanup()

    def test_good(self):
        self.assertIsNone(pp.validate(args(), "video", self.video, {"width": 1080, "height": 1920, "seconds": 20}))

    def test_needs_board_and_media(self):
        self.assertIn("--board", pp.validate(args(board=None), "video", self.video, None))
        self.assertIn("Give --video", pp.validate(args(), "image", None, None))

    def test_too_short_and_wrong_type(self):
        self.assertIn("at least 4 s", pp.validate(args(), "video", self.video,
                                                   {"width": 1, "height": 2, "seconds": 2.0}))
        gif = Path(self.dir.name) / "a.gif"
        gif.write_bytes(b"x")
        self.assertIn("PNG or JPEG", pp.validate(args(), "image", gif, None))

    def test_limits_and_link(self):
        self.assertIn("allows 100", pp.validate(args(title="t" * 101), "video", self.video, None))
        self.assertIn("allows 800", pp.validate(args(description="d" * 801), "video", self.video, None))
        self.assertIn("http", pp.validate(args(link="example.com"), "video", self.video, None))


class NotesAndBoardsTest(unittest.TestCase):
    def test_landscape_video_gets_a_note(self):
        notes = pp.pin_notes("T", "D", "https://x", None, {"width": 1920, "height": 1080, "seconds": 30})
        self.assertEqual(len(notes), 1)
        self.assertIn("cutdown.py", notes[0])

    def test_vertical_complete_has_no_notes(self):
        self.assertEqual(pp.pin_notes("T", "D", "https://x", None, {"width": 1080, "height": 1920, "seconds": 30}),
                         [])

    def test_board_by_id_or_name(self):
        boards = [{"id": "11", "name": "Videos"}, {"id": "22", "name": "Shorts"}]
        self.assertEqual(pp.resolve_board(boards, "22")["name"], "Shorts")
        self.assertEqual(pp.resolve_board(boards, " videos ")["id"], "11")
        self.assertIsNone(pp.resolve_board(boards, "Nope"))

    def test_trial_hint(self):
        msg = pp.explain_error(403, json.dumps({"message": "Apps with Trial access may not create Pins"}),
                               pp.API_BASE)
        self.assertIn("--sandbox", msg)


class MediaWaitTest(unittest.TestCase):
    def test_polls_until_succeeded(self):
        client = mock.Mock()
        client.media_status.side_effect = [{"status": "registered"}, {"status": "processing"},
                                           {"status": "succeeded"}]
        sleeps = []
        self.assertEqual(pp.wait_for_media(client, "9", sleep=sleeps.append), "succeeded")
        self.assertEqual(len(sleeps), 2)

    def test_failed_and_timeout(self):
        client = mock.Mock()
        client.media_status.return_value = {"status": "failed"}
        with self.assertRaises(pp.PinterestError):
            pp.wait_for_media(client, "9", sleep=lambda s: None)
        client.media_status.return_value = {"status": "processing"}
        with self.assertRaisesRegex(pp.PinterestError, "still 'processing'"):
            pp.wait_for_media(client, "9", timeout=10, poll=5, sleep=lambda s: None)


class TokenTest(unittest.TestCase):
    def test_env_token_wins(self):
        with mock.patch.dict(os.environ, {"PINTEREST_ACCESS_TOKEN": "abc"}):
            self.assertEqual(pp.get_access_token("default", pp.API_BASE), ("abc", "PINTEREST_ACCESS_TOKEN"))

    def test_expired_cached_token_is_refreshed(self):
        with tempfile.TemporaryDirectory() as d, \
                mock.patch.dict(os.environ, {"PINTEREST_TOKEN_DIR": d, "PINTEREST_APP_ID": "id",
                                             "PINTEREST_APP_SECRET": "s"}), \
                mock.patch.object(pp.requests, "post") as post:
            os.environ.pop("PINTEREST_ACCESS_TOKEN", None)
            pp.save_token("me", {"access_token": "old", "refresh_token": "r1", "expires_in": 1})
            post.return_value = Resp(200, {"access_token": "new", "expires_in": 2592000})
            token, _ = pp.get_access_token("me", pp.API_BASE)
            self.assertEqual(token, "new")
            self.assertEqual(post.call_args.kwargs["data"]["refresh_token"], "r1")
            cached = json.loads(pp.token_path_for("me").read_text())
            self.assertEqual(cached["refresh_token"], "r1")  # kept when the response has none

    def test_no_token(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.dict(os.environ, {"PINTEREST_TOKEN_DIR": d}):
            os.environ.pop("PINTEREST_ACCESS_TOKEN", None)
            with self.assertRaisesRegex(pp.PinterestError, "No Pinterest token"):
                pp.get_access_token("default", pp.API_BASE)


def make_video(path: Path, seconds: int = 5, size: str = "540x960"):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=black:s={size}:d={seconds}",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", str(path)], check=True)


@unittest.skipUnless(subprocess.run(["which", "ffmpeg"], capture_output=True).returncode == 0, "needs ffmpeg")
class PublishFlowTest(unittest.TestCase):
    """main() end to end, with every HTTP call answered by a fake Pinterest."""

    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.project = Path(self.dir.name) / "proj"
        (self.project / "out").mkdir(parents=True)
        make_video(self.project / "out" / "short.mp4")
        (self.project / "project.json").write_text(json.dumps(
            {"name": "my-video", "title": "Three charts, one dataset", "description": "The same numbers drawn "
             "three ways.", "render": {"file": "out/short.mp4"}, "phase": "complete"}))
        self.calls = []

    def tearDown(self):
        self.dir.cleanup()

    def fake_request(self, method, url, **kw):
        self.calls.append((method, url, kw.get("json")))
        path = url.split("/v5", 1)[1]
        if path == "/boards" and method == "GET":
            return Resp(200, {"items": [{"id": "55", "name": "Videos", "privacy": "PUBLIC"}], "bookmark": None})
        if path == "/media" and method == "POST":
            return Resp(201, {"media_id": "777", "media_type": "video", "upload_url": "https://upload.example/",
                              "upload_parameters": {"key": "k", "policy": "p"}})
        if path == "/media/777":
            return Resp(200, {"media_id": "777", "status": "succeeded"})
        if path == "/pins" and method == "POST":
            return Resp(201, {"id": "4242"})
        return Resp(404, {"message": "unexpected " + path})

    def run_main(self, argv):
        out, err = io.StringIO(), io.StringIO()
        with mock.patch.object(sys, "argv", ["pinterest_publish.py", *argv]), \
                mock.patch.dict(os.environ, {"PINTEREST_ACCESS_TOKEN": "t"}), \
                mock.patch.object(pp.requests.Session, "request", side_effect=self.fake_request), \
                mock.patch.object(pp.requests, "post", return_value=Resp(204)) as upload, \
                redirect_stdout(out), redirect_stderr(err):
            try:
                pp.main()
                code = 0
            except SystemExit as e:
                code = e.code or 0
        return code, out.getvalue(), err.getvalue(), upload

    def test_project_publish_records_the_pin(self):
        code, out, err, upload = self.run_main(["--project", str(self.project), "--board", "videos",
                                                "--cover-time", "1", "--json-out"])
        self.assertEqual(code, 0, err)
        result = json.loads(out.strip().splitlines()[-1])
        self.assertEqual(result["pinId"], "4242")
        self.assertEqual(result["url"], "https://www.pinterest.com/pin/4242/")
        self.assertEqual(upload.call_args.kwargs["data"], {"key": "k", "policy": "p"})
        pin_body = [c[2] for c in self.calls if c[1].endswith("/pins")][0]
        self.assertEqual(pin_body["board_id"], "55")
        self.assertEqual(pin_body["title"], "Three charts, one dataset")
        self.assertEqual(pin_body["media_source"]["media_id"], "777")
        saved = json.loads((self.project / "project.json").read_text())
        self.assertEqual(saved["publish"]["pinterest"]["pinId"], "4242")
        self.assertEqual(saved["phase"], "complete")

    def test_dry_run_calls_nothing(self):
        code, out, err, upload = self.run_main(["--project", str(self.project), "--board", "Videos",
                                                "--dry-run", "--json-out"])
        self.assertEqual(code, 0, err)
        self.assertEqual(self.calls, [])
        upload.assert_not_called()
        self.assertTrue(json.loads(out)["authReady"])

    def test_unknown_board_lists_the_real_ones(self):
        code, out, err, _ = self.run_main(["--project", str(self.project), "--board", "Nope", "--json-out"])
        self.assertEqual(code, 1)
        self.assertIn("'Videos'", json.loads(out)["error"])

    def test_copy_lint_refuses_before_any_call(self):
        code, out, err, _ = self.run_main(["--project", str(self.project), "--board", "Videos",
                                           "--title", "Supercharge your charts", "--json-out"])
        self.assertEqual(code, 1)
        self.assertEqual(json.loads(out)["errorType"], "copy")
        self.assertEqual(self.calls, [])


if __name__ == "__main__":
    unittest.main()
