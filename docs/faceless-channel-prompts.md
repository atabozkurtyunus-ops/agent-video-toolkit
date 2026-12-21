# Faceless channel prompts

Six prompts for planning a faceless YouTube channel, from the niche to the thumbnail. They come from a public
Instagram carousel (slides 3 to 8) and are kept here as a starting point. Fill the `[BRACKETS]`, run them in order,
and let each answer feed the next.

Run any text you keep through `tools/copy_lint.py` before it goes public.

| # | Prompt | Output | Toolkit skill that picks it up |
|---|--------|--------|-------------------------------|
| 1 | Niche validator | Build, tweak or kill verdict | `yt-viral`, `yt-plan` |
| 2 | Brand builder | 15 names, taglines, bio, handle | `/brand` |
| 3 | Concept generator | 10 repeatable series concepts | `yt-plan` |
| 4 | Packaging master | 12 titles, a winner, 2 split tests | `yt-package` |
| 5 | Retention scriptwriter | Narration only, ready for TTS | `yt-script`, `/generate-voiceover` |
| 6 | Thumbnail brief | Two variations, A and B | `/thumbnail`, `yt-package` |

## Prompt 1: Niche validator

```
Act as a YouTube strategist who judges everything through CTR, AVD and AVP, and who assumes most niches fail because they cannot compound.
Niche: [NICHE]. Target audience: [WHO]. My monthly budget for freelancers: [BUDGET].
Step 1: Give me 5 to 7 proven faceless channels in this exact space. For each, name the single repeatable format they rely on, the main view driver (search, browse, or suggested), and roughly how often they post.
Step 2: Tell me what topic pool this niche draws from and whether that pool runs dry in 20 videos or 2000.
Step 3: Score the niche 1 to 10 on search demand, browse potential, monetization strength, and how easily one creative director can template the production without touching it himself.
Step 4: Name the biggest reason a channel in this niche usually stalls, and the one move that beats it.
End with a blunt verdict: build, tweak, or kill, with the reasoning in 2 sentences and no hedging.
```

## Prompt 2: Brand builder

```
I am building a faceless channel in [NICHE] for [AUDIENCE], and the name has to make the promise obvious before anyone clicks a video.
Give me 15 channel names, grouped into 3 sets of 5: literal names that state the topic, curiosity names that open a loop, and authority names that imply the channel is the definitive source.
Keep every name under 3 words where possible, easy to say out loud, and free of generic filler like "hub," "world," "zone," "tv," or "official."
For each name, add a 4 word tag line that would sit directly under it on the channel banner.
Flag any name that is hard to spell, hard to search, or already crowded with lookalike channels.
Then pick your top 3, and for each write the full channel bio, the handle you would claim, and the type of viewer it pulls first.
End by telling me which single name you would stake the channel on and why.
```

## Prompt 3: Concept generator

```
Act as a YouTube idea generator who believes the concept wins the click long before production or editing does, and who always chooses the more extreme idea.
Niche: [NICHE]. Format length: [SHORT or LONG]. Tone I want: [TONE].
Give me 10 video concepts where the premise alone makes someone stop scrolling, even with a plain thumbnail and title.
For each concept: write the core idea in one line, name the emotion it triggers (curiosity, shock, aspiration, fear of missing out), and state whether its main engine is search or browse.
Every concept must work as a repeatable series, so for each one add how the next 5 videos in that series would be titled.
Reject anything that depends on a big budget, a face on camera, or a one time event that cannot be repeated.
Rank all 10 by their ceiling, then tell me the top 3 to launch with and the order to post them in for the fastest early momentum.
```

## Prompt 4: Packaging master

```
Write 12 titles for a faceless video about [TOPIC] in [NICHE], treating the title as the single biggest lever on CTR.
Lead with curiosity or stakes, keep each title under 60 characters, and never promise something the video does not actually pay off.
Vary the angle across the 12: a number, a direct question, a contrast, a threat or warning, a reward or payoff, and a "how" or "why" framing.
If I paste a reference title or screenshot here, match that exact structure, rhythm and word count with full effort rather than a loose imitation: [REFERENCE].
For each title, note in a few words which viewer psychology it leans on.
Then shortlist your 3 strongest, explain the CTR logic behind each, and name the single title you would run first.
Finish with 2 alternate versions of that winning title so I can split test it.
```

## Prompt 5: Retention scriptwriter

```
Write a faceless narration script on [TOPIC] for a [LENGTH] video aimed at [AUDIENCE], built so average view duration stays high the whole way through.
Open with a hook in the first 2 lines that creates a clear open loop, a question or a stake the viewer needs resolved, and do not pay it off until the final section.
Structure the body so a fresh question, tension point or payoff lands every 20 to 30 seconds, and each section flows into the next without a hard stop.
Write every sentence complete, with verbs, pronouns and adverbs, and avoid short fragment sentences of 2 or 3 words.
Spell out all numbers and symbols in full so a text to speech voice reads them correctly.
Deliver it as clean narration only, with no section titles, no headers, no stage directions, just the words to be read aloud.
Close on a line that pushes the viewer toward the next video in the series rather than summarizing what they just watched.
```

The output is plain narration, so it goes straight into `VOICEOVER-SCRIPT.md`. Check the word count against
`docs/timing.md` before voicing it.

## Prompt 6: Thumbnail brief

```
Write a thumbnail brief for a faceless video titled [TITLE] in [NICHE], designed to win the click alongside the title without repeating it word for word.
Describe one clear focal subject only, and state the single emotion or stake it must communicate within half a second of someone seeing it.
Give the exact text overlay, 3 words maximum, and say whether the thumbnail should carry text at all or let the image do the work.
Specify the color contrast, the background treatment, and the exact spot where the eye should land first, then where it goes second.
Confirm it stays legible at small phone size and name anything that would clutter it.
Make it visibly distinct from these competitor thumbnails so it stands out in the suggested feed: [LINKS].
Deliver 2 variations of the concept, A and B, so I can test which pulls harder, and write it all as instructions a designer can execute from directly.
```

Text that must be legible in the image goes to Ideogram 4 (`/thumbnail`).
