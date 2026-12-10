import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import { Sfx, Cue } from './Sfx';
import timing from './flug-timing.json';

const FPS = 30;
const C = { navy: '#0e2750', yellow: '#f2c94c', teal: '#66d2bf', red: '#e5484d', white: '#ffffff', light: '#8a9bbd' };
const F = 'Fira Sans, system-ui, sans-serif';
const t = (i: number) => Math.round(timing[i].start * FPS);
const pop = (frame: number, at: number) => spring({ frame: frame - at, fps: FPS, config: { damping: 14, stiffness: 160 } });

// scene starts (sentence index) and headline
const SCENES = [
  { a: 0, b: 1, l1: 'Flug über 3 Stunden', l2: 'zu spät?', c2: C.yellow },
  { a: 1, b: 2, l1: 'Dann kann dir', l2: 'Geld zustehen', c2: C.teal },
  { a: 2, b: 5, l1: 'Ausgleich nach', l2: 'Entfernung', c2: C.yellow },
  { a: 5, b: 6, l1: 'Aber:', l2: 'Die Hälfte', c2: C.red },
  { a: 6, b: 7, l1: 'Außergewöhnliche', l2: 'Umstände', c2: C.red },
  { a: 7, b: 8, l1: 'Nur für Flüge', l2: 'aus oder in die EU', c2: C.teal },
  { a: 8, b: 11, l1: 'Prüf deinen Flug', l2: 'bevor du aufgibst', c2: C.yellow },
];
const sceneStart = (k: number) => (k === 0 ? 0 : t(SCENES[k].a) - 6);
const sceneEnd = (k: number, total: number) => (k === SCENES.length - 1 ? total : sceneStart(k + 1));

const Headline: React.FC<{ l1: string; l2: string; c2: string }> = ({ l1, l2, c2 }) => {
  const f = useCurrentFrame();
  const e = spring({ frame: f, fps: FPS, config: { damping: 15 } });
  return (
    <div style={{ position: 'absolute', top: 180, left: 60, right: 60, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 86, lineHeight: 1.08, transform: `translateY(${(1 - e) * 18}px)` }}>
      <div style={{ color: C.white }}>{l1}</div>
      <div style={{ color: c2 }}>{l2}</div>
    </div>
  );
};

const Pill: React.FC<{ text: string; bg: string; at: number; y: number; size?: number; color?: string }> = ({ text, bg, at, y, size = 60, color = C.navy }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const e = pop(f, at);
  return (
    <div style={{ position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: bg, color, fontFamily: F, fontWeight: 900, fontSize: size, padding: '16px 44px', borderRadius: 999, transform: `scale(${e})` }}>{text}</div>
    </div>
  );
};

const Plane: React.FC = () => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 60], [-200, 60], { extrapolateRight: 'clamp', extrapolateLeft: 'clamp' });
  const y = 560 + Math.sin(f / 14) * 14;
  return (
    <svg style={{ position: 'absolute', left: 340 + x * 0.5, top: y }} width="400" height="260" viewBox="0 0 400 260">
      <path d="M40 130 L300 130 L370 60 L345 130 L370 200 L300 130" fill={C.white} />
      <path d="M160 130 L120 40 L170 40 L230 130 Z" fill={C.yellow} />
      <path d="M160 130 L120 220 L170 220 L230 130 Z" fill={C.yellow} />
      <circle cx="60" cy="130" r="0" fill={C.white} />
    </svg>
  );
};

const Tiers: React.FC = () => {
  const f = useCurrentFrame();
  const rows = [
    { d: 'bis 1.500 km', v: '250 €', at: t(2) - sceneStart(2), c: C.white },
    { d: '1.500 bis 3.500 km', v: '400 €', at: t(3) - sceneStart(2), c: C.white },
    { d: 'über 3.500 km', v: '600 €', at: t(4) - sceneStart(2), c: C.teal },
  ];
  return (
    <div style={{ position: 'absolute', top: 560, left: 90, right: 90, fontFamily: F }}>
      {rows.map((r, i) => {
        const shown = f >= r.at;
        const e = shown ? pop(f, r.at) : 0;
        return (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: C.navy, border: `4px solid ${r.c}`, borderRadius: 28, padding: '26px 40px', marginBottom: 26, opacity: e, transform: `translateX(${(1 - e) * 60}px)` }}>
            <span style={{ color: C.white, fontWeight: 700, fontSize: 44 }}>{r.d}</span>
            <span style={{ color: r.c, fontWeight: 900, fontSize: 80 }}>{r.v}</span>
          </div>
        );
      })}
    </div>
  );
};

const Halved: React.FC = () => {
  const f = useCurrentFrame();
  const e = pop(f, t(5) - sceneStart(3));
  return (
    <div style={{ position: 'absolute', top: 600, width: '100%', textAlign: 'center', fontFamily: F, transform: `scale(${e})` }}>
      <div style={{ color: C.red, fontWeight: 900, fontSize: 240, lineHeight: 1 }}>50 %</div>
      <div style={{ color: C.white, fontWeight: 700, fontSize: 52, marginTop: 12 }}>weniger, bei kleiner Verspätung</div>
    </div>
  );
};

const BigThree: React.FC = () => {
  const f = useCurrentFrame();
  const e = pop(f, 0);
  return (
    <div style={{ position: 'absolute', top: 600, width: '100%', textAlign: 'center', fontFamily: F, transform: `scale(${e})` }}>
      <div style={{ color: C.yellow, fontWeight: 900, fontSize: 280, lineHeight: 1 }}>3 Std.</div>
      <div style={{ color: C.white, fontWeight: 700, fontSize: 52, marginTop: 12 }}>Verspätung am Ziel</div>
    </div>
  );
};

const Storm: React.FC = () => {
  const f = useCurrentFrame();
  const e = pop(f, 0);
  return (
    <svg style={{ position: 'absolute', left: 300, top: 580, transform: `scale(${e})` }} width="480" height="360" viewBox="0 0 480 360">
      <path d="M120 180 a70 70 0 0 1 20 -130 a100 100 0 0 1 190 0 a70 70 0 0 1 60 130 Z" fill={C.light} />
      <path d="M220 200 L190 260 L225 260 L200 340 L275 230 L240 230 L265 200 Z" fill={C.yellow} />
      <path d="M90 60 L390 320 M390 60 L90 320" stroke={C.red} strokeWidth="0" fill="none" />
    </svg>
  );
};

const Source: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 1210, width: '100%', textAlign: 'center', color: C.light, fontFamily: F, fontSize: 30 }}>{text}</div>
);

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const cur = [...timing].reverse().find(s => sec >= s.start - 0.15);
  if (!cur || sec > cur.end + 0.6) return null;
  return (
    <div style={{ position: 'absolute', top: 1380, left: 70, right: 70, textAlign: 'center', fontFamily: F, fontWeight: 700, fontSize: 54, lineHeight: 1.22, color: C.white }}>
      {cur.words.map((w, i) => (
        <span key={i} style={{ color: sec >= w.s && sec < w.e + 0.08 ? C.yellow : C.white }}>{w.w} </span>
      ))}
    </div>
  );
};

const SFX_CUTS = SCENES.map((_, k) => sceneStart(k)).filter(f => f > 0);
const SFX_SENT = timing.map((s: { start: number }) => Math.round(s.start * FPS)).filter((f: number) => f > 0);
export const Flug: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const rel = (k: number, i: number) => t(i) - sceneStart(k);
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Audio src={staticFile('flug/vo.mp3')} />
      <Sfx cues={[...SFX_CUTS.map(f => ({ frame: f, src: 'sfx/whoosh_fast.wav' as const, vol: 0.5 })), ...SFX_SENT.map(f => ({ frame: f, src: 'sfx/click.wav' as const, vol: 0.3 }))] as Cue[]} />
      <div style={{ position: 'absolute', top: 90, width: '100%', textAlign: 'center', color: C.light, fontFamily: F, fontWeight: 700, fontSize: 30, letterSpacing: 5 }}>ALLTAG KLAR</div>
      {SCENES.map((s, k) => (
        <Sequence key={k} from={sceneStart(k)} durationInFrames={sceneEnd(k, durationInFrames) - sceneStart(k)}>
          <Headline l1={s.l1} l2={s.l2} c2={s.c2} />
          {k === 0 && <BigThree />}
          {k === 2 && <><Tiers /><Source text="Quelle: Verbraucherzentrale, Stand 10.12.2026" /></>}
          {k === 3 && <Halved />}
          {k === 4 && <Storm />}
          {k === 5 && <Pill text="EU-Flughafen oder EU-Airline" bg={C.teal} at={rel(5, 7)} y={900} size={58} />}
          {k === 6 && <>
            <Pill text="Anspruch prüfen" bg={C.yellow} at={rel(6, 8)} y={1020} size={60} />
            <Pill text="Schreib es in die Kommentare" bg={C.navy} at={rel(6, 10)} y={1120} size={46} color={C.white} />
          </>}
        </Sequence>
      ))}
      <Captions />
    </AbsoluteFill>
  );
};
