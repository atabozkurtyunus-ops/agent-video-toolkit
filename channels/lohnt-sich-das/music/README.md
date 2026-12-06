# Music

Tracks for the reels, by mood: `calm/`, `upbeat/` (games, toys, tech) and `festive/` (Christmas, Advent,
Silvester). `run_day.py` picks the mood from the entry's `mood` field, else from its hashtags and title, and
takes the track in that folder used least recently; with an empty folder it synthesises one with
`tools/ambient_bed.py`. The choice is recorded in the entry's `music` field.

Only tracks free for social media: Pixabay Music without a "Content ID" label, or YouTube Audio Library tracks
marked "no attribution required". Keep the source page of each track in `sources.txt`.
