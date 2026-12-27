# Publishing to Pinterest

`tools/pinterest_publish.py` publishes a rendered video or an image as a Pin on one of your boards, through
the Pinterest API v5. A video Pin is three calls: register the upload, send the file to the address Pinterest
returns, then create the Pin once Pinterest has processed the video. The tool waits for the processing (up to
15 minutes) on its own.

## One-time setup

1. **A Pinterest Business account.** Convert a personal account in Settings, Account management, or make a new
   one at pinterest.com/business/create.
2. **A developer app.** At developers.pinterest.com/apps, connect the Business account and create an app. Pinterest
   reviews the request for the app; it starts with **Trial** access.
3. **A token.** On the app's page, generate an access token with these scopes: `boards:read`, `boards:write`,
   `pins:read`, `pins:write`, `user_accounts:read`. Put it in `.env`:

   ```bash
   PINTEREST_ACCESS_TOKEN=pina_...
   ```

   That is enough to publish. A generated token expires, so for a token that renews itself use the login
   below instead.
4. **Standard access.** Pins made with Trial access are not public. When a test Pin works, apply for Standard
   access on the app's page; Pinterest reviews it, usually in a few days. Until then, if Pinterest refuses a
   write because of the access tier, add `--sandbox` (it sends the calls to `api-sandbox.pinterest.com`).

### A token that renews itself (optional)

Add the app's ID and secret key to `.env` and add a redirect URI on the app's page (any HTTPS address you own
works, the page does not need to exist):

```bash
PINTEREST_APP_ID=1234567
PINTEREST_APP_SECRET=...
```

```bash
uv run tools/pinterest_publish.py --auth-url https://example.com/callback
# open the printed URL, allow the app, copy the code=... from the address you land on
uv run tools/pinterest_publish.py --auth-code CODE --redirect-uri https://example.com/callback
```

The token and its refresh token are cached in `_internal/.pinterest/` (gitignored), and the tool refreshes the
token when it expires. `--account NAME` keeps a separate token for a second Pinterest account.
`PINTEREST_ACCESS_TOKEN`, when it is set, always wins over the cache.

### In a cloud session

A Claude Code cloud session reaches Pinterest only when its environment allows `api.pinterest.com` (and
`api-sandbox.pinterest.com` for `--sandbox`). The video itself goes to Pinterest's upload address,
`pinterest-media-upload.s3-accelerate.amazonaws.com`, which has to be allowed too. The token is best saved as a
network secret for `api.pinterest.com`: the proxy adds it to every request, so set
`PINTEREST_ACCESS_TOKEN=proxy` (any value) to let the tool start.

## Use

```bash
# Is the token good, which account, which boards
uv run tools/pinterest_publish.py --check

# Make a board
uv run tools/pinterest_publish.py --create-board "Videos" --description "Short videos"

# A video Pin, cover at 2 s
uv run tools/pinterest_publish.py --video out/short.mp4 --board "Videos" \
    --title "One chart, three designs" --description "How the same data reads three ways." \
    --link https://example.com --cover-time 2

# From a project: video from render.file (or the newest out/*.mp4), title and description from project.json,
# and the Pin written back under publish.pinterest
uv run tools/pinterest_publish.py --project projects/my-video --board "Videos"

# An image Pin
uv run tools/pinterest_publish.py --image out/thumb.png --board "Videos" --title "The thumbnail"

# Everything checked, nothing published
uv run tools/pinterest_publish.py --project projects/my-video --board "Videos" --dry-run
```

| Option | What it does |
|--------|--------------|
| `--board` | Board name (any case) or id. An unknown name lists the boards there are. |
| `--title`, `--description`, `--description-file` | Up to 100 and 800 characters. |
| `--link` | Where the Pin sends people: the video on YouTube, a site, a shop. |
| `--alt-text` | Up to 500 characters, read by screen readers. |
| `--cover`, `--cover-url`, `--cover-time` | The video's cover: a PNG or JPEG, an image URL, or a frame (default 0 s). |
| `--ai-disclosure` | `AI_MODIFIED` or `SYNTHETIC_PERFORMER`, repeatable. Use it for generated people or footage. |
| `--section` | A board section id. |
| `--json-out` | One JSON line on stdout: `pinId`, `url`, `boardId`, `mediaId`. |
| `--allow-copy` | Publish even when the copy lint refuses the title or description. |

`--project` fills only what you did not pass. It reads `publish.pinterest.title`, then `publish.youtube.title`,
then `title`, then `name`; the link defaults to `publish.youtube.url` when the video is already on YouTube.

## What it checks before publishing

- **Refusals:** no board, a missing file, a video under 4 s, a type Pinterest does not take (video: MP4, MOV,
  M4V; image and cover: PNG, JPEG), a field over its limit, a link that is not http(s), and the copy lint on the
  title, description and alt text.
- **Notes**, never refusals: no title, description or link, and a landscape or square video. Pinterest shows
  vertical video (2:3 or 9:16) larger in the feed; `tools/cutdown.py` makes a 9:16 version of a 16:9 render.

## Errors

| Message | Fix |
|---------|-----|
| `No Pinterest token` | Set `PINTEREST_ACCESS_TOKEN`, or log in with `--auth-url` and `--auth-code`. |
| `Pinterest error 401` | The token is wrong or expired: generate a new one. |
| `Pinterest error 403` | A scope is missing, or Trial access refuses the write: try `--sandbox`, apply for Standard. |
| `Could not reach Pinterest` | The network blocks it; in a cloud session allow the hosts above. |
| `still 'processing'` | Pinterest is slow today; the media id in the message is kept, try again later. |
