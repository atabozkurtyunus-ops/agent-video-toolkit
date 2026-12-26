# Music

Tracks for the reels, by mood: `calm/`, `upbeat/` (games, toys, tech) and `festive/` (Christmas, Advent,
Silvester). `run_day.py` picks the mood from the entry's `mood` field, else from its hashtags and title, and
takes the track in that folder used least recently; with an empty folder it synthesises one with
`tools/ambient_bed.py`. The choice is recorded in the entry's `music` field.

Only tracks free for social media: Pixabay Music without a "Content ID" label, or YouTube Audio Library tracks
marked "no attribution required". Keep the source page of each track in `sources.txt`.

## Tracks in the folders (26 December 2026)

The owner downloaded these from the YouTube Audio Library and sent them in the chat. Check a track's licence
line in the library before adding new ones: pick "Attribution not required", or credit the artist in the caption.

| Folder | File | Artist and title |
|---|---|---|
| festive | o-christmas-tree.mp3 | Jingle Punks, O Christmas Tree (Instrumental) |
| upbeat | bunny-hop.mp3 | Quincas Moreira, Bunny Hop |
| upbeat | brain-trust.mp3 | Wayne Jones, Brain Trust |
| upbeat | summer-smile.mp3 | Silent Partner, Summer Smile |
| upbeat | spring-in-my-step.mp3 | Silent Partner, Spring In My Step |
| calm | bike-rides.mp3 | The Green Orbs, Bike Rides |
| calm | jazz-in-paris.mp3 | Media Right Productions, Jazz In Paris |
| calm | if-i-had-a-chicken.mp3 | Kevin MacLeod, If I Had a Chicken |

`run_day.py` trims silence at the start of a track and levels it to -16 LUFS, so tracks of any loudness mix the
same under the narration.
