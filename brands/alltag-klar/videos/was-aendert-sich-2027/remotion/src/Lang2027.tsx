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
    if (b.k === 'close') { [2, 3, 4, 5, 6].forEach((k) => out.push({ frame: at(k), src: 'dink_tick', vol: 0.4 })); out.push({ frame: at(1) + 8, src: 'pop', vol: 0.4 }); }
    if (b.k === 'end') { out.push({ frame: at(8), src: 'dink_chime', vol: 0.5 }); out.push({ frame: at(12), src: 'dink_chime', vol: 0.35 }); }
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
import S_dt from '../public/src/dt/source.json';
import S_db from '../public/src/db/source.json';
import S_milo from '../public/src/milo/source.json';
import S_minijob from '../public/src/minijob/source.json';
import S_zb from '../public/src/zb/source.json';
import S_kk from '../public/src/kk/source.json';
import S_grst from '../public/src/grst/source.json';
import S_rente from '../public/src/rente/source.json';
import S_fsr from '../public/src/fsr/source.json';
import S_ao149 from '../public/src/ao149/source.json';
import S_ao108 from '../public/src/ao108/source.json';

type Line = { x: number; y: number; w: number; h: number };
type Src = { card: { w: number; h: number }; lines: Line[] };
const SRC: Record<string, Src> = { dt: S_dt, db: S_db, milo: S_milo, minijob: S_minijob, zb: S_zb, kk: S_kk, grst: S_grst, rente: S_rente, fsr: S_fsr, ao149: S_ao149, ao108: S_ao108 };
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
        Was ändert sich 2027?<br /><span style={{ background: C.yellow, color: C.navy, padding: '0 18px', marginLeft: -18 }}>Das betrifft dein Geld</span>
      </div>
      <div style={{ marginTop: 40, fontSize: 34, fontWeight: 700, color: C.light }}>Allgemeine Infos, keine Beratung im Einzelfall.</div>
    </div>
  );
};

// Small pictures beside the deadline rows of the close.
const Mini: React.FC<{ a: 'ticket' | 'card' | 'house' | 'form' }> = ({ a }) => (
  <svg width="120" height="90" viewBox="0 0 120 90">
    {a === 'ticket' && <g><rect x="8" y="18" width="104" height="56" rx="10" fill={C.yellow} stroke={C.white} strokeWidth="4" /><circle cx="8" cy="46" r="9" fill={C.navy} /><circle cx="112" cy="46" r="9" fill={C.navy} /><line x1="26" y1="36" x2="94" y2="36" stroke={C.navy} strokeWidth="5" strokeDasharray="7 6" /><rect x="30" y="50" width="44" height="10" rx="5" fill={C.navy} /></g>}
    {a === 'card' && <g><rect x="8" y="14" width="104" height="66" rx="10" fill={C.white} /><path d="M8 24 a10 10 0 0 1 10 -10 h84 a10 10 0 0 1 10 10 v12 h-104 z" fill={C.green} /><rect x="20" y="46" width="20" height="16" rx="4" fill={C.yellow} /><rect x="50" y="52" width="48" height="7" rx="3" fill={C.light} /></g>}
    {a === 'house' && <g><path d="M60 8 L108 46 H96 V84 H24 V46 H12 Z" fill={C.white} /><path d="M60 8 L108 46 H12 Z" fill={C.red} /><rect x="50" y="58" width="20" height="26" rx="3" fill={C.navy} /></g>}
    {a === 'form' && <g><rect x="24" y="4" width="72" height="84" rx="8" fill={C.white} />{[20, 32, 44, 56].map((y, i) => <rect key={i} x="34" y={y} width={i % 2 ? 40 : 52} height="6" rx="3" fill={C.light} />)}<circle cx="82" cy="72" r="14" fill={C.yellow} /><path d="M75 72 l5 5 l9 -10" stroke={C.navy} strokeWidth="4" fill="none" strokeLinecap="round" /></g>}
  </svg>
);

const Close: React.FC<{ f: number; at: (s: number) => number }> = ({ f, at }) => {
  const rows = [
    { s: 2, d: '31.12.', t: 'Deutschlandticket: Bahn-Abo reaktivieren', i: 'ticket' as const },
    { s: 3, d: '31.12.', t: 'Ansprüche aus 2023 verjähren', i: 'form' as const },
    { s: 4, d: '31.1.', t: 'Krankenkasse wechseln, wenn sie im Januar erhöht', i: 'card' as const },
    { s: 5, d: '15.2.', t: 'Grundsteuer: erste Rate', i: 'house' as const },
    { s: 6, d: '2.8.', t: 'Steuererklärung für 2026, wenn du musst', i: 'form' as const },
  ];
  const shotF = f - at(1);
  const flash = interpolate(shotF, [8, 12, 22], [0, 0.85, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const ask = f >= at(8);
  return (
    <>
      <div style={{ position: 'absolute', left: X, right: X, top: 200, opacity: ask ? 0.25 : 1 }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.light, marginBottom: 30 }}>Alle Fristen auf einen Blick</div>
        {rows.map((r, i) => {
          const e = f >= at(r.s) ? ease(f - at(r.s)) : 0;
          return (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '150px 260px 1fr', alignItems: 'center', padding: '14px 0', borderTop: `3px solid ${C.mid}`, opacity: 0.25 + 0.75 * e }}>
              <div style={{ transform: `scale(${0.7 + 0.3 * e}) rotate(${(1 - e) * -12}deg)` }}><Mini a={r.i} /></div>
              <div style={{ fontSize: 84, fontWeight: 900, color: C.yellow, fontVariantNumeric: 'tabular-nums' }}>{r.d}</div>
              <div style={{ fontSize: 52, fontWeight: 700, color: C.white }}>{r.t}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 26, fontSize: 34, fontWeight: 700, color: C.light, opacity: f >= at(7) ? 1 : 0 }}>Alle Quellen stehen in der Beschreibung.</div>
      </div>
      {shotF >= 0 && f < at(2) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width="1920" height="1080">
          {[[40, 30, 1, 1], [1880, 30, -1, 1], [40, 1050, 1, -1], [1880, 1050, -1, -1]].map(([x, y, sx, sy], i) => (
            <path key={i} d={`M${x} ${y + 90 * sy} V${y} H${x + 90 * sx}`} stroke={C.yellow} strokeWidth="10" fill="none" strokeLinecap="round" />
          ))}
        </svg>
      )}
      <div style={{ position: 'absolute', inset: 0, background: C.white, opacity: flash }} />
      {ask && (
        <div style={{ position: 'absolute', left: X, right: X, top: 430, transform: `scale(${spring({ frame: f - at(8), fps: FPS, config: { damping: 14 } })})`, transformOrigin: 'left center' }}>
          <div style={{ display: 'inline-block', background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 84, lineHeight: 1.05, padding: '28px 44px', borderRadius: 28 }}>Welche Änderung<br />betrifft dich am meisten?</div>
          <div style={{ marginTop: 30, fontSize: 52, fontWeight: 900, color: C.white, opacity: f >= at(8) ? 1 : 0 }}>Schreib die Nummer in die Kommentare.</div>
        </div>
      )}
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

// Last 20 s: room on the right and at the bottom for YouTube's end screen elements.
const End: React.FC<{ f: number; at: (s: number) => number }> = ({ f, at }) => {
  const q = f >= at(7) + 8 ? spring({ frame: f - at(7) - 8, fps: FPS, config: { damping: 14 } }) : 0;
  const arrow = f >= at(10) ? spring({ frame: f - at(10), fps: FPS, config: { damping: 12 } }) : 0;
  const a = f >= at(12) ? spring({ frame: f - at(12), fps: FPS, config: { damping: 16 } }) : 0;
  const tw = (i: number) => 0.55 + 0.45 * Math.sin(f / 9 + i * 1.7);
  return (
    <>
      <div style={{ position: 'absolute', left: X, top: 90, width: 820, opacity: interpolate(f - at(7), [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
        <div style={{ fontSize: 34, fontWeight: 700, color: C.light }}>Alle Quellen stehen in der Beschreibung.</div>
      </div>
      <div style={{ position: 'absolute', left: X, top: 170, width: 900, transform: `scale(${q})`, transformOrigin: 'left top' }}>
        <div style={{ display: 'inline-block', background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 68, lineHeight: 1.05, padding: '24px 38px', borderRadius: 28 }}>Welche Änderung<br />betrifft dich<br />am meisten?</div>
        <div style={{ marginTop: 24, fontSize: 42, fontWeight: 900, color: C.white, whiteSpace: 'nowrap', opacity: f >= at(9) ? 1 : 0 }}>Schreib die Nummer in die Kommentare.</div>
        <div style={{ marginTop: 22, display: 'flex', gap: 10, whiteSpace: 'nowrap' }}>
          {['Ticket', 'Lohn', 'Rente', 'Kasse', 'Steuer', 'Grundsteuer'].map((t, i) => {
            const pe = f >= at(9) + i * 4 ? spring({ frame: f - at(9) - i * 4, fps: FPS, config: { damping: 12 } }) : 0;
            return <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, border: `3px solid ${C.light}`, borderRadius: 40, padding: '5px 14px 5px 5px', fontSize: 26, fontWeight: 700, color: C.white, transform: `scale(${pe})` }}><span style={{ width: 38, height: 38, borderRadius: 19, background: C.yellow, color: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{i + 1}</span>{t}</div>;
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1220, top: 400, display: 'flex', alignItems: 'center', gap: 16, opacity: arrow, transform: `translateX(${(1 - arrow) * -40 + Math.sin(f / 8) * 6}px)` }}>
        <svg width="120" height="60"><path d="M6 30 H100 M78 8 L104 30 L78 52" stroke={C.yellow} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div style={{ position: 'absolute', left: X, top: 650, display: 'flex', alignItems: 'flex-end', gap: 34, opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
        <svg width="250" height="328" viewBox="0 0 90 118">
          <path d="M45 4 l3.5 7 l7.5 1 l-5.5 5 l1.5 7.5 l-7 -3.5 l-7 3.5 l1.5 -7.5 l-5.5 -5 l7.5 -1 z" fill={C.yellow} transform={`rotate(${Math.sin(f / 20) * 6} 45 15)`} />
          <path d="M45 18 L70 52 H58 L78 80 H64 L86 104 H4 L26 80 H12 L32 52 H20 Z" fill={C.green} />
          <rect x="38" y="104" width="14" height="12" rx="2" fill={C.light} />
          <path d="M28 60 Q45 68 62 58 M20 86 Q45 96 72 84" stroke={C.white} strokeWidth="2" fill="none" opacity="0.7" />
          {[[45, 34], [36, 48], [55, 46], [30, 70], [50, 74], [64, 70], [22, 96], [40, 98], [60, 96], [74, 94]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" fill={i % 3 === 0 ? C.red : C.yellow} opacity={tw(i)} />)}
        </svg>
        <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.1, color: C.white, paddingBottom: 24 }}>Schönen vierten Advent<br /><span style={{ color: C.yellow }}>und frohe Weihnachten!</span></div>
      </div>
    </>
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
  const closeHi = c.n === 7 ? [[2, 1], [4, 4], [5, 6], [6, 5]].filter(([s]) => f >= at(s)).map(([, n]) => n) : [];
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
          <b style={{ color: C.navy, fontWeight: 900 }}>{c.n}/6</b>&nbsp;&nbsp;{c.title.replace('\n', ' ')}
        </div>
      )}
      <Narrow.Provider value={!!b.art}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, right: b.art ? 780 : 0, transform: `scale(${(1 + Math.min(bf, 450) * 0.00008) * keyZoom(b, bf)})`, transformOrigin: '120px 420px' }}>
      {b.k === 'title' && <Title0 f={bf} />}
      {b.k === 'hook' && <Hook b={b} f={bf + (idx === 0 && c.n === 0 ? 10 : 0)} light={c.n !== 0} />}
      {b.k === 'end' && <End f={f} at={at} />}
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
        <div style={{ position: 'absolute', left: X, right: X, bottom: 40, fontSize: 46, fontWeight: 700, lineHeight: 1.2, color: dark ? C.white : C.navy }}>{tm[sent].text}</div>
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
        <div style={{ fontSize: 68, fontWeight: 900 }}>{c.n}/6</div>
        <div style={{ fontSize: 200, fontWeight: 900, lineHeight: 0.95, letterSpacing: '-0.04em' }}>{lines(c.title)}</div>
        <div style={{ marginTop: 36, fontSize: 40, fontWeight: 700 }}>{c.frist}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Lang2027: React.FC = () => (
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
