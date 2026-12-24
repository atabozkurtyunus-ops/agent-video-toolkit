import React from 'react';
import { Composition } from 'remotion';
import { FPS, LAYOUT, Nk2027 } from './Nk2027';
import { NkFoto } from './NkFoto';
import { ThumbNkA, ThumbNkB, ThumbNkC } from './ThumbNk';
export const Root: React.FC = () => (
  <>
    <Composition id="Nk2027" component={Nk2027} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} />
    <Composition id="NkFoto" component={NkFoto} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} />
    <Composition id="NkFoto2" component={NkFoto} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} defaultProps={{ look: 2 as const }} />
    <Composition id="NkFoto3" component={NkFoto} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} defaultProps={{ look: 3 as const }} />
    <Composition id="ThumbNkA" component={ThumbNkA} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbNkB" component={ThumbNkB} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbNkC" component={ThumbNkC} durationInFrames={1} fps={FPS} width={1280} height={720} />
  </>
);
