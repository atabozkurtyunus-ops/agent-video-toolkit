import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, getStaticFiles, spring, staticFile, useCurrentFrame } from 'remotion';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import { Beat, CHAPTERS, Chapter } from './episode';
import { CLIPS, CLOSE, SKIP, TOP } from './clips';
import { TESTS } from './tests';
import { FPS, LAYOUT, testLen, TIMING, WORDS, wordFrame } from './timing';

// Photo look (Lena, 24.12.2026): a portrait clip on the right, ONE card and the subtitle on the left.
// The card never repeats the subtitle: when it says the sentence, the subtitle stays away.
const F = 'Fira Sans, system-ui, sans-serif';
const C = { navy: '#0e2750', ink: '#0e2750', red: '#c4202b', green: '#1c8a5b', blue: '#2f6fdb', grey: '#5d6779', white: '#ffffff', yellow: '#f2c94c', light: '#b9c5dc' };
const BG = { normal: '#0e2750', danger: '#4a1420', solution: '#0c3f41' };
const KEY = { normal: C.blue, danger: C.red, solution: C.green };
const COL = 800, X = 90, W = 1920 - COL - X - 70;
const CLIP_LEN = 5 * FPS - 2;
const LAST = 7;
type Look = 1 | 2 | 3;
const LookCtx = React.createContext<Look>(1);
const useLook = () => React.useContext(LookCtx);
const LEFT = { 1: X, 2: X, 3: 850 }; // left edge of the text
const have = new Set(getStaticFiles().map((s) => s.name));

const Clip: React.FC<{ src: string; len: number; w?: number; h?: number; bare?: boolean }> = ({ src, len, w = COL, h = 1080, bare }) => {
  const f = useCurrentFrame(); const file = `lena/${src}.mp4`;
  const vw = Math.max(w, h * 0.5926); const skip = Math.round((SKIP[src] ?? 0) * FPS); const rate = Math.min(1, (CLIP_LEN - skip) / len); // a clip shorter than its sentence plays slower, never freezes
  return (
    <div style={{ position: 'absolute', width: w, height: h, overflow: 'hidden', background: bare ? undefined : '#2a2420' }}>
      {have.has(file)
        ? <OffthreadVideo muted startFrom={skip} src={staticFile(file)} playbackRate={rate} style={{ width: vw, height: vw * 16 / 9, position: 'absolute', left: (w - vw) / 2, top: (h - vw * 16 / 9) * (TOP[src] ?? 0.62) * (bare ? 0.6 : 1), transform: `scale(${1.02 + f * 0.0005})`, transformOrigin: '50% 60%' }} />
        : <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#c9b9a8', font: `700 40px ${F}` }}>{src}</div>}
    </div>
  );
};

const words = (t: string) => t.toLowerCase().replace(/[^a-zäöüß0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 4);
const cardText = (b: Beat) => (b.k === 'card' ? `${LABEL[b.kind][0]} ` : '') + ('text' in b ? `${b.text} ${('sub' in b && b.sub) || ''}` : 'words' in b ? b.words : 'value' in b ? `${b.value} ${b.unit}` : '').replace(/\n/g, ' ');
// The card says it already when most of the sentence's words stand on it.
const said = (b: Beat, sentence: string) => { if (b.k === 'figure' || (b.k === 'card' && b.kind === 'frist')) return true; /* a number stands once */ const num = sentence.match(/\d{2,}/g) ?? []; if (num.some((x) => cardText(b).includes(x))) return true; const s = words(sentence), c = new Set(words(cardText(b))); return s.length > 0 && s.filter((w) => c.has(w)).length / s.length >= 0.5; };

const Keyed: React.FC<{ t: string; k?: string; on: boolean; color: string; pop: number }> = ({ t, k, on, color, pop }) => { const mark = useLook() === 3; return (
  <>{t.split('\n').map((l, i) => { const p = k ? l.indexOf(k) : -1; return <div key={i}>{p < 0 ? l : <>{l.slice(0, p)}<span style={{ display: 'inline-block', whiteSpace: 'pre', color: on ? color : undefined, background: mark && on ? `linear-gradient(transparent 62%, ${C.yellow} 62%, ${C.yellow} 92%, transparent 92%)` : undefined, transform: `scale(${1 + 0.06 * pop})`, transformOrigin: 'left bottom' }}>{k}</span>{l.slice(p + k!.length)}</>}</div>; })}</>
); };
const Panel: React.FC<{ f: number; children: React.ReactNode; fill?: string; top?: number }> = ({ f, children, fill = C.white, top = 230 }) => {
  const p = spring({ frame: f, fps: FPS, config: { damping: 18, stiffness: 170 } }); const look = useLook(); const flat = look === 3 && fill === C.white;
  return <div style={{ position: 'absolute', left: LEFT[look] - (flat ? 0 : 0), top, maxWidth: W, background: flat ? 'transparent' : fill, color: C.ink, borderRadius: 26, padding: flat ? '10px 0' : '44px 52px', transform: `translateX(${(1 - p) * -260}px)`, opacity: Math.min(1, p * 1.6), boxSizing: 'border-box' }}>{children}</div>;
};
const LABEL = { achtung: ['Achtung', C.red], frist: ['Letzter Tag', C.red], tipp: ['Tipp', C.green], vergiss: ['Vergiss nicht', C.blue], hinweis: ['Gut zu wissen', C.blue] } as const;
const fit = (t: string, max: number) => { const n = Math.max(...t.split('\n').map((l) => l.length)); return Math.min(max, Math.floor((W - 110) / (n * 0.535))); };

const BeatCard: React.FC<{ b: Beat; f: number; kf: number; tone: keyof typeof BG; big?: boolean }> = ({ b, f, kf, tone, big }) => {
  const color = KEY[tone]; const on = f >= kf; const pop = on ? Math.sin(Math.min(f - kf, 14) / 14 * Math.PI) : 0;
  const txt = (t: string, max = 104) => <div style={{ font: `900 ${fit(t, max)}px/1.06 ${F}`, letterSpacing: '-0.025em' }}><Keyed t={t} k={b.key} on={on} color={color} pop={pop} /></div>;
  const lab = (t: string, c: string) => <div style={{ font: `700 44px/1 ${F}`, color: c, marginBottom: 22 }}>{t}</div>;
  return (
    <Panel f={f} top={big ? 250 : 230}>
      {b.k === 'hook' && txt(b.words, 132)}
      {b.k === 'statement' && <>{txt(b.text)}{b.sub && <div style={{ marginTop: 22, font: `700 38px/1.25 ${F}`, color: C.grey }}>{b.sub}</div>}</>}
      {b.k === 'figure' && <><div style={{ font: `900 176px/1 ${F}`, letterSpacing: '-0.04em', color, whiteSpace: 'nowrap' }}>{b.value}</div><div style={{ marginTop: 18, font: `700 46px/1.2 ${F}`, whiteSpace: 'pre-line' }}>{b.unit}</div></>}
      {b.k === 'card' && <>{lab(LABEL[b.kind][0], LABEL[b.kind][1])}{txt(b.text, b.kind === 'frist' ? 150 : 104)}</>}
    </Panel>
  );
};

// Subtitle in short lines, the spoken word yellow.
const Sub: React.FC<{ n: number; s: number; f: number; w?: number }> = ({ n, s, f, w = W }) => {
  const t = TIMING[n][s]; const toks = t.text.split(' ');
  const heard = WORDS[n].filter((q) => q.t >= t.start - 0.08 && q.t <= t.end);
  const now = heard.filter((q) => q.t * FPS <= f).length; // word count drives the highlight, scaled when whisper splits differently
  const hi = heard.length ? Math.min(toks.length - 1, Math.floor((now - 1) * toks.length / heard.length)) : -1;
  const lines: number[][] = [[]]; let len = 0; const max = w > 900 ? 34 : 20;
  toks.forEach((q, i) => { if (len + q.length > max && lines[lines.length - 1].length) { lines.push([]); len = 0; } lines[lines.length - 1].push(i); len += q.length + 1; });
  const pages: number[][][] = []; if (lines.length <= 3) pages.push(lines); else for (let i = 0; i < lines.length; i += 2) pages.push(lines.slice(i, i + 2)); // no page with a single word
  const look = useLook();
  const page = pages.find((p) => p.flat().includes(Math.max(0, hi))) ?? pages[0];
  return (
    <div style={{ position: 'absolute', left: LEFT[look], bottom: 70, background: look === 3 ? C.navy : 'rgba(6,12,24,.82)', borderRadius: 18, padding: '20px 30px', font: `700 ${w > 900 ? 52 : 44}px/1.25 ${F}`, color: C.white, maxWidth: w }}>
      {page.map((l, i) => <div key={i}>{l.map((j) => <span key={j} style={{ color: j === hi ? C.yellow : undefined }}>{toks[j]}{' '}</span>)}</div>)}
    </div>
  );
};

const Head: React.FC<{ c: Chapter }> = ({ c }) => { const look = useLook(); const lt = look === 3; const C2 = lt ? { light: C.grey, white: C.navy, off: '#ddd3bf', done: C.navy } : { light: C.light, white: C.white, off: 'rgba(255,255,255,.2)', done: C.light }; return (
  <div style={{ position: 'absolute', left: LEFT[look], top: 70, width: W, fontFamily: F, color: C2.white }}>
    <div style={{ display: 'flex', gap: 12 }}>{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} style={{ height: 12, flex: 1, borderRadius: 6, background: c.n === LAST || (c.n < 8 && i < c.n) ? C2.done : i === c.n ? C.yellow : C2.off }} />)}</div>
    <div style={{ marginTop: 22, font: `700 38px/1 ${F}`, color: C2.light }}>{c.n >= 1 && c.n < LAST ? <><b style={{ fontWeight: 900, color: C2.white }}>{c.n <= 5 ? `Schritt ${c.n}` : 'Bonus'}</b>&nbsp;&nbsp;{c.title.replace('\n', ' ')}</> : 'Alltag Klar'}</div>
  </div>
); };

const Close: React.FC<{ f: number; at: (s: number) => number }> = ({ f, at }) => {
  // The right side stays free for YouTube's end screen, so Lena moves to the left edge.
  const L = 560, tx = L + 50, tw = 1130 - tx;
  const rows = ['Datum', 'Zahlen', 'Verbotene Posten', 'Heizkosten', 'Widerspruch'];
  const s = TIMING[LAST].findIndex((x, i) => f >= x.start * FPS && (i === TIMING[LAST].length - 1 || f < TIMING[LAST][i + 1].start * FPS));
  const segs = CLOSE.map(([q, src], i) => ({ src, a: at(q), b: i + 1 < CLOSE.length ? at(CLOSE[i + 1][0]) : LAYOUT.chapters[LAST].len }));
  const box = (from: number, children: React.ReactNode) => <div style={{ position: 'absolute', left: tx, top: 210, width: tw }}><div style={{ position: 'relative', left: -X, top: -230 }}><Panel f={f - from}>{children}</Panel></div></div>;
  return (
    <>
      {segs.map((q, i) => <Sequence key={i} from={q.a} durationInFrames={q.b - q.a} layout="none"><Clip src={q.src} len={q.b - q.a} w={L} /></Sequence>)}
      {s < 6 && box(0, <div style={{ width: tw - 104 }}><div style={{ font: `700 40px/1 ${F}`, color: C.grey, marginBottom: 20 }}>Noch einmal kurz</div>{rows.map((t, i) => { const on = f >= at(i) + (i ? 0 : 36); return <div key={t} style={{ display: 'flex', gap: 18, alignItems: 'center', padding: '13px 0', font: `900 46px/1.1 ${F}`, color: on ? C.ink : '#b8bfca' }}><svg width="46" height="46"><circle cx="23" cy="23" r="21" fill={on ? C.green : '#d5dae2'} /><path d="M13 24 L21 32 L34 16" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{t}</div>; })}</div>)}
      {s >= 6 && s < 8 && box(at(6), <div style={{ width: tw - 104 }}><div style={{ font: `700 40px/1 ${F}`, color: C.grey, marginBottom: 18 }}>Nächstes Video</div><div style={{ font: `900 68px/1.05 ${F}` }}>Dein<br />Strompreis</div>{s === 7 && <div style={{ marginTop: 26, display: 'inline-block', background: C.red, color: C.white, font: `900 42px/1 ${F}`, padding: '18px 28px', borderRadius: 999 }}>Abonnieren</div>}</div>)}
      {s >= 8 && box(at(8), <div style={{ width: tw - 104, font: `900 66px/1.08 ${F}` }}>Zahlst du<br />nach?<div style={{ color: C.green, marginTop: 10 }}>Oder gibt es Geld zurück?</div>{s === 9 && <div style={{ marginTop: 24, font: `700 38px/1.2 ${F}`, color: C.grey }}>Schreib einen Kommentar.</div>}</div>)}
    </>
  );
};

const Body: React.FC<{ c: Chapter; len: number }> = ({ c, len }) => {
  const f = useCurrentFrame(); const tm = TIMING[c.n];
  const at = (s: number) => Math.round(tm[s].start * FPS);
  const start = (b: Beat) => (b.on ? wordFrame(c.n, b.s, b.on) : at(b.s));
  const idx = c.beats.reduce((a, b, i) => (f >= start(b) ? i : a), -1);
  const b = idx >= 0 ? c.beats[idx] : undefined; // before the first beat the chapter title stands
  const sent = Math.max(0, tm.findIndex((x, i) => f >= x.start * FPS && (i === tm.length - 1 || f < tm[i + 1].start * FPS)));
  if (c.n === LAST) return <AbsoluteFill style={{ background: BG.normal, fontFamily: F }}><Audio src={staticFile('audio/07.mp3')} /><Close f={f} at={at} /></AbsoluteFill>;
  const tone = (b?.bg ?? c.bg ?? 'normal') as keyof typeof BG;
  const starts = [...(c.n && c.n < 8 ? [0] : []), ...c.beats.map(start)];
  const segs: { src: string; a: number; b: number }[] = [];
  CLIPS[c.n].forEach((src, i) => { const e = i + 1 < starts.length ? starts[i + 1] : len; const l = segs[segs.length - 1]; if (l && l.src === src) l.b = e; else segs.push({ src, a: starts[i], b: e }); });
  const bf = b ? f - start(b) : f;
  const look = useLook();
  const kf = b?.key ? wordFrame(c.n, b.s, (b.say ?? b.key).split(' ')[0]) - start(b) : 0;
  return (
    <AbsoluteFill style={{ background: look === 3 ? '#f6efe1' : look === 2 ? '#14100d' : BG[tone], fontFamily: F }}>
      <Audio src={staticFile(`audio/0${c.n}.mp3`)} />
      {look === 1 && <div style={{ position: 'absolute', right: 0, top: 0, width: COL, height: 1080 }}>{segs.map((q, i) => <Sequence key={i} from={q.a} durationInFrames={Math.max(1, q.b - q.a)} layout="none"><Clip src={q.src} len={q.b - q.a} /></Sequence>)}</div>}
      {look === 2 && segs.map((q, i) => <Sequence key={i} from={q.a} durationInFrames={Math.max(1, q.b - q.a)} layout="none">
        <div style={{ position: 'absolute', left: -60, top: -60, width: 2040, height: 1200, filter: 'blur(46px) brightness(.8)' }}><Clip src={q.src} len={q.b - q.a} w={2040} h={1200} /></div>
        <div style={{ position: 'absolute', right: 0, top: 0, width: 960, height: 1080, WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 30%)', maskImage: 'linear-gradient(90deg, transparent 0%, #000 30%)' }}><Clip src={q.src} len={q.b - q.a} w={960} bare /></div>
        <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(8,10,18,.55) 0%, rgba(8,10,18,.25) 45%, rgba(8,10,18,0) 62%)' }} /></Sequence>)}
      {look === 3 && <><div style={{ position: 'absolute', left: 48, top: 48, width: 724, height: 1008, borderRadius: 44, background: KEY[tone] }} /><div style={{ position: 'absolute', left: 68, top: 36, width: 724, height: 988, borderRadius: 44, overflow: 'hidden' }}>{segs.map((q, i) => <Sequence key={i} from={q.a} durationInFrames={Math.max(1, q.b - q.a)} layout="none"><Clip src={q.src} len={q.b - q.a} w={724} h={988} /></Sequence>)}</div></>}
      <Head c={c} />
      {!b && <Panel f={f} fill={C.yellow}><div style={{ font: `700 46px/1 ${F}`, marginBottom: 18 }}>{c.n <= 5 ? `Schritt ${c.n} von 5` : 'Bonus'}</div><div style={{ font: `900 ${fit(c.title, 124)}px/1.02 ${F}`, letterSpacing: '-0.03em' }}>{c.title.split('\n').map((l, i) => <div key={i}>{l}</div>)}</div></Panel>}
      {b && <BeatCard key={idx} b={b} f={bf + (idx === 0 && c.n === 0 ? 8 : 0)} kf={kf} tone={tone} big={c.n === 0 || c.n > 7} />}
      {b?.src && <div style={{ position: 'absolute', left: LEFT[look], bottom: 24, font: `700 28px/1 ${F}`, color: look === 3 ? C.grey : C.light }}>Quelle: {b.src}, Stand 22.12.2026</div>}
      {b && !(c.n === 0 && b.s === 0) && !said(b, tm[sent].text) && <Sub n={c.n} s={sent} f={f} />}
    </AbsoluteFill>
  );
};

export const NkFoto: React.FC<{ look?: Look }> = ({ look = 1 }) => (
  <LookCtx.Provider value={look}>
  <AbsoluteFill style={{ background: C.navy }}>
    {LAYOUT.chapters.map((l) => <Sequence key={l.n} from={l.from} durationInFrames={l.len} name={`Kapitel ${l.n}`}><Body c={CHAPTERS.find((x) => x.n === l.n)!} len={l.len} />{l.n > 0 && <Sequence durationInFrames={45} layout="none"><Audio src={staticFile('sfx/whoosh_fast.wav')} volume={0.4} /></Sequence>}</Sequence>)}
  </AbsoluteFill>
  </LookCtx.Provider>
);

export const NkTest: React.FC<{ n: 8 | 9; look: Look }> = ({ n, look }) => <LookCtx.Provider value={look}><Body c={TESTS.find((x) => x.n === n)!} len={testLen(n)} /></LookCtx.Provider>;
