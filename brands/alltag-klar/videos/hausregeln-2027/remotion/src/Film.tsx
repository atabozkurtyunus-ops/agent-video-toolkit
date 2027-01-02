import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, getStaticFiles, interpolate, staticFile, useCurrentFrame } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import TM from '../public/audio/film/timing.json';
import WZ from '../public/audio/film/worte.json';
import { CROP, END, HOLD, KEY, LEAD, MISSING, ORIGIN, SFX, SHOTS, SIDE, type Shot, SKIP, SOURCES, STAND_IN, WIDTH } from './filmShots';

// Film look (chosen 24.12.2026): the scene fills the frame, no cards. One soft caption, coloured by who speaks.
const FPS = 30, F = 'Fira Sans, system-ui, sans-serif';
type Line = { w: string; text: string; start: number; end: number };
const T = TM as unknown as Record<string, Line[]>;
const VOICE: Record<string, string> = { L: '#ffffff', N: '#a9d4ff', V: '#ffcf8a', B: '#b6ecc4', S: '#b6ecc4', M: '#ffd3df', P: '#ffb3a8', T: '#ffd3df', C: '#b6ecc4' };
const PAUSE = 14, lead = (n: number) => LEAD[n] ?? 0;
// END: [last scene, line where the end screen starts, line of the subscribe call].
const [LAST, END_AT, ABO] = END;
export const FILM = (() => { let f = 0; const s = Object.keys(T).map(Number).map((n) => { const len = Math.ceil(T[n][T[n].length - 1].end * FPS) + lead(n) + (HOLD[n] ?? PAUSE); const from = f; f += len; return { n, from, len }; }); return { s, total: f }; })();
const have = new Set(getStaticFiles().map((x) => x.name));
const file = (c: string) => `lena/${have.has(`lena/${c}.mp4`) ? c : STAND_IN[c] ?? c}.mp4`;
const CLIP = 5 * FPS - 3;

// Lip-synced clips (SoulX, lena/sync) are 704x672 and start 0.12 s before their line; they always play at normal speed.
const lip = (c: string) => c.startsWith('sync/');
const Vid: React.FC<{ c: string; w: number; y: number; len: number; at?: number; style?: React.CSSProperties }> = ({ c, w, y, len, at = 0, style }) => {
  const h = w * (lip(c) ? 672 / 704 : 16 / 9), sk = Math.round((at || (SKIP[c] ?? 0)) * FPS);
  return <OffthreadVideo muted startFrom={sk} playbackRate={lip(c) ? 1 : Math.min(1, (CLIP - sk) / len)} src={staticFile(file(c))} style={{ position: 'absolute', width: w, height: h, top: (1080 - h) * y, ...style }} />;
};
// Blurred beforehand with ffmpeg (lena_bg): a live 60 px blur made the render five times slower.
const Back: React.FC<{ c: string; len: number }> = ({ c, len }) => <OffthreadVideo muted playbackRate={lip(c) ? 1 : Math.min(1, CLIP / len)} src={staticFile(file(c).replace('lena/', 'lena_bg/'))} style={{ position: 'absolute', width: 2300, height: 2300 * (lip(c) ? 672 / 704 : 16 / 9), left: -190, top: (1080 - 2300 * (lip(c) ? 672 / 704 : 16 / 9)) * 0.3 }} />;
const FADE = 'linear-gradient(90deg, transparent 0%, #000 16%, #000 84%, transparent 100%)';
const FADE2 = 'linear-gradient(90deg, transparent 0%, #000 11%, #000 89%, transparent 100%)';
const Full: React.FC<{ c: string; close?: boolean; len: number; side: number; at?: number; right?: boolean; flip?: boolean }> = ({ c, close, len, side, at, right, flip }) => {
  const f = useCurrentFrame(); const w = close ? 1480 : WIDTH[c] ?? 1140; const [n, k] = CROP[c] ?? [0.34, 0.26]; const m = close ? FADE2 : FADE;
  return (
    <AbsoluteFill style={{ background: '#17120e', overflow: 'hidden' }}>
      <Back c={c} len={len} />
      <AbsoluteFill style={{ transform: `scale(${1 + f * (close ? 0.0009 : 0.0006)})`, transformOrigin: '50% 40%' }}>
        <div style={{ position: 'absolute', left: (1920 - w) * (close ? 0.5 : side), top: 0, width: w, height: 1080, overflow: 'hidden', WebkitMaskImage: m, maskImage: m, transform: flip ? 'scaleX(-1)' : undefined }}>{right ? <Vid c={c} w={1700} y={0.5} len={len} at={at} style={{ left: -560 }} /> : <Vid c={c} w={w} y={close ? k : n} len={len} at={at} />}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// Reverse angle: the clip fills the frame and has its own background (lena/wide, made by gegenschuss.py).
// near: closer on a listener, so that cutting to the same person speaking is a real change of shot.
const FACE: Record<string, string> = { h3_16_B: '40% 26%', h3_12_LB: '61% 30%', h1_05_N: '32% 22%', h5_00_NT: '48% 34%', h5_05_NT: '48% 34%' };
const Wide: React.FC<{ c: string; len: number; at?: number; near?: boolean }> = ({ c, len, at = 0, near }) => {
  const f = useCurrentFrame(); const sk = Math.round(at * FPS);
  return <AbsoluteFill style={{ overflow: 'hidden' }}><OffthreadVideo muted startFrom={sk} playbackRate={lip(c) ? 1 : Math.min(1, (CLIP - sk) / len)} src={staticFile(`lena/wide/${c.replace('sync/', '')}.mp4`)} style={{ width: 1920, height: 1080, transform: `scale(${(near ? 1.26 : 1) + f * 0.0006})`, transformOrigin: near ? FACE[c] ?? '50% 35%' : '60% 40%' }} /></AbsoluteFill>;
};
// A still picture lives from a slow, eased camera move; 'c' starts closer on the face or the card.
const Pic: React.FC<{ c: string; k?: string; len: number }> = ({ c, k, len }) => {
  const f = useCurrentFrame();
  if (!have.has(`${c}.png`)) return <AbsoluteFill style={{ background: '#26324a', alignItems: 'center', justifyContent: 'center', textAlign: 'center', font: `700 64px/1.3 ${F}`, color: '#ffd23f' }}>Resim eksik<br />{MISSING[c] ?? c}</AbsoluteFill>;
  const p = f / Math.max(len, 1); const z = k === 'c' ? 1.32 + 0.05 * p : k === 'out' ? 1.1 - 0.06 * p : 1.02 + 0.06 * p; const o = ORIGIN[c] ?? '50% 40%';
  return <AbsoluteFill style={{ overflow: 'hidden' }}><Img src={staticFile(`${c}.png`)} style={{ width: 1920, height: 1080, transform: `scale(${z})`, transformOrigin: o }} /></AbsoluteFill>;
};
const Split: React.FC<{ a: string; b: string; len: number; at?: number }> = ({ a, b, len, at }) => {
  const f = useCurrentFrame();
  const half = (c: string, left: number) => <div style={{ position: 'absolute', left, top: 0, width: 955, height: 1080, overflow: 'hidden' }}><div style={{ position: 'absolute', inset: 0, transform: `scale(${1.02 + f * 0.0006})` }}><Vid c={c} w={lip(c) ? 1140 : 955} y={CROP[c]?.[0] ?? 0.4} len={len} at={lip(c) ? at : 0} style={lip(c) ? { left: -92 } : undefined} /></div></div>;
  return <AbsoluteFill style={{ background: '#000' }}>{half(a, 0)}{half(b, 965)}</AbsoluteFill>;
};
// The opening title: the picture falls out of focus and the channel's name stands on it.
const TitleShot: React.FC<{ c: string; len: number }> = ({ c, len }) => {
  const f = useCurrentFrame(); const p = interpolate(f, [0, 14], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: '#17120e' }}>
      <Img src={staticFile('img/kueche_leer.png')} style={{ position: 'absolute', width: 1920, height: 1080 }} /><AbsoluteFill style={{ background: 'rgba(10,18,36,.55)' }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: p, transform: `scale(${1.08 - 0.08 * p + f * 0.0005})` }}>
        <div style={{ font: `900 210px/1 ${F}`, letterSpacing: '-0.04em', color: '#fff' }}>Alltag <span style={{ color: '#f2c94c' }}>Klar</span></div>
        <div style={{ marginTop: 40, font: `700 54px/1.2 ${F}`, color: '#fff' }}>Erfundene Geschichte, echte Regeln</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// The close: Lena on the left, on the right only the blurred kitchen (no second, ghostly face), free for YouTube's end screen.
const EndShot: React.FC<{ c: string; len: number }> = ({ c, len }) => {
  const f = useCurrentFrame(); const m = 'linear-gradient(90deg, #000 58%, rgba(0,0,0,.55) 80%, transparent 100%)';
  return <AbsoluteFill style={{ background: '#17120e', overflow: 'hidden' }}><Img src={staticFile('img/kueche_leer.png')} style={{ position: 'absolute', width: 1920, height: 1080 }} /><AbsoluteFill style={{ background: 'rgba(10,18,36,.28)' }} />
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1000, height: 1080, overflow: 'hidden', WebkitMaskImage: m, maskImage: m }}><div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + f * 0.0005})` }}><Vid c={c} w={1000} y={CROP[c]?.[0] ?? 0.34} len={len} /></div></div>
    <div style={{ position: 'absolute', left: 1040, top: 64, width: 820, font: `700 58px/1.25 ${F}`, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.8)' }}>Geschichte erfunden.<br />Regeln echt.<br /><span style={{ color: '#f2c94c' }}>Quellen in der Beschreibung.</span></div></AbsoluteFill>;
};

// Words start white and take the colour of the speaker at the moment they are spoken (worte.json, made by worte.py).
const FARBE: Record<string, string> = { L: '#ffd23f', N: '#7cc8ff', V: '#ff9a5c', M: '#ff9ec4', C: '#7fe09a', P: '#ff7d6b', T: '#ff9ec4', S: '#7fe09a', B: '#7fe09a' };
const Worte: React.FC<{ n: number; s: number; text: string; w: string; k?: string; f: number }> = ({ n, s, text, w, k, f }) => {
  const starts = (WZ as unknown as Record<string, number[][]>)[n][s]; const parts = text.split(' '); const at = k ? text.indexOf(k) : -1; let p = 0;
  return <>{parts.map((x, i) => { const a = p; p += x.length + 1; const big = at >= 0 && a + x.length > at && a < at + k!.length; return <React.Fragment key={i}>{i ? ' ' : ''}<span style={{ color: f / FPS >= starts[i] - 0.04 ? FARBE[w] ?? '#ffd23f' : '#fff', ...(big ? { fontSize: '1.35em', fontWeight: 900 } : {}) }}>{x}</span></React.Fragment>; })}</>;
};

const Scene: React.FC<{ n: number; len: number }> = ({ n, len }) => {
  const f = useCurrentFrame(); const ld = lead(n); const t = T[n]; const at = (s: number) => { if (s === 0) return 0; if (s >= t.length) return ld + Math.round((t[t.length - 1].end + 0.6) * FPS); const x = t[Math.floor(s)]; return ld + Math.round((x.start + (s % 1) * (x.end - x.start)) * FPS); };
  const s = t.findIndex((x, i) => f >= Math.max(at(i), ld) && f < Math.min(ld + x.end * FPS + 9, i + 1 < t.length ? at(i + 1) : 1e9));
  const shots = SHOTS[n]; const cur = s >= 0 ? t[s] : undefined; const src = s >= 0 ? SOURCES[`${n}-${s}`] : undefined;
  const side = s >= 0 ? SIDE[`${n}-${s}`] : undefined; const key = s >= 0 ? KEY[`${n}-${s}`] : undefined;
  const titleOn = n === 0 && f >= at(shots[shots.length - 1][0]);
  const end = n === LAST; const cl = end && f >= at(END_AT);
  return (
    <AbsoluteFill style={{ background: '#000', fontFamily: F }}>
      <Sequence from={ld} layout="none"><Audio src={staticFile(`audio/film/${n}.mp3`)} /></Sequence>
      {SFX.filter((x) => x[0] === n).map(([, l, file, vol], i) => <Sequence key={`x${i}`} from={l < 0 ? 0 : at(l)} layout="none"><Audio src={staticFile(`audio/${file}`)} volume={vol} /></Sequence>)}
      {shots.map(([, c, k, st], i) => { const lp = (x: Shot) => [x[1], x[2] ?? ''].find(lip); const own = (c: string) => Number(c.split('_')[1]); const cut = (x: Shot) => { const c = lp(x); return Math.max(0, at(x[0]) - (c && own(c) === x[0] ? 4 : 0)); }; const from = cut(shots[i]), to = i + 1 < shots.length ? cut(shots[i + 1]) : len, L = to - from; const sc = lp(shots[i]); const pos = sc ? Math.max(0, from / FPS - Math.max(0, t[own(sc)].start - 0.12)) : st; return <Sequence key={i} from={from} durationInFrames={L}>{end && shots[i][0] >= END_AT ? <EndShot c={c} len={L} /> : c.startsWith('img/') ? <Pic c={c} k={k} len={L} /> : k === 'w' || k === 'z' ? <Wide c={c} len={L} at={pos} near={k === 'z'} /> : k === 'title' ? <TitleShot c={c} len={L} /> : k && k.length > 1 ? <Split a={c} b={k} len={L} at={pos} /> : <Full c={c} close={k === 'c'} right={k === 'r'} at={pos} len={L} flip={k === 'm' || k === 'k'} side={k === 'l' || k === 'k' ? 0.22 : k === 'm' || k === 'p' ? 0.78 : [0.42, 0.58, 0.5][(i + n) % 3]} />}</Sequence>; })}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 60%, rgba(0,0,0,.64) 100%)' }} />
      {src && <div style={{ position: 'absolute', left: 48, top: 40, font: `700 36px/1 ${F}`, color: '#fff', background: 'rgba(12,20,36,.62)', padding: '14px 20px', borderRadius: 10 }}>Quelle: {src}</div>}
      {end && f >= at(ABO) && f < at(ABO + 1) && <div style={{ position: 'absolute', left: 60, top: 60, background: '#c4202b', color: '#fff', font: `900 44px/1 ${F}`, padding: '18px 34px', borderRadius: 999 }}>Abonnieren</div>}
      {side && <div style={{ position: 'absolute', left: side[1], top: side[2], font: `900 112px/1.02 ${F}`, letterSpacing: '-0.03em', color: '#fff', textShadow: '0 4px 22px rgba(0,0,0,.85), 0 0 4px rgba(0,0,0,.7)' }}>{side[0].map((x, i) => <div key={i} style={{ color: side[0].length === 1 || i === 0 ? '#f2c94c' : '#fff' }}>{x}</div>)}</div>}
      {cur && !titleOn && !side && <div style={{ position: 'absolute', left: cl ? 60 : 180, width: cl ? 900 : 1560, bottom: 66, textAlign: cl ? 'left' : 'center', font: `700 ${cl ? 56 : 64}px/1.2 ${F}`, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.9), 0 0 3px rgba(0,0,0,.8)', textWrap: 'balance' }}><Worte n={n} s={s} text={cur.text} w={cur.w} k={key} f={f - ld} /></div>}
    </AbsoluteFill>
  );
};
const BED = 150 * FPS;
export const Film: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    {FILM.s.map((q) => <Sequence key={q.n} from={q.from} durationInFrames={q.len} name={`Szene ${q.n}`}><Scene n={q.n} len={q.len} /></Sequence>)}
    {Array.from({ length: Math.ceil(FILM.total / (BED - 30)) }).map((_, i) => <Sequence key={i} from={i * (BED - 30)} durationInFrames={BED} layout="none"><Audio src={staticFile('music/bed.mp3')} volume={(q) => 0.04 * interpolate(q, [0, 30, BED - 30, BED], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} /></Sequence>)}
  </AbsoluteFill>
);
