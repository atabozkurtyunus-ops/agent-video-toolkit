import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import '@fontsource/fira-sans/700.css';
import t10 from '../public/audio/10-timing.json';

// Film look (24.12.2026): the scene fills the frame, no cards, no bars. Only a soft caption; a second voice speaks.
const FPS = 30, F = 'Fira Sans, system-ui, sans-serif';
type Shot = { s: number; clip: string; w?: number; x?: number; y?: number; from?: number; split?: string; push?: number };
const SHOTS: Shot[] = [
  { s: 0, clip: 'nk_a_briefkasten', w: 1240, x: 0.6, y: 0.42 },
  { s: 2, clip: 'nk_a_briefkasten', w: 1960, x: 0.5, y: 0.76, from: 1.2 },
  { s: 3, clip: 'ueber', w: 1240, x: 0.4, y: 0.4, push: 0.0012 },
  { s: 4, clip: 'klick', w: 1240, x: 0.62, y: 0.45 },
  { s: 5, clip: 'droht', split: 'vermieter' },
  { s: 6, clip: 'frage', w: 1240, x: 0.4, y: 0.4 },
  { s: 7, clip: 'ordner', w: 1240, x: 0.6, y: 0.45 },
  { s: 8, clip: 'ueber', w: 1960, x: 0.5, y: 0.3, from: 2, push: 0.002 },
  { s: 9, clip: 'froh', w: 1240, x: 0.45, y: 0.42 },
  { s: 10, clip: 'kaffee', w: 1240, x: 0.6, y: 0.4 },
];
export const FILM_LEN = Math.ceil(t10[t10.length - 1].end * FPS) + 40;
const Full: React.FC<{ q: Shot }> = ({ q }) => {
  const f = useCurrentFrame(); const w = q.w ?? 1240, h = w * 16 / 9; const src = staticFile(`lena/${q.clip}.mp4`); const st = Math.round((q.from ?? 0) * FPS);
  const m = 'linear-gradient(90deg, transparent 0%, #000 16%, #000 84%, transparent 100%)';
  return (
    <AbsoluteFill style={{ background: '#17120e', overflow: 'hidden' }}>
      <OffthreadVideo muted startFrom={st} src={src} style={{ position: 'absolute', width: 2300, height: 2300 * 16 / 9, left: -190, top: (1080 - 2300 * 16 / 9) * 0.3, filter: 'blur(60px) brightness(.8)' }} />
      <AbsoluteFill style={{ transform: `scale(${1 + f * (q.push ?? 0.0006)})`, transformOrigin: '50% 40%' }}>
        <div style={{ position: 'absolute', left: (1920 - w) * (q.x ?? 0.5), top: 0, width: w, height: 1080, overflow: 'hidden', WebkitMaskImage: w < 1900 ? m : undefined, maskImage: w < 1900 ? m : undefined }}>
          <OffthreadVideo muted startFrom={st} src={src} style={{ position: 'absolute', width: w, height: h, top: (1080 - h) * (q.y ?? 0.4) }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Split: React.FC<{ q: Shot }> = ({ q }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [0, 9], [0, 1], { extrapolateRight: 'clamp' });
  const half = (clip: string, left: number, dx: number) => <div style={{ position: 'absolute', left, top: 0, width: 955, height: 1080, overflow: 'hidden', transform: `translateX(${dx * (1 - p)}px)` }}><OffthreadVideo muted src={staticFile(`lena/${clip}.mp4`)} style={{ position: 'absolute', width: 955, height: 1698, top: -618 * 0.38, transform: `scale(${1.02 + f * 0.0006})` }} /></div>;
  return <AbsoluteFill style={{ background: '#000' }}>{half(q.clip, 0, 0)}{half(q.split!, 965, 0)}</AbsoluteFill>;
};
export const Film: React.FC = () => {
  const f = useCurrentFrame(); const at = (s: number) => Math.round(t10[s].start * FPS);
  const s = t10.findIndex((x) => f >= x.start * FPS && f < (x.end + 0.2) * FPS);
  const voice = s === 5 ? '#ffd9a0' : '#ffffff';
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Audio src={staticFile('audio/10.mp3')} />
      <Audio src={staticFile('music/bed.mp3')} volume={(q) => interpolate(q, [0, 20, FILM_LEN - 30, FILM_LEN], [0, 0.045, 0.045, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
      {SHOTS.map((q, i) => { const a = at(q.s), b = i + 1 < SHOTS.length ? at(SHOTS[i + 1].s) : FILM_LEN; return <Sequence key={i} from={a} durationInFrames={b - a}>{q.split ? <Split q={q} /> : <Full q={q} />}</Sequence>; })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 62%, rgba(0,0,0,.62) 100%)' }} />
      {s >= 0 && <div style={{ position: 'absolute', left: 120, right: 120, bottom: 74, textAlign: 'center', font: `700 66px/1.2 ${F}`, color: voice, textShadow: '0 3px 14px rgba(0,0,0,.85)' }}>{t10[s].text}</div>}
    </AbsoluteFill>
  );
};
