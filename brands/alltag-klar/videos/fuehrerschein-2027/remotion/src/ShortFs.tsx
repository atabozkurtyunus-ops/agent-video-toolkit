import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import { Art, ArtView } from './art';
import T from '../public/short/00-timing.json';
import W from '../public/short/00-words.json';

// The Short for "Führerschein umtauschen" (1080 x 1920), cut from the same material as the long video.
// Safe zones: words from y 230, picture to y 1190, subtitles at y 1235; nothing important below y 1500.
const FPS = 30;
const C = { navy: '#0e2750', yellow: '#f2c94c', red: '#e5484d', white: '#ffffff', bone: '#f4efe6', light: '#b9c5dc' };
const BG = { normal: '#0e2750', danger: '#5c1a2b', solution: '#0d4a4c' };
const F = 'Fira Sans, system-ui, sans-serif';
const HOLD = 24;
export const SHORT_TOTAL = Math.ceil(T[T.length - 1].end * FPS) + HOLD;

// on: start on this spoken word instead of the sentence. pop: the word on which the yellow line jumps.
type Beat = { s: number; on?: string; pop?: string; l1: string; l2?: string; bg: keyof typeof BG; art?: Art; end?: boolean; gruss?: boolean };
const BEATS: Beat[] = [
  { s: 0, pop: '19', l1: 'Nach dem', l2: '19. Januar 2027', bg: 'normal', art: { a: 'licence', mode: 'front' } },
  { s: 0, on: 'ist', pop: 'ungültig', l1: 'Führerschein', l2: 'ungültig?', bg: 'danger', art: { a: 'licence', mode: 'invalid' } },
  { s: 1, pop: 'bleibt', l1: 'Fahrerlaubnis', l2: 'bleibt!', bg: 'solution', art: { a: 'car' } },
  { s: 2, pop: 'Karte', l1: 'Nur die Karte', l2: 'tauschen', bg: 'solution', art: { a: 'licence', mode: 'swap' } },
  { s: 3, pop: 'Punkt', l1: 'Schau hier', l2: 'auf das Datum', bg: 'normal', art: { a: 'licence', mode: 'field' } },
  { s: 4, pop: '2002', l1: 'Steht dort', l2: '2002 bis 2004?', bg: 'normal', art: { a: 'calendar', day: '?', month: 'AUSGESTELLT' } },
  { s: 5, pop: 'bis', l1: 'Umtauschen bis', l2: '19. Januar', bg: 'danger', art: { a: 'licence', mode: 'swap' } },
  { s: 6, on: 'Nimm', pop: 'Ausweis', l1: 'Mitnehmen:', l2: 'Ausweis', bg: 'solution', art: { a: 'docs', n: 1 } },
  { s: 6, on: 'Foto', pop: 'Foto', l1: 'Mitnehmen:', l2: 'Foto', bg: 'solution', art: { a: 'docs', n: 2 } },
  { s: 6, on: 'alten', pop: 'Führerschein', l1: 'Mitnehmen:', l2: 'alte Karte', bg: 'solution', art: { a: 'docs', n: 3 } },
  { s: 7, pop: '26', l1: 'Das kostet', l2: '26,50 €', bg: 'solution', art: { a: 'wallet', amount: 'Amt' } },
  { s: 8, pop: 'ausführlichen', l1: 'Mehr im', l2: 'ganzen Video', bg: 'normal', end: true },
  { s: 10, pop: 'gutes', l1: 'Guten Rutsch', l2: '& ein gutes Jahr 2027!', bg: 'normal', gruss: true },
];

const norm = (x: string) => x.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
const wordAt = (s: number, w: string) => {
  const hit = W.find((q) => q.t >= T[s].start - 0.1 && q.t <= T[s].end && norm(q.w).startsWith(norm(w)));
  return Math.round((hit ? hit.t : T[s].start + 0.3) * FPS);
};
const startOf = (b: Beat) => (b.on ? wordAt(b.s, b.on) : Math.round(T[b.s].start * FPS));
const sp = (f: number, d = 13) => spring({ frame: f, fps: FPS, config: { damping: d, stiffness: 160 } });
const show = (t: string) => t.replace(/(\d+) Euro (\d\d)\b/g, '$1,$2 Euro');

const Words: React.FC<{ b: Beat; f: number; pop: number }> = ({ b, f, pop }) => {
  const e = f < 0 ? 1 : sp(f + 5);
  const p = f >= pop ? Math.sin(Math.min(f - pop, 16) / 16 * Math.PI) * 0.12 : 0;
  const size = (t: string) => Math.min(150, 940 / (t.length * 0.53));
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: 205, height: 300, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.04, transform: `scale(${0.92 + 0.08 * e})`, opacity: Math.min(1, 0.5 + e) }}>
      <div style={{ fontSize: size(b.l1), color: C.white, whiteSpace: 'nowrap' }}>{b.l1}</div>
      {b.l2 && <div style={{ fontSize: size(b.l2), color: C.yellow, whiteSpace: 'nowrap', transform: `scale(${1 + p})` }}>{b.l2}</div>}
    </div>
  );
};

// The last picture is the long video itself: its cover, a play button and an arrow to the link below.
const EndCard: React.FC<{ f: number; tap: number }> = ({ f, tap }) => {
  const e = sp(f); const a = sp(f - tap, 10); const bob = Math.sin(f / 5) * 14;
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 590, width: 940, height: 529, borderRadius: 36, overflow: 'hidden', border: `12px solid ${C.bone}`, boxSizing: 'border-box', transform: `translateY(${(1 - e) * 60}px) scale(${(0.9 + 0.1 * e) * (1 + Math.sin(f / 18) * 0.012)})` }}>
        <Img src={staticFile('cover.png')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <svg width="190" height="190" viewBox="0 0 100 100" style={{ position: 'absolute', left: 445, top: 1010, transform: `scale(${e * (1 + 0.05 * Math.sin(f / 6))})` }}>
        <circle cx="50" cy="50" r="46" fill={C.red} stroke={C.bone} strokeWidth="6" /><path d="M40 30 L72 50 L40 70 Z" fill={C.white} />
      </svg>
      <svg width="130" height="170" viewBox="0 0 130 170" style={{ position: 'absolute', left: 120, top: 1385 + bob, opacity: a }}>
        <path d="M65 12 V140 M20 100 L65 148 L110 100" stroke={C.yellow} strokeWidth="24" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};

// New Year's wish: channel logo in a white ring, snow, fireworks on the word "gutes".
const Gruss: React.FC<{ f: number; boom: number }> = ({ f, boom }) => {
  const e = sp(f, 11);
  const rnd = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const bursts = [[230, 700, C.yellow, 0], [860, 640, C.red, 6], [540, 1660, '#66d2bf', 11], [190, 1570, C.white, 17], [900, 1560, C.yellow, 22]] as const;
  return (
    <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: 'absolute', left: 0, top: 0 }}>
      {Array.from({ length: 60 }).map((_, i) => <circle key={i} cx={(rnd(i) * 1080 + Math.sin((f + i * 20) / 25) * 24)} cy={(rnd(i + 99) * 1960 + f * (2 + rnd(i + 7) * 3)) % 1960 - 20} r={3 + rnd(i + 31) * 6} fill={C.white} opacity={0.25 + rnd(i + 5) * 0.4} />)}
      {bursts.map(([x, y, col, d], k) => {
        const g = f - boom - d; if (g < 0) return null;
        const p = Math.min(1, g / 26), out = 1 - Math.pow(1 - p, 3), o = Math.max(0, 1 - Math.max(0, g - 22) / 34);
        return <g key={k} opacity={o}>{Array.from({ length: 14 }).map((_, i) => { const a = i / 14 * Math.PI * 2; const r1 = 170 * out, r0 = r1 * 0.62; return <line key={i} x1={x + Math.cos(a) * r0} y1={y + Math.sin(a) * r0 + g * 0.5} x2={x + Math.cos(a) * r1} y2={y + Math.sin(a) * r1 + g * 0.5} stroke={col} strokeWidth="11" strokeLinecap="round" />; })}</g>;
      })}
      <g transform={`translate(540 900) scale(${e * (1 + Math.sin(f / 14) * 0.015)})`}>
        <circle r="262" fill={C.white} />
        <clipPath id="logo"><circle r="238" /></clipPath>
        <image href={staticFile('avatar.png')} x="-238" y="-238" width="476" height="476" clipPath="url(#logo)" />
      </g>
    </svg>
  );
};

export const ShortFs: React.FC = () => {
  const f = useCurrentFrame();
  let i = 0; BEATS.forEach((b, k) => { if (f >= startOf(b)) i = k; });
  const b = BEATS[i]; const bf = f - startOf(b); const pop = b.pop ? wordAt(b.s, b.pop) - startOf(b) : 4;
  const sent = T.findIndex((x, k) => f >= Math.round(x.start * FPS) && (k === T.length - 1 || f < Math.round(T[k + 1].start * FPS)));
  const zoom = 1 + 0.05 * sp(bf - pop, 12) + Math.min(bf, 150) * 0.0002;
  return (
    <AbsoluteFill style={{ background: BG[b.bg], fontFamily: F }}>
      <Audio src={staticFile('short/00.mp3')} />
      <Words key={`w${i}`} b={b} f={i === 0 ? bf + 12 : bf} pop={i === 0 ? pop + 12 : pop} />
      {b.art && (
        <div style={{ position: 'absolute', left: 70, top: 376, width: 940, height: 1000, transform: `scale(${zoom * 0.98})`, transformOrigin: '470px 500px' }}>
          <ArtView key={i} art={b.art} f={i === 0 ? bf + 20 : bf} />
        </div>
      )}
      {b.gruss && <Gruss f={bf} boom={pop} />}
      {b.end && <EndCard f={bf} tap={Math.round((T[9].start - T[8].start) * FPS)} />}
      {b.s === 7 && <div style={{ position: 'absolute', left: 0, right: 0, top: 1318, textAlign: 'center', fontSize: 30, fontWeight: 700, color: C.light, opacity: interpolate(bf, [8, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>Quelle: Bundesverkehrsministerium, Stand 21.12.2026</div>}
      {sent >= 0 && <div style={{ position: 'absolute', left: b.end ? 70 : 90, right: b.end ? 70 : 90, top: 1240, textAlign: 'center', fontSize: 50, fontWeight: 700, lineHeight: 1.18, color: C.white }}>{show(T[sent].text)}</div>}
      <Sequence from={Math.round(T[8].start * FPS)} durationInFrames={40} layout="none"><Audio src={staticFile('sfx/whoosh_fast.wav')} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};

// Cover for the Shorts shelf: everything important in the middle 1080 x 1350.
export const ShortFsCover: React.FC = () => (
  <AbsoluteFill style={{ background: BG.danger, fontFamily: F, textAlign: 'center' }}>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 350, fontWeight: 900, letterSpacing: '-0.035em', lineHeight: 1.02 }}>
      <div style={{ fontSize: 142, color: C.white }}>Führerschein</div>
      <div style={{ fontSize: 176, color: C.yellow }}>ungültig?</div>
    </div>
    <div style={{ position: 'absolute', left: 70, top: 590, width: 940, height: 1000 }}><ArtView art={{ a: 'licence', mode: 'invalid' }} f={60} /></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1450 }}><span style={{ background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 78, padding: '18px 44px', borderRadius: 24 }}>Bis 19.1. tauschen</span></div>
  </AbsoluteFill>
);
