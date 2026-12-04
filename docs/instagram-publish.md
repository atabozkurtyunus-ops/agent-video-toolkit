# Publishing to Instagram

`tools/instagram_publish.py` publishes a rendered video as a Reel or a Story, or an image as a post, through
Instagram's content publishing API. Publishing is three calls: create a media container, wait until Instagram
has processed it, publish it. A video goes straight from disk with a resumable upload, so it needs no public URL.

## One-time setup

1. **A Business or Creator account.** In the Instagram app: Settings, Account type and tools, Switch to
   professional account. Personal accounts cannot publish through the API.
2. **A Meta developer app.** At developers.facebook.com/apps, create an app, choose the use case for managing
   messaging and content on Instagram, and add the **Instagram** product.
3. **Add the account and generate a token.** In the app, open Instagram, API setup with Instagram login. Add the
   Instagram account (you log in to Instagram and allow it), then press Generate token next to it. The token
   needs `instagram_business_basic` and `instagram_business_content_publish`.
4. **Give the tool the token**, either in `.env`:

   ```bash
   INSTAGRAM_ACCESS_TOKEN=IGAA...
   ```

   or cached, so the tool renews it before its 60 days run out:

   ```bash
   uv run tools/instagram_publish.py --save-token IGAA...
   ```

   `INSTAGRAM_ACCESS_TOKEN`, when it is set, always wins over the cache. `--account NAME` keeps a separate
   token for a second account.

While the app is in development mode it publishes for the accounts added to it, which is all a personal tool
needs. App Review is only for publishing on behalf of other people's accounts.

### With a Facebook Page instead (optional)

If the Instagram account is linked to a Facebook Page and you use a Facebook Login token (permissions
`instagram_basic` and `instagram_content_publish`), add `--api facebook` (or `INSTAGRAM_API=facebook`) and set
`INSTAGRAM_USER_ID` to the Instagram account's id. The calls go to `graph.facebook.com`; the tool does not renew
Facebook tokens.

### In a cloud session

A Claude Code cloud session reaches Instagram only when its environment allows `graph.instagram.com` (or
`graph.facebook.com`) and `rupload.facebook.com`, where the video is uploaded. Save the token as a network secret
for both hosts so the proxy adds it, and set `INSTAGRAM_ACCESS_TOKEN=proxy` (any value) to let the tool start.
The upload host reads the token from an `Authorization: OAuth ...` header.

## Use

```bash
# Token, account type and posts used in the last 24 hours
uv run tools/instagram_publish.py --check

# A Reel, cover frame at 2 s, labelled as made with AI
uv run tools/instagram_publish.py --video out/short.mp4 \
    --caption "One dataset, three charts. Which reads fastest? #dataviz #charts" \
    --thumb-offset 2 --ai-generated

# From a project: video from render.file (or the newest out/*.mp4), caption from publish.instagram.caption,
# else the title and description; the post is written back under publish.instagram
uv run tools/instagram_publish.py --project projects/my-video

# A Story (no caption on Stories)
uv run tools/instagram_publish.py --video out/short.mp4 --story

# An image post (JPEG at a public URL, or a local file hosted on R2 for an hour)
uv run tools/instagram_publish.py --image-url https://example.com/card.jpg --caption "New video today"
uv run tools/instagram_publish.py --image out/thumb.png --caption "New video today"

# Everything checked, nothing published
uv run tools/instagram_publish.py --project projects/my-video --dry-run
```

| Option | What it does |
|--------|--------------|
| `--caption`, `--caption-file` | Up to 2,200 characters, 30 hashtags and 20 @mentions. |
| `--thumb-offset` | Seconds into the Reel for its cover. `--cover-url` takes a cover image at a public URL. |
| `--no-feed` | The Reel shows in the Reels tab only, not on the profile grid and feed. |
| `--collaborators` | Usernames invited as collaborators, comma separated. |
| `--alt-text` | Alt text for an image post. |
| `--ai-generated` | Labels the post as made with AI. Use it for generated people or footage. |
| `--json-out` | One JSON line on stdout: `mediaId`, `url`, `kind`. |
| `--allow-copy` | Publish even when the copy lint refuses the caption. |

## What it checks before publishing

- **Refusals:** a missing file, a video under 3 s, a Reel over 15 min or a Story over 60 s, a type Instagram does
  not take (video: MP4, MOV; image: JPEG, PNG converted to JPEG), a caption over its limits, a caption on a
  Story, and the copy lint on the caption.
- **Notes**, never refusals: no caption, no hashtags, a landscape or square video. Reels and Stories fill the
  screen at 9:16; `tools/cutdown.py --platform reels` makes that version of a 16:9 render.

## Errors

| Message | Fix |
|---------|-----|
| `No Instagram token` | Set `INSTAGRAM_ACCESS_TOKEN`, or `--save-token`. |
| `Instagram error 400: ... (code 190)` | The token is wrong or expired: generate a new one. |
| `lacks a permission` | Generate the token again with the content publish permission ticked. |
| `publishing limit` | Instagram allows a set number of API posts per 24 hours; `--check` shows the count. |
| `could not process the media (ERROR)` | Re-encode to H.264 MP4 with AAC audio (`tools/cutdown.py` output is fine). |
| `Could not reach Instagram` | The network blocks it; in a cloud session allow the hosts above. |
