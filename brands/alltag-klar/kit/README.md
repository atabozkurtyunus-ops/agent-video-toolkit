# Alltag Klar kit: SourceCard

Shows the source on screen: a screenshot of the official page, the cited lines marked in yellow, the
source and the day it was checked underneath. Learned from creators who show the help page or the
law next to the claim (see `../learnings.md`).

1. Shoot the page (Playwright, from the toolkit root or the project):

   ```bash
   node brands/alltag-klar/kit/source_shot.cjs https://www.gesetze-im-internet.de/burlg/__9.html projects/alltag-shorts/public/urlaubkrank
   ```

   Other sites: pass `--title` and `--text` selectors for the heading and the cited paragraph.
   `--width 300` keeps the text readable on a phone (body about 37 px in a 1080 frame).

2. Copy `SourceCard.tsx` to `projects/alltag-shorts/src/` and use it in an episode:

   ```tsx
   import boxes from '../public/urlaubkrank/source.json';
   <Sequence from={cue} durationInFrames={120}>
     <SourceCard image="urlaubkrank/source.png" imageCssWidth={boxes.card.w} imageCssHeight={boxes.card.h}
       lines={boxes.lines} url="gesetze-im-internet.de/burlg/__9.html"
       source="Bundesurlaubsgesetz § 9" checked="abgerufen am 9.12.2026" />
   </Sequence>
   ```

Rules: the text on screen is the page's own text, never retyped. Mark only the sentence the narration
says. "abgerufen am" is the day the page was shot. Long paragraphs: mark one sentence, not all of it.
