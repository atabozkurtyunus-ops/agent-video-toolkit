import React from 'react';
import { Composition } from 'remotion';
import { FPS, LAYOUT, Jan2027 } from './Jan2027';
import { ThumbJanA, ThumbJanB, ThumbJanC } from './ThumbJan';
export const Root: React.FC = () => (
  <>
    <Composition id="Jan2027" component={Jan2027} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbJanA" component={ThumbJanA} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbJanB" component={ThumbJanB} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbJanC" component={ThumbJanC} durationInFrames={1} fps={FPS} width={1280} height={720} />
  </>
);
