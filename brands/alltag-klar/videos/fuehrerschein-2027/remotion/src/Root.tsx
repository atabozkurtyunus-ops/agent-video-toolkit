import React from 'react';
import { Composition } from 'remotion';
import { FPS, LAYOUT, Fs2027 } from './Fs2027';
import { ShortFs, ShortFsCover, SHORT_TOTAL } from './ShortFs';
import { ThumbFsA, ThumbFsB, ThumbFsC } from './ThumbFs';
import { FILM, Film } from './Film';
import { FilmCoverA, FilmCoverB } from './ThumbFilm';
export const Root: React.FC = () => (
  <>
    <Composition id="FilmCoverA" component={FilmCoverA} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="FilmCoverB" component={FilmCoverB} durationInFrames={1} fps={30} width={1280} height={720} />
    <Composition id="Film" component={Film} durationInFrames={FILM.total} fps={30} width={1920} height={1080} />
    <Composition id="Fs2027" component={Fs2027} durationInFrames={LAYOUT.total} fps={FPS} width={1920} height={1080} />
    <Composition id="ThumbFsA" component={ThumbFsA} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbFsB" component={ThumbFsB} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ThumbFsC" component={ThumbFsC} durationInFrames={1} fps={FPS} width={1280} height={720} />
    <Composition id="ShortFs" component={ShortFs} durationInFrames={SHORT_TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="ShortFsCover" component={ShortFsCover} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
