"""instagram_publish.py: container params, validation, polling, tokens, projects and a full Reel publish
with Instagram's API replaced by a fake."""

from __future__ import annotations

import io
import json
import os
import subprocess
import sys
import tempfile
import time
import unittest
from contextlib import redirect_stdout, redirect_stderr
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))

import instagram_publish as ig  # noqa: E402


def args(**kw):
    base = dict(video=None, image=None, image_url=None, story=False, caption="Three charts. #dataviz",
                thumb_offset=None, cover_url=None, alt_text=None, collaborators=None, no_feed=False,
                ai_generated=False)
    base.update(kw)
    return SimpleNamespace(**base)


class Resp:
    def __init__(self, status=200, body=None):
        self.status_code = status
        self._body = body if body is not None else {}
        self.text = json.dumps(self._body)
        self.content = self.text.encode()

    def json(self):
        return self._body


class ParamsTest(unittest.TestCase):
    def test_trial_reel(self):
        p = ig.build_container_params(args(trial=True), "reel")
        self.assertEqual(json.loads(p["trial_params"]), {"graduation_strategy": "MANUAL"})
        self.assertNotIn("trial_params", ig.build_container_params(args(), "reel"))

    def test_carousel(self):
        import tempfile
        a = args(carousel=["a.jpg", "b.jpg"])
        self.assertEqual(ig.kind_of(a), "carousel")
        p = ig.build_container_params(a, "carousel", children=["1", "2"])
        self.assertEqual((p["media_type"], p["children"]), ("CAROUSEL", "1,2"))
        self.assertEqual(p["caption"], "Three charts. #dataviz")
        self.assertIn("2 to 10", ig.validate(args(carousel=["a.jpg"]), "carousel", None, None))
        with tempfile.TemporaryDirectory() as d:
            files = []
            for n in ("1.jpg", "2.jpg"):
                (Path(d) / n).write_bytes(b"x")
                files.append(str(Path(d) / n))
            self.assertIsNone(ig.validate(args(carousel=files), "carousel", None, None))

    def test_reel(self):
        p = ig.build_container_params(args(video="v.mp4", thumb_offset=2.5, ai_generated=True), "reel")
        self.assertEqual(p["media_type"], "REELS")
        self.assertEqual(p["upload_type"], "resumable")
        self.assertEqual(p["share_to_feed"], "true")
        self.assertEqual(p["thumb_offset"], "2500")
        self.assertEqual(p["caption"], "Three charts. #dataviz")
        self.assertEqual(p["is_ai_generated"], "true")

    def test_story_has_no_caption(self):
        p = ig.build_container_params(args(video="v.mp4", story=True), "story")
        self.assertEqual(p["media_type"], "STORIES")
        self.assertNotIn("caption", p)

    def test_image_and_collaborators(self):
        p = ig.build_container_params(args(collaborators="@one, two", alt_text="A chart"), "image",
                                      "https://x/i.jpg")
        self.assertEqual(p["image_url"], "https://x/i.jpg")
        self.assertNotIn("media_type", p)
        self.assertEqual(json.loads(p["collaborators"]), ["one", "two"])
        self.assertEqual(p["alt_text"], "A chart")

    def test_no_feed(self):
        self.assertEqual(ig.build_container_params(args(no_feed=True), "reel")["share_to_feed"], "false")


class ValidateTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.video = Path(self.dir.name) / "v.mp4"
        self.video.write_bytes(b"x")
        self.tall = {"width": 1080, "height": 1920, "seconds": 30}

    def tearDown(self):
        self.dir.cleanup()

    def test_good_reel(self):
        self.assertIsNone(ig.validate(args(), "reel", self.video, self.tall))

    def test_lengths(self):
        self.assertIn("at least 3", ig.validate(args(), "reel", self.video, {**self.tall, "seconds": 2}))
        self.assertIn("at most 60", ig.validate(args(caption=None), "story", self.video,
                                                 {**self.tall, "seconds": 90}))

    def test_caption_limits(self):
        self.assertIn("2200", ig.validate(args(caption="a" * 2201), "reel", self.video, None))
        tags = " ".join(f"#t{i}" for i in range(31))
        self.assertIn("hashtags", ig.validate(args(caption=tags), "reel", self.video, None))
        self.assertIn("no caption", ig.validate(args(), "story", self.video, None))

    def test_needs_media(self):
        self.assertIn("Give --video", ig.validate(args(), "image", None, None))

    def test_hashtag_count_ignores_url_fragments(self):
        self.assertEqual(ig.count_hashtags("See https://x.com/a#b #one #two"), 2)


class NotesTest(unittest.TestCase):
    def test_landscape_reel(self):
        notes = ig.post_notes("reel", "Hi #a", {"width": 1920, "height": 1080, "seconds": 30})
        self.assertEqual(len(notes), 1)
        self.assertIn("cutdown.py", notes[0])

    def test_no_hashtags(self):
        self.assertTrue(any("hashtags" in n for n in ig.post_notes("reel", "Hi", None)))


class WaitTest(unittest.TestCase):
    def test_until_finished(self):
        c = mock.Mock()
        c.container_status.side_effect = [{"status_code": "IN_PROGRESS"}, {"status_code": "FINISHED"}]
        sleeps = []
        self.assertEqual(ig.wait_for_container(c, "1", sleep=sleeps.append), "FINISHED")
        self.assertEqual(len(sleeps), 1)

    def test_error_and_timeout(self):
        c = mock.Mock()
        c.container_status.return_value = {"status_code": "ERROR", "status": "Error: bad codec"}
        with self.assertRaisesRegex(ig.InstagramError, "bad codec"):
            ig.wait_for_container(c, "1", sleep=lambda s: None)
        c.container_status.return_value = {"status_code": "IN_PROGRESS"}
        with self.assertRaisesRegex(ig.InstagramError, "still 'IN_PROGRESS'"):
            ig.wait_for_container(c, "1", timeout=10, poll=5, sleep=lambda s: None)


class TokenTest(unittest.TestCase):
    def test_env_wins(self):
        with mock.patch.dict(os.environ, {"INSTAGRAM_ACCESS_TOKEN": "abc"}):
            self.assertEqual(ig.get_access_token("x", "instagram")[0], "abc")

    def test_cached_token_near_expiry_is_refreshed(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.dict(os.environ, {"INSTAGRAM_TOKEN_DIR": d}), \
                mock.patch.object(ig.requests, "get", return_value=Resp(200, {"access_token": "new",
                                                                               "expires_in": 5184000})) as get:
            os.environ.pop("INSTAGRAM_ACCESS_TOKEN", None)
            ig.save_token("me", "old", 3 * 86400, "instagram")
            self.assertEqual(ig.get_access_token("me", "instagram")[0], "new")
            self.assertEqual(get.call_args.kwargs["params"]["access_token"], "old")
            cached = json.loads(ig.token_path_for("me").read_text())
            self.assertGreater(cached["expires_at"], time.time() + 50 * 86400)

    def test_facebook_token_is_not_refreshed_here(self):
        with tempfile.TemporaryDirectory() as d, mock.patch.dict(os.environ, {"INSTAGRAM_TOKEN_DIR": d}), \
                mock.patch.object(ig.requests, "get") as get:
            os.environ.pop("INSTAGRAM_ACCESS_TOKEN", None)
            ig.save_token("fb", "tok", 3 * 86400, "facebook")
            self.assertEqual(ig.get_access_token("fb", "facebook")[0], "tok")
            get.assert_not_called()

    def test_error_hints(self):
        body = json.dumps({"error": {"message": "Invalid OAuth access token", "code": 190}})
        self.assertIn("expired", ig.explain_error(400, body))


def make_video(path: Path, size: str = "540x960", seconds: int = 4):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=black:s={size}:d={seconds}",
                    "-c:v", "libx264", "-pix_fmt", "yuv420p", str(path)], check=True)


@unittest.skipUnless(subprocess.run(["which", "ffmpeg"], capture_output=True).returncode == 0, "needs ffmpeg")
class PublishFlowTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.project = Path(self.dir.name) / "proj"
        (self.project / "out").mkdir(parents=True)
        make_video(self.project / "out" / "short.mp4")
        (self.project / "project.json").write_text(json.dumps(
            {"name": "my-video", "title": "Three charts, one dataset", "description": "Same numbers. #dataviz",
             "render": {"file": "out/short.mp4"}}))
        self.calls = []
        # the session's own settings must not pick the Facebook host for these tests
        self.env = mock.patch.dict(os.environ, {"INSTAGRAM_API": "instagram"})
        self.env.start()

    def tearDown(self):
        self.env.stop()
        self.dir.cleanup()

    def fake(self, method, url, **kw):
        self.calls.append((method, url, kw.get("data"), kw.get("params")))
        path = url.split(ig.GRAPH_VERSION, 1)[1]
        if path == "/me":
            return Resp(200, {"user_id": "178", "username": "lohnsichdas", "account_type": "BUSINESS"})
        if path == "/178/media" and method == "POST":
            return Resp(200, {"id": "900", "uri": "https://rupload.facebook.com/ig-api-upload/v24.0/900"})
        if path == "/900":
            return Resp(200, {"status_code": "FINISHED"})
        if path == "/178/media_publish":
            return Resp(200, {"id": "555"})
        if path == "/555":
            return Resp(200, {"permalink": "https://www.instagram.com/reel/abc/"})
        return Resp(404, {"error": {"message": "unexpected " + path}})

    def run_main(self, argv):
        out, err = io.StringIO(), io.StringIO()
        with mock.patch.object(sys, "argv", ["instagram_publish.py", *argv]), \
                mock.patch.dict(os.environ, {"INSTAGRAM_ACCESS_TOKEN": "t"}), \
                mock.patch.object(ig.requests.Session, "request", side_effect=self.fake), \
                mock.patch.object(ig.requests, "post", return_value=Resp(200, {"success": True})) as upload, \
                redirect_stdout(out), redirect_stderr(err):
            try:
                ig.main()
                code = 0
            except SystemExit as e:
                code = e.code or 0
        return code, out.getvalue(), err.getvalue(), upload

    def test_project_reel(self):
        code, out, err, upload = self.run_main(["--project", str(self.project), "--json-out"])
        self.assertEqual(code, 0, err)
        result = json.loads(out.strip().splitlines()[-1])
        self.assertEqual(result["mediaId"], "555")
        self.assertEqual(result["url"], "https://www.instagram.com/reel/abc/")
        create = [c for c in self.calls if c[1].endswith("/178/media")][0]
        self.assertEqual(create[2]["media_type"], "REELS")
        self.assertEqual(create[2]["caption"], "Three charts, one dataset\n\nSame numbers. #dataviz")
        self.assertEqual(upload.call_args.args[0], "https://rupload.facebook.com/ig-api-upload/v24.0/900")
        headers = upload.call_args.kwargs["headers"]
        self.assertEqual(headers["Authorization"], "OAuth t")
        self.assertEqual(headers["file_size"], str((self.project / "out" / "short.mp4").stat().st_size))
        publish = [c for c in self.calls if c[1].endswith("/media_publish")][0]
        self.assertEqual(publish[2], {"creation_id": "900"})
        saved = json.loads((self.project / "project.json").read_text())
        self.assertEqual(saved["publish"]["instagram"]["mediaId"], "555")

    def test_dry_run_calls_nothing(self):
        code, out, err, upload = self.run_main(["--project", str(self.project), "--dry-run", "--json-out"])
        self.assertEqual(code, 0, err)
        self.assertEqual(self.calls, [])
        upload.assert_not_called()
        self.assertEqual(json.loads(out)["params"]["media_type"], "REELS")

    def test_copy_lint_refuses(self):
        code, out, err, _ = self.run_main(["--project", str(self.project), "--caption", "Supercharge your charts",
                                           "--json-out"])
        self.assertEqual(code, 1)
        self.assertEqual(json.loads(out)["errorType"], "copy")
        self.assertEqual(self.calls, [])

    def test_check(self):
        def fake_check(method, url, **kw):
            if url.endswith("/content_publishing_limit"):
                return Resp(200, {"data": [{"quota_usage": 2, "config": {"quota_total": 100}}]})
            return self.fake(method, url, **kw)
        out, err = io.StringIO(), io.StringIO()
        with mock.patch.object(sys, "argv", ["instagram_publish.py", "--check", "--json-out"]), \
                mock.patch.dict(os.environ, {"INSTAGRAM_ACCESS_TOKEN": "t"}), \
                mock.patch.object(ig.requests.Session, "request", side_effect=fake_check), \
                redirect_stdout(out), redirect_stderr(err):
            with self.assertRaises(SystemExit) as cm:
                ig.main()
        self.assertEqual(cm.exception.code, 0, err.getvalue())
        result = json.loads(out.getvalue())
        self.assertEqual((result["username"], result["quotaUsage"], result["quotaTotal"]), ("lohnsichdas", 2, 100))


if __name__ == "__main__":
    unittest.main()
