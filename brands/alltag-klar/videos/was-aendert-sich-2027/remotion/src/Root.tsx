import React from 'react';
import { Composition } from 'remotion';
import { FPS, LAYOUT, Lang2027 } from './Lang2027';
import { Thumb } from './Thumb';
import { KindergeldShort, KG_TOTAL } from './KindergeldShort';
import { ShareSquare, ShareStory } from './Share';
import { ThumbA, ThumbB, ThumbB2, ThumbC } from './ThumbVariants';
export const Root: React.FC = () => (
  <>
    <Composition id="Lang2027" component={Lang2027} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} />
    <Composition id="Thumb" component={Thumb} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbA" component={ThumbA} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbB" component={ThumbB} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbC" component={ThumbC} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbB2" component={ThumbB2} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="KindergeldShort" component={KindergeldShort} durationInFrames={KG_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="ShareSquare" component={ShareSquare} durationInFrames={1} fps={FPS} width={1080} height={1080} />
    <Composition id="ShareStory" component={ShareStory} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
