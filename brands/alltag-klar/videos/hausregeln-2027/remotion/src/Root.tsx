import React from 'react';
import { Composition } from 'remotion';
import { FILM, Film } from './Film';
import { CoverA, CoverB } from './ThumbFilm';
export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={FILM.total} fps={30} width={1920} height={1080} />
    <Composition id="CoverA" component={CoverA} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="CoverB" component={CoverB} durationInFrames={1} fps={30} width={1280} height={720} />
  </>
);
