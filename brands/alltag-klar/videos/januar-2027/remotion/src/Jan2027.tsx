import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import { Beat, CHAPTERS, CHECKED, Chapter } from './episode';
import { ArtView } from './art';

// Sound effects, same set as the Shorts (brands/alltag-klar/videos/sfx) plus alert and pop for "Achtung!".
type SfxName = 'click' | 'whoosh_fast' | 'pen' | 'alert' | 'pop' | 'dink_tick' | 'dink_chime';
type Cue = { frame: number; src: SfxName; vol: number };
const Sfx: React.FC<{ cues: Cue[] }> = ({ cues }) => (
  <>{cues.filter((c) => c.frame >= 0).map((c, i) => (
    <Sequence key={i} from={c.frame} durationInFrames={45} layout="none"><Audio src={staticFile(`sfx/${c.src}.wav`)} volume={c.vol} /></Sequence>
  ))}</>
);
const sfxFor = (c: Chapter, at: (s: number) => number): Cue[] => {
  const out: Cue[] = [];
  c.beats.forEach((b, i) => {
    const t = at(b.s);
    // no click on every beat change: viewers heard it as a glitch between sentences
    if (b.k === 'card' && b.kind === 'achtung') { out.push({ frame: t, src: 'alert', vol: 0.6 }); out.push({ frame: t + 4, src: 'pop', vol: 0.5 }); }
    if (b.k === 'card' && b.kind === 'frist') { out.push({ frame: t + 2, src: 'dink_chime', vol: 0.45 }); out.push({ frame: t + 12, src: 'pen', vol: 0.35 }); }
    if (b.k === 'close') { [1, 2, 3, 4, 5].forEach((k) => out.push({ frame: at(k), src: 'dink_tick', vol: 0.4 })); out.push({ frame: at(7), src: 'dink_chime', vol: 0.45 }); }
    if (b.k === 'hook') out.push({ frame: t + 2, src: 'pop', vol: 0.35 });
    if (b.k === 'change') { out.push({ frame: t + 10, src: 'pen', vol: 0.4 }); out.push({ frame: t + 34, src: 'pop', vol: 0.4 }); out.push({ frame: t + 37, src: 'pen', vol: 0.35 }); }
    if (b.k === 'figure') out.push({ frame: t + 17, src: 'pen', vol: 0.4 });
    if (b.k === 'rows') b.rows.forEach((r, j) => { const rt = at(r.s) + b.rows.slice(0, j).filter((q) => q.s === r.s).length * 10; if (rt > t) out.push({ frame: rt, src: 'dink_tick', vol: 0.18 }); if (r.strong) out.push({ frame: rt + 6, src: 'pen', vol: 0.3 }); });
  });
  return out;
};
const Narrow = React.createContext(false);
const useN = () => React.useContext(Narrow);
import t0 from '../public/audio/00-timing.json';
import t1 from '../public/audio/01-timing.json';
import t2 from '../public/audio/02-timing.json';
import t3 from '../public/audio/03-timing.json';
import t4 from '../public/audio/04-timing.json';
import t5 from '../public/audio/05-timing.json';
import t6 from '../public/audio/06-timing.json';
import t7 from '../public/audio/07-timing.json';
import { SRC_JSON } from './sources';

type Line = { x: number; y: number; w: number; h: number };
type Src = { card: { w: number; h: number }; lines: Line[] };
const SRC: Record<string, Src> = SRC_JSON;
type T = { text: string; start: number; end: number }[];
const TIMING: T[] = [t0, t1, t2, t3, t4, t5, t6, t7];

export const FPS = 30;
const TAIL = 12;          // hold after a chapter's last sentence
// The chapter card sits over the chapter's first sentence ("Erstens: das Deutschlandticket."), so the title is spoken.
const cardFrames = (n: number) => Math.max(60, Math.round(TIMING[n][0].end * FPS) + 8);
const C = { navy: '#0e2750', mid: '#334a73', light: '#8a9bbd', bone: '#f4efe6', yellow: '#f2c94c', red: '#e5484d', green: '#66d2bf', white: '#ffffff', rule: '#d9d2c4' };
const F = 'Fira Sans, system-ui, sans-serif';
// five sizes: display 200, figure 120, title 68, label 34, note 28
const X = 120;            // one left edge for every title

const END_HOLD = 165;      // the end screen stays at least 20 s (YouTube end screen elements go on the right)
const audioFrames = (n: number) => Math.ceil(TIMING[n][TIMING[n].length - 1].end * FPS) + (n === 7 ? END_HOLD : TAIL);
export const LAYOUT = (() => {
  let f = 0; const out: { n: number; card?: number; cardLen: number; from: number; len: number }[] = [];
  CHAPTERS.forEach((c) => {
    const card = c.n >= 1 && c.n <= 6 ? f : undefined;
    out.push({ n: c.n, card, cardLen: cardFrames(c.n), from: f, len: audioFrames(c.n) }); f += audioFrames(c.n);
  });
  return { chapters: out, total: f };
})();

const ease = (f: number, d = 200) => spring({ frame: f, fps: FPS, config: { damping: d } });

// ---------- top bar: the six chips, the running summary ----------
const TopBar: React.FC<{ active: number; dark: boolean; doneUpTo: number; hi?: number[] }> = ({ active, dark, doneUpTo, hi = [] }) => {
  const ink = dark ? C.white : C.navy;
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 40, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: F }}>
      <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: 5, color: ink, display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: C.yellow, display: 'inline-block' }} />ALLTAG KLAR
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        {CHAPTERS.filter((c) => c.chip).map((c) => {
          const on = c.n === active || hi.includes(c.n);
          const done = c.n <= doneUpTo && !on;
          return (
            <div key={c.n} style={{
              display: 'flex', gap: 10, alignItems: 'baseline', padding: '10px 18px', borderRadius: 999, fontSize: 28,
              border: `3px solid ${on ? C.yellow : done ? ink : dark ? C.mid : C.rule}`,
              background: on ? C.yellow : 'transparent', color: on ? C.navy : done ? ink : dark ? C.light : '#9a927f',
            }}>
              <b style={{ fontWeight: 900 }}>{c.date}</b><span style={{ fontWeight: 700 }}>{c.chip}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Subtitles show numbers as digits: "2 Komma 3" -> "2,3", "57 Euro 50" -> "57,50 Euro".
const show = (t: string) => t.replace(/(\d+) Komma null (\d)/g, '$1,0$2').replace(/(\d+) Komma (\d+)/g, '$1,$2').replace(/(\d+) Euro (\d\d)\b/g, '$1,$2 Euro');
const num = (n: number) => (n <= 5 ? `${n}/5` : 'Ausblick');
const lines = (s: string) => s.split('\n').map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l}</React.Fragment>);

// ---------- beats ----------
const Statement: React.FC<{ b: Extract<Beat, { k: 'statement' }>; f: number; dark: boolean }> = ({ b, f, dark }) => {
  const e = ease(f); const n = useN();
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 330, opacity: e, transform: `translateY(${(1 - e) * 24}px)` }}>
      <div style={{ fontWeight: 900, fontSize: n ? 84 : 104, lineHeight: 1.04, letterSpacing: '-0.03em', color: b.tone === 'red' ? C.red : dark ? C.white : C.navy }}>{lines(b.text)}</div>
      {b.sub && <div style={{ marginTop: 36, fontSize: 40, fontWeight: 700, color: dark ? C.light : C.mid }}>{b.sub}</div>}
    </div>
  );
};

// A hand-drawn pen ring around a date or a total, drawn from frame `from` over `len` frames.
const PenRing: React.FC<{ f: number; from: number; len?: number; color?: string; big?: boolean; children: React.ReactNode }> = ({ f, from, len = 16, color = C.red, big, children }) => {
  const p = interpolate(f, [from, from + len], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      {p > 0 && <span style={{ position: 'absolute', left: big ? '-6%' : '-5%', top: big ? '-6%' : '-38%', width: big ? '112%' : '110%', height: big ? '112%' : '176%', border: `6px solid ${color}`, borderRadius: '50%', transform: 'rotate(-1deg)', boxSizing: 'border-box', pointerEvents: 'none',
        WebkitMaskImage: `conic-gradient(from -60deg, #000 ${p * 360}deg, transparent ${p * 360}deg)`, maskImage: `conic-gradient(from -60deg, #000 ${p * 360}deg, transparent ${p * 360}deg)` }} />}
    </span>
  );
};

const Change: React.FC<{ b: Extract<Beat, { k: 'change' }>; f: number }> = ({ b, f }) => {
  const n = useN(); const e = ease(f), e2 = ease(f - 18, 14), e3 = spring({ frame: f - 34, fps: FPS, config: { damping: 12, stiffness: 170 } });
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 260 }}>
      <div style={{ fontSize: 68, fontWeight: 700, color: C.mid, opacity: e, position: 'relative', display: 'inline-block' }}>
        {b.old}
        <div style={{ position: 'absolute', left: -6, top: '52%', height: 7, background: C.red, width: `${interpolate(f, [10, 22], [0, 106], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}%` }} />
      </div>
      <div style={{ fontSize: n ? 170 : 220, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, color: C.navy, opacity: e2, transform: `translateY(${(1 - e2) * 30}px)`, fontVariantNumeric: 'tabular-nums' }}><PenRing f={f} from={36} big>{b.now}</PenRing></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 24 }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.mid, opacity: e2 }}>{b.unit}</div>
        <div style={{ transform: `scale(${e3})`, background: b.tone === 'red' ? C.red : C.green, color: b.tone === 'red' ? C.white : C.navy, fontWeight: 900, fontSize: 44, padding: '10px 30px', borderRadius: 999, whiteSpace: 'nowrap', flex: 'none' }}>{b.pill}</div>
      </div>
    </div>
  );
};

const Figure: React.FC<{ b: Extract<Beat, { k: 'figure' }>; f: number }> = ({ b, f }) => {
  const e = ease(f, 16); const n = useN();
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 300 }}>
      <div style={{ fontSize: n ? 170 : 220, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, color: C.navy, transform: `scale(${0.9 + 0.1 * e})`, transformOrigin: 'left center', opacity: e, fontVariantNumeric: 'tabular-nums' }}><PenRing f={f} from={16} big>{b.value}</PenRing></div>
      <div style={{ marginTop: 26, fontSize: 52, fontWeight: 900, color: C.navy, opacity: ease(f - 8) }}>{b.unit}</div>
      {b.note && <div style={{ marginTop: 14, fontSize: 40, fontWeight: 700, color: C.mid, opacity: ease(f - 16) }}>{b.note}</div>}
    </div>
  );
};

const Rows: React.FC<{ b: Extract<Beat, { k: 'rows' }>; f: number; at: (s: number) => number; start: number; dark: boolean }> = ({ b, f, at, start, dark }) => {
  const ink = dark ? C.white : C.navy; const n = useN();
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 250 }}>
      {b.head && <div style={{ fontSize: 40, fontWeight: 700, color: dark ? C.light : C.mid, marginBottom: 26, opacity: ease(f) }}>{b.head}</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {b.rows.map((r, i) => {
          const rf = f - (at(r.s) - start) - (b.rows.slice(0, i).filter((q) => q.s === r.s).length * 10);
          const e = rf >= 0 ? ease(rf) : 0;
          return (
            <div key={i} style={{ opacity: e, transform: `translateX(${(1 - e) * 40}px)`, fontSize: r.strong ? (n ? 56 : 68) : (n ? 44 : 56), fontWeight: r.strong ? 900 : 700, color: ink, display: 'flex', gap: 22, alignItems: 'center' }}>
              <span style={{ width: 16, height: 16, borderRadius: 8, background: r.strong ? C.yellow : dark ? C.mid : C.rule, flex: 'none' }} />
              <span style={r.strong ? { background: C.yellow, color: C.navy, padding: '0 14px', marginLeft: -14, display: 'inline-block', transformOrigin: 'left center', transform: `scale(${1 + 0.12 * Math.max(0, Math.sin(Math.min(Math.max(rf, 0), 24) / 24 * Math.PI))})` } : {}}>{r.strong ? <PenRing f={rf} from={8}>{r.text}</PenRing> : r.text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const KIND = {
  achtung: { label: 'Achtung!', bar: C.red, labelInk: C.white },
  vergiss: { label: 'Vergiss nicht', bar: C.yellow, labelInk: C.navy },
  frist: { label: 'Letzter Tag', bar: C.red, labelInk: C.white },
  tipp: { label: '* Tipp', bar: C.green, labelInk: C.navy },
  hinweis: { label: 'Gut zu wissen', bar: C.navy, labelInk: C.white },
};
const Card: React.FC<{ b: Extract<Beat, { k: 'card' }>; f: number }> = ({ b, f }) => {
  const k = KIND[b.kind]; const e = ease(f, 18); const n = useN();
  const frist = b.kind === 'frist';
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 250, opacity: e, transform: `translateY(${(1 - e) * 30}px)` }}>
      <div style={{ display: 'inline-block', background: k.bar, color: k.labelInk, fontWeight: 900, fontSize: b.kind === 'achtung' ? 44 : 30, padding: b.kind === 'achtung' ? '8px 28px' : '6px 20px', borderRadius: 999 }}>{k.label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 50, marginTop: 30 }}>
        {b.kind === 'achtung' && (() => {
          const pop = spring({ frame: f - 2, fps: FPS, config: { damping: 7, stiffness: 220 } });
          const wig = f < 26 ? Math.sin(f * 1.1) * 12 * (1 - f / 26) : 0;
          return (
            <div style={{ flex: 'none', width: 150, height: 150, borderRadius: 75, background: C.red, color: C.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 120, lineHeight: 1, transform: `scale(${pop}) rotate(${wig}deg)` }}>!</div>
          );
        })()}
        {frist && !n && (
          <svg width="170" height="170" viewBox="0 0 170 170" style={{ flex: 'none' }}>
            <rect x="8" y="22" width="154" height="140" rx="20" fill={C.white} stroke={C.navy} strokeWidth="8" />
            <rect x="8" y="22" width="154" height="44" rx="20" fill={C.red} />
            <rect x="8" y="46" width="154" height="20" fill={C.red} />
            <line x1="50" y1="8" x2="50" y2="36" stroke={C.navy} strokeWidth="10" strokeLinecap="round" />
            <line x1="120" y1="8" x2="120" y2="36" stroke={C.navy} strokeWidth="10" strokeLinecap="round" />
            <path d={`M50 112 l22 22 l46 -50`} stroke={C.navy} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray="120" strokeDashoffset={interpolate(f, [12, 30], [120, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
          </svg>
        )}
        <div style={{ fontWeight: 900, fontSize: frist ? (n ? 104 : 120) : (n ? 68 : 84), lineHeight: 1.05, letterSpacing: '-0.03em', color: frist ? C.red : C.navy }}>{frist ? <PenRing f={f} from={14} color={C.navy}>{lines(b.text)}</PenRing> : lines(b.text)}</div>
      </div>
      {b.sub && <div style={{ marginTop: 36, fontSize: n ? 36 : 40, fontWeight: 700, color: C.mid, maxWidth: 1500 }}>{b.sub}</div>}
    </div>
  );
};

const Dates: React.FC<{ b: Extract<Beat, { k: 'dates' }>; f: number; hiOn: boolean }> = ({ b, f, hiOn }) => (
  <div style={{ position: 'absolute', left: X, right: X, top: 330 }}>
    <div style={{ fontSize: 40, fontWeight: 700, color: C.mid, marginBottom: 30 }}>Normalerweise in vier Teilen:</div>
    <div style={{ display: 'flex', gap: 28 }}>
      {b.dates.map((d, i) => {
        const e = ease(f - i * 8, 16); const on = hiOn && b.hi?.i === i;
        return (
          <div key={i} style={{ flex: 1, opacity: e, transform: `translateY(${(1 - e) * 30}px) scale(${on ? 1.06 : 1})`, background: on ? C.red : C.white, color: on ? C.white : C.navy, border: `4px solid ${on ? C.red : C.navy}`, borderRadius: 24, padding: '40px 20px', textAlign: 'center' }}>
            <div style={{ fontSize: 34, fontWeight: 700 }}>{i + 1}. Rate</div>
            <div style={{ fontSize: 68, fontWeight: 900, marginTop: 10 }}>{d}</div>
          </div>
        );
      })}
    </div>
  </div>
);

// A source on screen: the page's own text, the cited lines marked in yellow, the source and the day it was read.
const Source: React.FC<{ b: Extract<Beat, { k: 'source' }>; f: number }> = ({ b, f }) => {
  const s = SRC[b.id];
  const maxW = 1100, maxH = 600;
  // window onto the card around the marked lines
  const ys = s.lines.map((l) => l.y), ye = s.lines.map((l) => l.y + l.h);
  const markTop = Math.min(...ys), markBot = Math.max(...ye);
  const scale = Math.min(maxW / s.card.w, 2.2);
  const winH = Math.min(s.card.h * scale, maxH);
  const center = ((markTop + markBot) / 2) * scale;
  const offset = Math.max(0, Math.min(s.card.h * scale - winH, center - winH / 2));
  const e = ease(f, 20);
  const perLine = 12, from = 14;
  return (
    <div style={{ position: 'absolute', left: X, top: 210, width: maxW, opacity: e, transform: `translateY(${(1 - e) * 30}px)` }}>
      <div style={{ background: '#1f3b6b', color: C.white, borderRadius: '18px 18px 0 0', padding: '12px 22px', fontSize: 28, fontWeight: 700, display: 'flex', gap: 14, alignItems: 'center' }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: C.red }} /><span style={{ width: 12, height: 12, borderRadius: 6, background: C.yellow }} /><span style={{ width: 12, height: 12, borderRadius: 6, background: C.green }} />
        <span style={{ marginLeft: 12, opacity: 0.85 }}>{b.url}</span>
      </div>
      <div style={{ position: 'relative', height: winH, overflow: 'hidden', background: C.white, borderRadius: '0 0 18px 18px', border: '3px solid #1f3b6b', borderTop: 'none' }}>
        <div style={{ position: 'absolute', left: 0, top: -offset, width: s.card.w * scale, height: s.card.h * scale }}>
          {s.lines.map((l, i) => {
            const w = interpolate(f, [from + i * perLine, from + (i + 1) * perLine], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return <div key={i} style={{ position: 'absolute', left: (l.x - 3) * scale, top: (l.y - 1) * scale, width: (l.w + 6) * scale * w, height: (l.h + 2) * scale, background: C.yellow, opacity: 0.55, borderRadius: 4 }} />;
          })}
          <Img src={staticFile(`src/${b.id}/source.png`)} style={{ position: 'absolute', left: 0, top: 0, width: s.card.w * scale, height: s.card.h * scale, mixBlendMode: 'multiply' }} />
        </div>
      </div>
      <div style={{ marginTop: 20, fontSize: 30, fontWeight: 700, color: C.navy }}>{b.name}</div>
      <div style={{ fontSize: 28, color: C.mid }}>Quelle, {CHECKED}</div>
    </div>
  );
};

const Title0: React.FC<{ f: number }> = ({ f }) => {
  const e = ease(f, 15);
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 300, transform: `translateY(${(1 - e) * 24}px)`, opacity: e }}>
      <div style={{ fontWeight: 900, fontSize: 140, lineHeight: 1.0, letterSpacing: '-0.04em', color: C.white }}>
        Neu seit 1. Januar<br /><span style={{ background: C.yellow, color: C.navy, padding: '0 18px', marginLeft: -18 }}>Strom billiger, Pflege teurer</span>
      </div>
      <div style={{ marginTop: 40, fontSize: 34, fontWeight: 700, color: C.light }}>Allgemeine Infos, keine Beratung im Einzelfall.</div>
    </div>
  );
};

// Small pictures beside the summary rows of the close.
type MiniA = 'bolt' | 'care' | 'kid' | 'phone' | 'cig';
const Mini: React.FC<{ a: MiniA }> = ({ a }) => (
  <svg width="110" height="90" viewBox="0 0 120 90">
    {a === 'bolt' && <path d="M70 4 L34 50 H58 L48 86 L88 36 H64 Z" fill={C.yellow} stroke={C.white} strokeWidth="4" strokeLinejoin="round" />}
    {a === 'care' && <path d="M60 80 C20 56 10 34 26 22 C40 12 54 20 60 32 C66 20 80 12 94 22 C110 34 100 56 60 80 Z" fill={C.red} stroke={C.white} strokeWidth="4" />}
    {a === 'kid' && <g><path d="M20 30 h60 a30 30 0 0 1 -30 30 h-30 z" fill={C.green} stroke={C.white} strokeWidth="4" /><path d="M80 30 v-20 h16" stroke={C.white} strokeWidth="5" fill="none" strokeLinecap="round" /><circle cx="32" cy="74" r="10" fill={C.white} /><circle cx="70" cy="74" r="10" fill={C.white} /></g>}
    {a === 'phone' && <g><rect x="38" y="4" width="46" height="82" rx="10" fill={C.white} /><rect x="44" y="22" width="34" height="22" rx="4" fill={C.light} /><rect x="44" y="50" width="34" height="8" rx="4" fill={C.yellow} /></g>}
    {a === 'cig' && <g><rect x="10" y="40" width="80" height="16" rx="4" fill={C.white} /><rect x="10" y="40" width="22" height="16" rx="4" fill="#d9a35a" /><rect x="90" y="40" width="14" height="16" rx="3" fill={C.red} /><path d="M100 34 q8 -10 0 -22" stroke={C.light} strokeWidth="4" fill="none" /></g>}
  </svg>
);

// The close sits in the left 1050 px from its first frame: the right side stays free for YouTube's end screen.
const Close: React.FC<{ f: number; at: (s: number) => number }> = ({ f, at }) => {
  const rows: { s: number; t: string; i: MiniA; up: boolean }[] = [
    { s: 1, t: 'Strom: weniger Steuer', i: 'bolt', up: false },
    { s: 2, t: 'Pflege: für viele teurer', i: 'care', up: true },
    { s: 3, t: 'Kindergeld ohne Antrag', i: 'kid', up: false },
    { s: 4, t: 'Ausweis aufs Handy', i: 'phone', up: false },
    { s: 5, t: 'Zigaretten: teurer', i: 'cig', up: true },
  ];
  const ask = f >= at(7);
  const q = ask ? spring({ frame: f - at(7), fps: FPS, config: { damping: 14 } }) : 0;
  const arrow = f >= at(8) ? spring({ frame: f - at(8), fps: FPS, config: { damping: 12 } }) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: X, top: 170, width: 980, opacity: ask ? Math.max(0, 1 - (f - at(7)) / 10) : 1 }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.light, marginBottom: 22 }}>Neu seit 1. Januar 2027</div>
        {rows.map((r, i) => {
          const e = f >= at(r.s) ? ease(f - at(r.s)) : 0;
          return (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '130px 1fr 80px', alignItems: 'center', padding: '12px 0', borderTop: `3px solid ${C.mid}`, opacity: 0.25 + 0.75 * e }}>
              <div style={{ transform: `scale(${0.7 + 0.3 * e}) rotate(${(1 - e) * -12}deg)` }}><Mini a={r.i} /></div>
              <div style={{ fontSize: 56, fontWeight: 900, color: C.white }}>{r.t}</div>
              <div style={{ fontSize: 60, fontWeight: 900, color: r.up ? C.red : C.green, transform: `scale(${e})` }}>{r.up ? '↑' : '✓'}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 22, fontSize: 34, fontWeight: 700, color: C.light, opacity: f >= at(6) ? 1 : 0 }}>Alle Quellen stehen in der Beschreibung.</div>
      </div>
      {ask && (
        <div style={{ position: 'absolute', left: X, top: 360, width: 980, transform: `scale(${q})`, transformOrigin: 'left center' }}>
          <div style={{ display: 'inline-block', background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 80, lineHeight: 1.05, padding: '28px 44px', borderRadius: 28 }}>Welche Änderung<br />merkst du zuerst?</div>
          <div style={{ marginTop: 30, fontSize: 50, fontWeight: 900, color: C.white, opacity: f >= at(8) ? 1 : 0.0 }}>Schreib es in die Kommentare.</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 1140, top: 470, opacity: arrow, transform: `translateX(${(1 - arrow) * -40 + Math.sin(f / 8) * 6}px)` }}>
        <svg width="120" height="60"><path d="M6 30 H100 M78 8 L104 30 L78 52" stroke={C.yellow} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </>
  );
};


// Zoom on what matters: a date, a number, a rule. A quick push in, then it settles a little closer.
const keyZoom = (b: Beat, bf: number) => {
  const key = b.k === 'change' || b.k === 'figure' || (b.k === 'card' && (b.kind === 'frist' || b.kind === 'achtung'));
  if (!key) return 1;
  const at = b.k === 'change' ? 18 : 4; // change: when the new number lands
  const p = spring({ frame: bf - at, fps: FPS, config: { damping: 12, stiffness: 120 } });
  const s = spring({ frame: bf - at - 22, fps: FPS, config: { damping: 20 } });
  return 1 + 0.14 * p - 0.08 * s;
};

// First frame: one big picture and 2-4 big words, moving from frame 0, no brand bar.
const Hook: React.FC<{ b: Extract<Beat, { k: 'hook' }>; f: number; light?: boolean }> = ({ b, f, light }) => {
  const e = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 160 } });
  // On the light chapter ground yellow and white words would vanish: they sit in a pill there instead.
  const pill = light && b.tone !== 'red' ? (b.tone === 'yellow' ? { background: C.yellow, color: C.navy } : { background: C.navy, color: C.white }) : null;
  const ink = b.tone === 'red' ? C.red : b.tone === 'yellow' ? C.yellow : C.white;
  return (
    <div style={{ position: 'absolute', left: X, right: 800, top: 300, transform: `translateX(${(1 - e) * -60}px) scale(${0.9 + 0.1 * e})`, transformOrigin: 'left center', opacity: Math.min(1, 0.4 + e) }}>
      <div style={{ display: 'inline-block', fontWeight: 900, fontSize: 112, lineHeight: 1.0, letterSpacing: '-0.035em', color: ink, whiteSpace: 'nowrap', ...(pill ? { ...pill, padding: '28px 44px', borderRadius: 28 } : {}) }}>{lines(b.words)}</div>
    </div>
  );
};


// ---------- a chapter ----------
const ChapterBody: React.FC<{ c: Chapter }> = ({ c }) => {
  const f = useCurrentFrame();
  const tm = TIMING[c.n];
  const at = (s: number) => Math.round(tm[s].start * FPS);
  const dark = c.n === 0 || c.n === 7;
  const idx = (() => { let a = 0; c.beats.forEach((b, i) => { if (f >= at(b.s)) a = i; }); return a; })();
  const b = c.beats[idx]; const bf = f - at(b.s);
  const sent = tm.findIndex((x, i) => f >= x.start * FPS && (i === tm.length - 1 || f < tm[i + 1].start * FPS));
  const closeHi = c.n === 7 ? [[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]].filter(([s]) => f >= at(s)).map(([, n]) => n) : [];
  return (
    <AbsoluteFill style={{ background: dark ? C.navy : C.bone, fontFamily: F }}>
      <Audio src={staticFile(`audio/0${c.n}.mp3`)} />
      <Sfx cues={sfxFor(c, at)} />
      {b.k === 'card' && b.kind === 'achtung' && bf < 24 && (
        <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 ${18 * (1 - bf / 24)}px ${C.red}`, zIndex: 5 }} />
      )}
      {b.k !== 'hook' && b.k !== 'end' && <TopBar active={c.n >= 1 && c.n <= 6 ? c.n : -1} dark={dark} doneUpTo={c.n === 7 ? 6 : c.n - 1} hi={closeHi} />}
      {c.n >= 1 && c.n <= 6 && (
        <div style={{ position: 'absolute', left: X, top: 140, fontSize: 34, fontWeight: 700, color: C.mid }}>
          <b style={{ color: C.navy, fontWeight: 900 }}>{num(c.n)}</b>&nbsp;&nbsp;{c.title.replace('\n', ' ')}
        </div>
      )}
      <Narrow.Provider value={!!b.art}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, right: b.art ? 780 : 0, transform: `scale(${(1 + Math.min(bf, 450) * 0.00008) * keyZoom(b, bf)})`, transformOrigin: '120px 420px' }}>
      {b.k === 'title' && <Title0 f={bf} />}
      {b.k === 'hook' && <Hook b={b} f={bf + (idx === 0 && c.n === 0 ? 10 : 0)} light={c.n !== 0} />}
      
      {b.k === 'statement' && <Statement b={b} f={bf} dark={dark} />}
      {b.k === 'change' && <Change b={b} f={bf} />}
      {b.k === 'figure' && <Figure b={b} f={bf} />}
      {b.k === 'rows' && <Rows b={b} f={bf} at={at} start={at(b.s)} dark={dark} />}
      {b.k === 'card' && <Card b={b} f={bf} />}
      {b.k === 'source' && <Source b={b} f={bf} />}
      {b.k === 'dates' && <Dates b={b} f={bf} hiOn={!!b.hi && f >= at(b.hi.s)} />}
      {b.k === 'close' && <Close f={f} at={at} />}
      </div>
      </Narrow.Provider>
      {b.art && <ArtView key={`${c.n}-${idx}`} art={b.art} f={bf + (idx === 0 && c.n === 0 ? 10 : 0)} />}
      {b.src && (
        <div style={{ position: 'absolute', right: X, bottom: 178, fontSize: 34, fontWeight: 700, color: dark ? C.light : C.mid, background: dark ? C.navy : C.bone, padding: '4px 0 4px 12px', borderRadius: 12, zIndex: 3, display: 'flex', gap: 10, alignItems: 'center', opacity: ease(bf - 20) }}>
          <span style={{ width: 14, height: 14, borderRadius: 7, background: C.yellow }} />Quelle: {b.src} · {CHECKED}
        </div>
      )}
      {sent >= 0 && b.k !== 'hook' && b.k !== 'end' && (
        <div style={{ position: 'absolute', left: X, right: X, bottom: 40, fontSize: 46, fontWeight: 700, lineHeight: 1.2, color: dark ? C.white : C.navy }}>{show(tm[sent].text)}</div>
      )}
    </AbsoluteFill>
  );
};

const ChapterCard: React.FC<{ c: Chapter }> = ({ c }) => {
  const f = useCurrentFrame(); const e = ease(f, 16);
  return (
    <AbsoluteFill style={{ background: C.yellow, fontFamily: F, color: C.navy }}>
      <TopBar active={c.n} dark={false} doneUpTo={c.n - 1} />
      <div style={{ position: 'absolute', left: X, top: 330, transform: `translateY(${(1 - e) * 30}px)`, opacity: e }}>
        <div style={{ fontSize: 68, fontWeight: 900 }}>{num(c.n)}</div>
        <div style={{ fontSize: 200, fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.04em' }}>{lines(c.title)}</div>
        <div style={{ marginTop: 36, fontSize: 40, fontWeight: 700 }}>{c.frist}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Jan2027: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy }}>
    {LAYOUT.chapters.map((l) => {
      const c = CHAPTERS.find((x) => x.n === l.n)!;
      return (
        <React.Fragment key={l.n}>
          <Sequence from={l.from} durationInFrames={l.len} name={`Kapitel ${l.n}`}><ChapterBody c={c} /></Sequence>
          {l.card !== undefined && <Sequence from={l.card} durationInFrames={l.cardLen} name={`Karte ${l.n}`}><ChapterCard c={c} /><Audio src={staticFile('sfx/whoosh_fast.wav')} volume={0.5} /></Sequence>}
          {l.n === 7 && <Sequence from={l.from} durationInFrames={30} layout="none"><Audio src={staticFile('sfx/whoosh_fast.wav')} volume={0.35} /></Sequence>}
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);
