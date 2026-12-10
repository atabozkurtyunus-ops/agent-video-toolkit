import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';

// Sound effects placed on frames: whooshes at scene cuts, clicks on sentences and reveals.
// Made with earshot (CPU, no key, free for commercial use).
export type Cue = { frame: number; src: 'sfx/click.wav' | 'sfx/whoosh_fast.wav' | 'sfx/pen.wav'; vol: number };

export const Sfx: React.FC<{ cues: Cue[] }> = ({ cues }) => (
  <>
    {cues.filter(c => c.frame >= 0).map((c, i) => (
      <Sequence key={i} from={c.frame} durationInFrames={45}>
        <Audio src={staticFile(c.src)} volume={c.vol} />
      </Sequence>
    ))}
  </>
);
