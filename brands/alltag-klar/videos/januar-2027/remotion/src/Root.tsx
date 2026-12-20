import React from 'react';
import { Composition } from 'remotion';
import { FPS, LAYOUT, Jan2027 } from './Jan2027';
export const Root: React.FC = () => (
  <>
    <Composition id="Jan2027" component={Jan2027} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} />
  </>
);
