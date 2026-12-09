import React from 'react';
import { Composition } from 'remotion';
import { FPS, LAYOUT, Lang2027 } from './Lang2027';
export const Root: React.FC = () => (
  <Composition id="Lang2027" component={Lang2027} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} />
);
