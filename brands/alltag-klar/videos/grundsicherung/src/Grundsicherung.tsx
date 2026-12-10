import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import { SourceCard } from './SourceCard';
import { Sfx, Cue } from './Sfx';
import timing from './bg-timing.json';
import src from './bg-source.json';

const FPS = 30;
const C = { navy: '#0e2750', yellow: '#f2c94c', teal: '#66d2bf', red: '#e5484d', white: '#ffffff', light: '#8a9bbd' };
const F = 'Fira Sans, system-ui, sans-serif';
const t = (i: number) => Math.round(timing[i].start * FPS); // frame a sentence starts

// scenes: [from sentence, to sentence (exclusive)]
const SCENES = [
  { a: 0, b: 3, l1: 'Jobcenter-Termin', l2: 'zweimal verpasst?', c2: C.yellow },
  { a: 3, b: 5, l1: 'Seit 1. Juli 2026', l2: 'Neue Grundsicherung', c2: C.yellow },
  { a: 5, b: 10, l1: 'Termin verpasst:', l2: 'Was passiert?', c2: C.yellow },
  { a: 10, b: 11, l1: 'Aber:', l2: 'Schritt für Schritt', c2: C.yellow },
  { a: 11, b: 13, l1: 'Umstellung:', l2: 'Du musst nichts tun', c2: C.teal },
  { a: 13, b: 16, l1: 'Morgen:', l2: 'Geschenk umtauschen?', c2: C.yellow },
  { a: 16, b: 18, l1: 'Wann ist dein', l2: 'nächster Termin?', c2: C.yellow },
];
const sceneStart = (k: number) => (k === 0 ? 0 : t(SCENES[k].a) - 6);
const sceneEnd = (k: number, total: number) => (k === SCENES.length - 1 ? total : sceneStart(k + 1));

const pop = (frame: number, at: number) => spring({ frame: frame - at, fps: FPS, config: { damping: 14, stiffness: 160 } });

const Headline: React.FC<{ l1: string; l2: string; c2: string }> = ({ l1, l2, c2 }) => {
  const f = useCurrentFrame();
  const e = pop(f, 0);
  return (
    <div style={{ position: 'absolute', top: 180, left: 60, right: 60, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 86, lineHeight: 1.08, transform: `translateY(${(1 - e) * 16}px)` }}>
      <div style={{ color: C.white }}>{l1}</div>
      <div style={{ color: c2 }}>{l2}</div>
    </div>
  );
};

const Pill: React.FC<{ text: string; bg: string; at: number; y: number; size?: number; color?: string }> = ({ text, bg, at, y, size = 64, color = C.navy }) => {
  const f = useCurrentFrame();
  const e = pop(f, at);
  if (f < at) return null;
  return (
    <div style={{ position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: bg, color, fontFamily: F, fontWeight: 900, fontSize: size, padding: '14px 40px', borderRadius: 999, transform: `scale(${e})` }}>{text}</div>
    </div>
  );
};

const Calendar: React.FC<{ crosses: number[]; y?: number }> = ({ crosses, y = 560 }) => {
  const f = useCurrentFrame();
  const e = pop(f, 0);
  return (
    <svg style={{ position: 'absolute', left: 340, top: y, transform: `scale(${e})` }} width="400" height="400" viewBox="0 0 400 400">
      <rect x="20" y="50" width="360" height="330" rx="36" fill={C.white} />
      <rect x="20" y="50" width="360" height="90" rx="36" fill={C.yellow} />
      <rect x="20" y="110" width="360" height="30" fill={C.yellow} />
      <rect x="100" y="20" width="24" height="70" rx="12" fill={C.navy} />
      <rect x="276" y="20" width="24" height="70" rx="12" fill={C.navy} />
      {[0, 1, 2].map(i => {
        const cx = 90 + i * 110, cy = 255;
        const shown = crosses[i] !== undefined && f >= crosses[i];
        const k = shown ? interpolate(f - crosses[i], [0, 8], [0, 1], { extrapolateRight: 'clamp' }) : 0;
        return (
          <g key={i}>
            <rect x={cx - 40} y={cy - 40} width="80" height="80" rx="16" fill="#e6ebf3" />
            {shown && <g stroke={C.red} strokeWidth="14" strokeLinecap="round" opacity={k}>
              <line x1={cx - 24} y1={cy - 24} x2={cx - 24 + 48 * k} y2={cy - 24 + 48 * k} />
              <line x1={cx + 24} y1={cy - 24} x2={cx + 24 - 48 * k} y2={cy - 24 + 48 * k} />
            </g>}
          </g>
        );
      })}
    </svg>
  );
};

const Rename: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [at, at + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const e = pop(f, at + 6);
  return (
    <div style={{ position: 'absolute', top: 640, width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 900 }}>
      <div style={{ position: 'relative', display: 'inline-block', color: C.light, fontSize: 80 }}>
        Bürgergeld
        <div style={{ position: 'absolute', left: -10, top: '52%', height: 10, width: `${strike * 104}%`, background: C.red, borderRadius: 5 }} />
      </div>
      <div style={{ color: C.white, fontSize: 96, marginTop: 40, opacity: f >= at + 6 ? e : 0, transform: `scale(${f >= at + 6 ? e : 0})` }}>Grundsicherungsgeld</div>
    </div>
  );
};

const Stairs: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 290, top: 560 }} width="500" height="420" viewBox="0 0 500 420">
      {[0, 1, 2].map(i => {
        const e = pop(f, i * 10);
        return <rect key={i} x={20 + i * 155} y={300 - i * 110} width="150" height={100 + i * 110} rx="18" fill={i === 2 ? C.red : C.white} opacity={e} transform={`translate(0 ${(1 - e) * 40})`} />;
      })}
      {[0, 1, 2].map(i => (
        <text key={i} x={95 + i * 155} y={360 - i * 110 + (i ? 0 : 0)} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize="56" fill={i === 2 ? C.white : C.navy} opacity={pop(f, 4 + i * 10)}>{i + 1}×</text>
      ))}
    </svg>
  );
};

const Letter: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const e = pop(f, 0);
  const c = interpolate(f, [at, at + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  return (
    <svg style={{ position: 'absolute', left: 365, top: 560, transform: `scale(${e})` }} width="350" height="420" viewBox="0 0 350 420">
      <rect x="20" y="10" width="280" height="370" rx="28" fill={C.white} />
      {[80, 130, 180, 230].map(y => <rect key={y} x="60" y={y} width={y === 230 ? 120 : 200} height="18" rx="9" fill="#c9d3e3" />)}
      <circle cx="270" cy="330" r="72" fill={C.teal} opacity={c} />
      <path d="M232 330 l26 26 l48 -52" stroke={C.navy} strokeWidth="16" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="120" strokeDashoffset={120 * (1 - c)} />
    </svg>
  );
};

const Gift: React.FC = () => {
  const f = useCurrentFrame();
  const e = pop(f, 0);
  const lid = interpolate(f, [12, 24], [0, -26], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2)) });
  return (
    <svg style={{ position: 'absolute', left: 360, top: 580, transform: `scale(${e})` }} width="360" height="380" viewBox="0 0 360 380">
      <rect x="40" y="150" width="280" height="210" rx="22" fill={C.white} />
      <rect x="160" y="150" width="40" height="210" fill={C.red} />
      <g transform={`translate(0 ${lid}) rotate(${lid / 4} 180 120)`}>
        <rect x="25" y="95" width="310" height="70" rx="18" fill={C.yellow} />
        <rect x="160" y="95" width="40" height="70" fill={C.red} />
        <path d="M180 95 C 120 20, 70 70, 180 95 C 290 70, 240 20, 180 95" fill="none" stroke={C.red} strokeWidth="18" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const sec = f / FPS;
  const cur = [...timing].reverse().find(s => sec >= s.start - 0.15);
  if (!cur || sec > cur.end + 0.6) return null;
  return (
    <div style={{ position: 'absolute', top: 1360, left: 70, right: 70, textAlign: 'center', fontFamily: F, fontWeight: 700, fontSize: 54, lineHeight: 1.22, color: C.white }}>
      {cur.words.map((w, i) => (
        <span key={i} style={{ color: sec >= w.s && sec < w.e + 0.08 ? C.yellow : C.white }}>{w.w} </span>
      ))}
    </div>
  );
};

const SFX_CUTS = SCENES.map((_, k) => sceneStart(k)).filter(f => f > 0);
const SFX_SENT = timing.map((s: { start: number }) => Math.round(s.start * FPS)).filter((f: number) => f > 0);
export const Grundsicherung: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const rel = (k: number, i: number) => t(i) - sceneStart(k);
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Audio src={staticFile('bg/vo.mp3')} />
      <Sfx cues={[...[{ at: rel(2, 5), n: 3, g: 7 }, { at: rel(2, 6) + 12, n: 3, g: 7 }, { at: rel(2, 8), n: 7, g: 7 }].flatMap(m => Array.from({ length: m.n }, (_, i) => ({ frame: sceneStart(2) + m.at + i * m.g, src: 'sfx/pen.wav' as const, vol: 0.4 }))) as Cue[], { frame: sceneStart(1) + rel(1, 4), src: 'sfx/pen.wav' as const, vol: 0.4 }, ...SFX_CUTS.map(f => ({ frame: f, src: 'sfx/whoosh_fast.wav' as const, vol: 0.5 })), ...SFX_SENT.map(f => ({ frame: f, src: 'sfx/click.wav' as const, vol: 0.3 }))] as Cue[]} />
      <div style={{ position: 'absolute', top: 90, width: '100%', textAlign: 'center', color: C.light, fontFamily: F, fontWeight: 700, fontSize: 30, letterSpacing: 5 }}>ALLTAG KLAR</div>
      {SCENES.map((s, k) => (
        <Sequence key={k} from={sceneStart(k)} durationInFrames={sceneEnd(k, durationInFrames) - sceneStart(k)}>
          <Headline l1={s.l1} l2={s.l2} c2={s.c2} />
          {k === 0 && <>
            <Calendar crosses={[8, 26]} />
            <Pill text="−30 %" bg={C.red} color={C.white} at={rel(0, 1)} y={1010} size={84} />
            <Pill text="für 1 Monat" bg={C.white} at={rel(0, 2)} y={1160} size={48} />
          </>}
          {k === 1 && <Rename at={rel(1, 4)} />}
          {k === 2 && (
            <SourceCard image="bg/source.png" imageCssWidth={src.card.w} imageCssHeight={src.card.h} lines={[]}
              marks={[{ lines: src.lines[0], at: rel(2, 5) }, { lines: src.lines[1], at: rel(2, 6) + 12 }, { lines: src.lines[2], at: rel(2, 8) }]}
              width={830} top={420} framesPerLine={7}
              url="bundesregierung.de · Neue Grundsicherung" source="Bundesregierung, Neue Grundsicherung" checked="abgerufen am 9.12.2026" />
          )}
          {k === 3 && <Stairs />}
          {k === 4 && <>
            <Letter at={rel(4, 12)} />
            <Pill text="Bescheid gilt weiter" bg={C.teal} at={rel(4, 12)} y={1060} size={56} />
            <div style={{ position: 'absolute', top: 1190, width: '100%', textAlign: 'center', color: C.light, fontFamily: F, fontSize: 30 }}>Quelle: Bundesagentur für Arbeit, abgerufen am 9.12.2026</div>
          </>}
          {k === 5 && <>
            <Gift />
            <Pill text="Folge für mehr Tipps" bg={C.yellow} at={rel(5, 15)} y={1060} size={56} />
          </>}
          {k === 6 && <>
            <Calendar crosses={[]} />
            <Pill text="Schreib es in die Kommentare" bg={C.yellow} at={rel(6, 17)} y={1060} size={52} />
          </>}
        </Sequence>
      ))}
      <Captions />
    </AbsoluteFill>
  );
};
