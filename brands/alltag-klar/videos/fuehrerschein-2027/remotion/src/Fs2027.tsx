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
  // Only sounds that never sit on a sentence boundary: small ticks, pens and pops there were heard as clicks.
  const out: Cue[] = [];
  c.beats.forEach((b) => {
    const t = at(b.s);
    if (b.k === 'card' && b.kind === 'achtung') out.push({ frame: t + 8, src: 'alert', vol: 0.35 });
    if (b.k === 'card' && b.kind === 'frist') out.push({ frame: t + 8, src: 'dink_chime', vol: 0.3 });
  });
  return out;
};
const Narrow = React.createContext(false);
const useN = () => React.useContext(Narrow);
import w0 from '../public/audio/00-words.json';
import w1 from '../public/audio/01-words.json';
import w2 from '../public/audio/02-words.json';
import w3 from '../public/audio/03-words.json';
import w4 from '../public/audio/04-words.json';
import w5 from '../public/audio/05-words.json';
import w6 from '../public/audio/06-words.json';
import t0 from '../public/audio/00-timing.json';
import t1 from '../public/audio/01-timing.json';
import t2 from '../public/audio/02-timing.json';
import t3 from '../public/audio/03-timing.json';
import t4 from '../public/audio/04-timing.json';
import t5 from '../public/audio/05-timing.json';
import t6 from '../public/audio/06-timing.json';
import { SRC_JSON } from './sources';

type Line = { x: number; y: number; w: number; h: number };
type Src = { card: { w: number; h: number }; lines: Line[] };
const SRC: Record<string, Src> = SRC_JSON;
type T = { text: string; start: number; end: number }[];
const TIMING: T[] = [t0, t1, t2, t3, t4, t5, t6];
const LAST = 6;

export const FPS = 30;
// Ground by story: normal, danger, solution.
const BG = { normal: '#0e2750', danger: '#5c1a2b', solution: '#0d4a4c' };
// When each word is spoken (whisper), so pictures and zooms land on the word.
type W = { w: string; t: number }[];
const WORDS: W[] = [w0, w1, w2, w3, w4, w5, w6];
const norm = (x: string) => x.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
const wordFrame = (n: number, s: number, word: string) => {
  const x = TIMING[n][s]; const hit = WORDS[n].find((q) => q.t >= x.start - 0.08 && q.t <= x.end && norm(q.w).startsWith(norm(word)));
  return Math.round((hit ? hit.t : x.start + 0.4) * FPS);
};
const TAIL = 12;          // hold after a chapter's last sentence
// The chapter card sits over the chapter's first sentence ("Erstens: das Deutschlandticket."), so the title is spoken.
const cardFrames = (n: number) => Math.max(60, Math.round(TIMING[n][0].end * FPS) + 8);
const C = { navy: '#0e2750', mid: '#334a73', light: '#b9c5dc', bone: '#f4efe6', yellow: '#f2c94c', red: '#e5484d', green: '#66d2bf', white: '#ffffff', rule: '#d9d2c4' };
const F = 'Fira Sans, system-ui, sans-serif';
// five sizes: display 200, figure 120, title 68, label 34, note 28
const X = 120;            // one left edge for every title

const END_HOLD = 165;      // the end screen stays at least 20 s (YouTube end screen elements go on the right)
const audioFrames = (n: number) => Math.ceil(TIMING[n][TIMING[n].length - 1].end * FPS) + (n === LAST ? END_HOLD : TAIL);
export const LAYOUT = (() => {
  let f = 0; const out: { n: number; card?: number; cardLen: number; from: number; len: number }[] = [];
  CHAPTERS.forEach((c) => {
    const card = c.n >= 1 && c.n < LAST ? f : undefined;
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
const num = (n: number) => (n <= 4 ? `${n}/4` : 'Tipp');
const lines = (s: string) => s.split('\n').map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l}</React.Fragment>);

// ---------- beats ----------
// The spoken key word turns yellow and jumps on its frame; on the danger ground the second line is yellow anyway.
const KeyText: React.FC<{ t: string; k?: string; f: number; kf: number; second?: boolean }> = ({ t, k, f, kf, second }) => (
  <>{t.split('\n').map((l, i) => {
    const p = k ? l.indexOf(k) : -1; const on = f >= kf;
    const j = on ? Math.sin(Math.min(f - kf, 14) / 14 * Math.PI) * 0.1 : 0;
    return <div key={i} style={{ color: second && i > 0 ? C.yellow : undefined }}>{p < 0 ? l : <>{l.slice(0, p)}<span style={{ display: 'inline-block', color: on ? C.yellow : undefined, transform: `scale(${1 + j})`, transformOrigin: 'left bottom', whiteSpace: 'pre' }}>{k}</span>{l.slice(p + k!.length)}</>}</div>;
  })}</>
);
const Statement: React.FC<{ b: Extract<Beat, { k: 'statement' }>; f: number; dark: boolean; kf: number }> = ({ b, f, dark, kf }) => {
  const e = ease(f); const n = useN();
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 330, opacity: e, transform: `translateY(${(1 - e) * 24}px)` }}>
      <div style={{ fontWeight: 900, fontSize: n ? 84 : 104, lineHeight: 1.04, letterSpacing: '-0.03em', color: C.white }}><KeyText t={b.text} k={b.key} f={f} kf={kf} second={b.bg === 'danger'} /></div>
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
      <div style={{ fontSize: n ? 170 : 220, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, color: C.white, transform: `scale(${0.9 + 0.1 * e})`, transformOrigin: 'left center', opacity: e, fontVariantNumeric: 'tabular-nums' }}><PenRing f={f} from={16} big>{b.value}</PenRing></div>
      <div style={{ marginTop: 26, fontSize: 52, fontWeight: 900, color: C.white, opacity: ease(f - 8) }}>{b.unit}</div>
      {b.note && <div style={{ marginTop: 14, fontSize: 40, fontWeight: 700, color: C.light, opacity: ease(f - 16) }}>{b.note}</div>}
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
        <div style={{ fontWeight: 900, fontSize: frist ? (n ? 104 : 120) : (n ? 68 : 84), lineHeight: 1.05, letterSpacing: '-0.03em', color: frist ? C.yellow : C.white }}>{frist ? <PenRing f={f} from={14} color={C.red}>{lines(b.text)}</PenRing> : <KeyText t={b.text} f={f} kf={9999} second={b.bg === 'danger'} />}</div>
      </div>
      {b.sub && <div style={{ marginTop: 36, fontSize: n ? 36 : 40, fontWeight: 700, color: C.light, maxWidth: 1500 }}>{b.sub}</div>}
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
      <div style={{ marginTop: 20, fontSize: 30, fontWeight: 700, color: C.white }}>{b.name}</div>
      <div style={{ fontSize: 28, color: C.light }}>Quelle, {CHECKED}</div>
    </div>
  );
};

const Title0: React.FC<{ f: number }> = ({ f }) => {
  const e = ease(f, 15);
  return (
    <div style={{ position: 'absolute', left: X, right: X, top: 300, transform: `translateY(${(1 - e) * 24}px)`, opacity: e }}>
      <div style={{ fontWeight: 900, fontSize: 140, lineHeight: 1.0, letterSpacing: '-0.04em', color: C.white }}>
        Führerschein umtauschen<br /><span style={{ background: C.yellow, color: C.navy, padding: '0 18px', marginLeft: -18 }}>Frist 19. Januar 2027</span>
      </div>
      <div style={{ marginTop: 40, fontSize: 34, fontWeight: 700, color: C.light }}>Allgemeine Infos, keine Beratung im Einzelfall.</div>
    </div>
  );
};

// Small pictures beside the summary rows of the close.
type MiniA = 'cal' | 'docs' | 'euro';
const Mini: React.FC<{ a: MiniA }> = ({ a }) => (
  <svg width="110" height="90" viewBox="0 0 120 90">
    {a === 'cal' && <g><rect x="20" y="14" width="80" height="70" rx="10" fill={C.white} /><rect x="20" y="14" width="80" height="22" rx="10" fill={C.red} /><rect x="20" y="28" width="80" height="8" fill={C.red} /><text x="60" y="74" textAnchor="middle" fill={C.navy} style={{ font: `900 30px ${F}` }}>19</text></g>}
    {a === 'docs' && <g><rect x="12" y="20" width="58" height="40" rx="6" fill={C.white} /><rect x="18" y="26" width="16" height="20" rx="3" fill={C.yellow} /><rect x="66" y="10" width="34" height="44" rx="4" fill={C.light} /><rect x="40" y="50" width="70" height="34" rx="6" fill={C.green} /></g>}
    {a === 'euro' && <g><circle cx="60" cy="46" r="36" fill={C.yellow} /><text x="60" y="60" textAnchor="middle" fill={C.navy} style={{ font: `900 40px ${F}` }}>€</text></g>}
  </svg>
);

// The close sits in the left 1050 px from its first frame: the right side stays free for YouTube's end screen.
const Close: React.FC<{ f: number; at: (s: number) => number }> = ({ f, at }) => {
  const rows: { s: number; t: string; i: MiniA }[] = [
    { s: 1, t: 'Führerschein von 2002 bis 2004: bis 19. Januar 2027', i: 'cal' },
    { s: 2, t: 'Ausweis, Foto, alter Führerschein', i: 'docs' },
    { s: 3, t: '26,50 €', i: 'euro' },
  ];
  const ask = f >= at(7);
  const next = f >= at(5) && !ask; const ne = next ? spring({ frame: f - at(5), fps: FPS, config: { damping: 14 } }) : 0;
  const sub = f >= at(6) && !ask ? spring({ frame: f - at(6), fps: FPS, config: { damping: 11 } }) : 0;
  const q = ask ? spring({ frame: f - at(7), fps: FPS, config: { damping: 14 } }) : 0;
  const arrow = f >= at(8) ? spring({ frame: f - at(8), fps: FPS, config: { damping: 12 } }) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: X, top: 190, width: 980, opacity: f >= at(5) ? Math.max(0, 1 - (f - at(5)) / 8) : 1 }}>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.light, marginBottom: 22 }}>Noch einmal kurz</div>
        {rows.map((r, i) => {
          const e = f >= at(r.s) ? ease(f - at(r.s)) : 0;
          return (
            <div key={i} style={{ display: 'grid', gridTemplateColumns: '130px 1fr', alignItems: 'center', padding: '16px 0', borderTop: `3px solid ${C.mid}`, opacity: 0.25 + 0.75 * e }}>
              <div style={{ transform: `scale(${0.7 + 0.3 * e}) rotate(${(1 - e) * -12}deg)` }}><Mini a={r.i} /></div>
              <div style={{ fontSize: 54, fontWeight: 900, color: C.white, lineHeight: 1.1 }}>{r.t}</div>
            </div>
          );
        })}
        <div style={{ marginTop: 22, fontSize: 34, fontWeight: 700, color: C.light, opacity: f >= at(4) ? 1 : 0 }}>Alle Quellen stehen in der Beschreibung.</div>
      </div>
      {next && (
        <div style={{ position: 'absolute', left: X, top: 230, width: 980, transform: `translateY(${(1 - ne) * 40}px)`, opacity: ne }}>
          <div style={{ display: 'flex', gap: 40, marginBottom: 34 }}>
            <svg width="210" height="210" viewBox="0 0 210 210"><rect width="210" height="210" rx="40" fill={C.bone} />
              <rect x="44" y="28" width="104" height="150" rx="10" fill={C.white} stroke={C.navy} strokeWidth="8" />
              {[56, 82, 108, 134].map((y, i) => <rect key={y} x="60" y={y} width={[70, 52, 66, 44][i]} height="10" rx="5" fill={i === 2 ? C.red : C.light} />)}
              <g transform={`translate(${134 + Math.sin(f / 9) * 14} ${112 + Math.cos(f / 9) * 8})`}><path d="M22 22 L50 50" stroke={C.navy} strokeWidth="16" strokeLinecap="round" /><circle r="30" fill="rgba(242,201,76,0.45)" stroke={C.navy} strokeWidth="9" /></g></svg>
            <svg width="210" height="210" viewBox="0 0 210 210"><rect width="210" height="210" rx="40" fill={C.bone} />
              <path d="M105 32 L180 96 H160 V174 H50 V96 H30 Z" fill={C.green} stroke={C.navy} strokeWidth="8" strokeLinejoin="round" />
              <rect x="88" y="126" width="34" height="48" fill={C.navy} /><rect x="64" y="100" width="24" height="22" fill={C.yellow} stroke={C.navy} strokeWidth="5" opacity={0.7 + 0.3 * Math.sin(f / 6)} /><rect x="122" y="100" width="24" height="22" fill={C.yellow} stroke={C.navy} strokeWidth="5" /></svg>
          </div>
          <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.04, letterSpacing: '-0.03em', color: C.white }}>Bald:<br /><span style={{ color: C.yellow }}>Nebenkosten prüfen</span></div>
          {sub > 0 && <div style={{ marginTop: 34, display: 'inline-block', transform: `scale(${sub})`, transformOrigin: 'left center', background: C.yellow, color: C.navy, fontSize: 52, fontWeight: 900, padding: '16px 40px', borderRadius: 999 }}>Abonnieren</div>}
        </div>
      )}
      {ask && (
        <div style={{ position: 'absolute', left: X, top: 360, width: 980, transform: `scale(${q})`, transformOrigin: 'left center' }}>
          <div style={{ display: 'inline-block', background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 80, lineHeight: 1.05, padding: '28px 44px', borderRadius: 28 }}>Von welchem Jahr<br />ist dein Führerschein?</div>
          <div style={{ marginTop: 30, fontSize: 50, fontWeight: 900, color: C.white, opacity: f >= at(8) ? 1 : 0 }}>Schreib es in die Kommentare.</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 1140, top: 470, opacity: arrow, transform: `translateX(${(1 - arrow) * -40 + Math.sin(f / 8) * 6}px)` }}>
        <svg width="120" height="60"><path d="M6 30 H100 M78 8 L104 30 L78 52" stroke={C.yellow} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </>
  );
};

// Zoom on what matters: a date, a number, a rule. A quick push in, then it settles a little closer.
const keyZoom = (b: Beat, bf: number, kf: number) => {
  const key = b.k === 'change' || b.k === 'figure' || (b.k === 'card' && (b.kind === 'frist' || b.kind === 'achtung'));
  if (!key && !b.key) return 1;
  const at = b.key ? kf : b.k === 'change' ? 18 : 4; // change: when the new number lands
  const p = spring({ frame: bf - at, fps: FPS, config: { damping: 12, stiffness: 120 } });
  const s = spring({ frame: bf - at - 22, fps: FPS, config: { damping: 20 } });
  return 1 + 0.14 * p - 0.08 * s;
};

// First frame: one big picture and 2-4 big words, moving from frame 0, no brand bar.
const Hook: React.FC<{ b: Extract<Beat, { k: 'hook' }>; f: number; kf: number }> = ({ b, f, kf }) => {
  const e = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 160 } });
  const ink = b.bg === 'danger' ? C.white : b.tone === 'yellow' ? C.yellow : C.white;
  return (
    <div style={{ position: 'absolute', left: X, right: 800, top: 300, transform: `translateX(${(1 - e) * -60}px) scale(${0.9 + 0.1 * e})`, transformOrigin: 'left center', opacity: Math.min(1, 0.4 + e) }}>
      <div style={{ display: 'inline-block', fontWeight: 900, fontSize: 112, lineHeight: 1.0, letterSpacing: '-0.035em', color: ink, whiteSpace: 'nowrap' }}><KeyText t={b.words} k={b.key} f={f} kf={kf} second={b.bg === 'danger' || b.tone === 'white'} /></div>
    </div>
  );
};


// ---------- a chapter ----------
const ChapterBody: React.FC<{ c: Chapter }> = ({ c }) => {
  const f = useCurrentFrame();
  const tm = TIMING[c.n];
  const at = (s: number) => Math.round(tm[s].start * FPS);
  const dark = true;
  const beatAt = (q: Beat) => (q.on ? wordFrame(c.n, q.s, q.on) : at(q.s));
  const idx = (() => { let a = 0; c.beats.forEach((b, i) => { if (f >= beatAt(b)) a = i; }); return a; })();
  const b = c.beats[idx]; const bf = f - beatAt(b);
  const kf = b.key ? wordFrame(c.n, b.s, (b.say ?? b.key).split(' ')[0]) - beatAt(b) : 0;
  const bg = BG[b.bg ?? c.bg ?? 'normal'];
  const sent = tm.findIndex((x, i) => f >= x.start * FPS && (i === tm.length - 1 || f < tm[i + 1].start * FPS));
  const closeHi = c.n === LAST ? [[1, 1], [2, 3], [3, 4]].filter(([s]) => f >= at(s)).map(([, n]) => n) : [];
  return (
    <AbsoluteFill style={{ background: bg, fontFamily: F }}>
      <Audio src={staticFile(`audio/0${c.n}.mp3`)} />
      <Sfx cues={sfxFor(c, at)} />
      {b.k === 'card' && b.kind === 'achtung' && bf < 24 && (
        <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 ${18 * (1 - bf / 24)}px ${C.red}`, zIndex: 5 }} />
      )}
      {b.k !== 'hook' && b.k !== 'end' && <TopBar active={c.n >= 1 && c.n < LAST ? c.n : -1} dark={dark} doneUpTo={c.n === LAST ? LAST - 1 : c.n - 1} hi={closeHi} />}
      {c.n >= 1 && c.n < LAST && (
        <div style={{ position: 'absolute', left: X, top: 140, fontSize: 34, fontWeight: 700, color: C.light }}>
          <b style={{ color: C.white, fontWeight: 900 }}>{num(c.n)}</b>&nbsp;&nbsp;{c.title.replace('\n', ' ')}
        </div>
      )}
      <Narrow.Provider value={!!b.art}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, right: b.art ? 780 : 0, transform: `scale(${(1 + Math.min(bf, 450) * 0.00008) * keyZoom(b, bf, kf)})`, transformOrigin: '120px 420px' }}>
      {b.k === 'title' && <Title0 f={bf} />}
      {b.k === 'hook' && <Hook b={b} f={bf + (idx === 0 && c.n === 0 ? 10 : 0)} kf={kf} />}
      
      {b.k === 'statement' && <Statement b={b} f={bf} dark={dark} kf={kf} />}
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
        <div style={{ position: 'absolute', right: X, bottom: 178, fontSize: 34, fontWeight: 700, color: dark ? C.light : C.mid, background: bg, padding: '4px 0 4px 12px', borderRadius: 12, zIndex: 3, display: 'flex', gap: 10, alignItems: 'center', opacity: ease(bf - 20) }}>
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
      <div style={{ position: 'absolute', left: X, top: 330, transform: `translateY(${(1 - e) * 30}px) scale(${1 + f * 0.0012})`, transformOrigin: 'left center', opacity: e }}>
        <div style={{ fontSize: 68, fontWeight: 900 }}>{num(c.n)}</div>
        <div style={{ fontSize: c.cardArt ? 124 : 200, fontWeight: 900, lineHeight: 0.98, letterSpacing: '-0.04em' }}>{lines(c.title)}</div>
        <div style={{ marginTop: 36, fontSize: 40, fontWeight: 700 }}>{c.frist}</div>
      </div>
      {c.cardArt && <ArtView art={c.cardArt} f={f + 6} />}
    </AbsoluteFill>
  );
};

export const Fs2027: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy }}>
    {LAYOUT.chapters.map((l) => {
      const c = CHAPTERS.find((x) => x.n === l.n)!;
      return (
        <React.Fragment key={l.n}>
          <Sequence from={l.from} durationInFrames={l.len} name={`Kapitel ${l.n}`}><ChapterBody c={c} /></Sequence>
          {l.card !== undefined && <Sequence from={l.card} durationInFrames={l.cardLen} name={`Karte ${l.n}`}><ChapterCard c={c} /><Audio src={staticFile('sfx/whoosh_fast.wav')} volume={0.5} /></Sequence>}
          {l.n === LAST && <Sequence from={l.from} durationInFrames={30} layout="none"><Audio src={staticFile('sfx/whoosh_fast.wav')} volume={0.35} /></Sequence>}
        </React.Fragment>
      );
    })}
  </AbsoluteFill>
);
