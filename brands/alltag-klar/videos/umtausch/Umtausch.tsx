import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import { SourceCard } from './SourceCard';
import { Sfx, Cue } from './Sfx';
import timing from './gs-timing.json';
import src from './gs-source.json';

const FPS = 30;
const C = { navy: '#0e2750', yellow: '#f2c94c', teal: '#66d2bf', red: '#e5484d', white: '#ffffff', light: '#8a9bbd' };
const F = 'Fira Sans, system-ui, sans-serif';
const t = (i: number) => Math.round(timing[i].start * FPS); // frame a sentence starts

// scenes: [from sentence, to sentence (exclusive)]
const SCENES = [
  { a: 0, b: 2, l1: 'Geschenk passt nicht?', l2: 'Umtausch?', c2: C.yellow },
  { a: 2, b: 6, l1: 'Im Laden gekauft:', l2: 'Kein Umtauschrecht', c2: C.red },
  { a: 6, b: 9, l1: 'Online gekauft:', l2: '14 Tage Widerruf', c2: C.teal },
  { a: 9, b: 11, l1: 'Aber:', l2: 'Recht hat der Käufer', c2: C.yellow },
  { a: 11, b: 14, l1: 'Kaputt?', l2: 'Gewährleistung', c2: C.teal },
  { a: 14, b: 16, l1: 'Gutschein?', l2: 'Meist drei Jahre', c2: C.teal },
  { a: 16, b: 18, l1: 'Was willst du', l2: 'umtauschen?', c2: C.yellow },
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

const Shop: React.FC = () => {
  const f = useCurrentFrame(); const e = pop(f, 0);
  return (
    <svg style={{ position: 'absolute', left: 340, top: 560, transform: `scale(${e})` }} width="400" height="380" viewBox="0 0 400 380">
      <rect x="40" y="130" width="320" height="230" rx="20" fill={C.white} />
      <path d="M20 130 L60 40 H340 L380 130 Z" fill={C.yellow} />
      {[0, 1, 2, 3].map(i => <path key={i} d={`M${20 + i * 90} 130 a45 45 0 0 0 90 0`} fill={i % 2 ? C.yellow : C.red} />)}
      <rect x="160" y="230" width="80" height="130" rx="10" fill={C.navy} />
    </svg>
  );
};

const Person: React.FC<{ x: number; label: string; color: string; at: number }> = ({ x, label, color, at }) => {
  const f = useCurrentFrame(); const e = pop(f, at);
  if (f < at) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 600, width: 300, textAlign: 'center', transform: `scale(${e})`, fontFamily: F }}>
      <svg width="180" height="220" viewBox="0 0 180 220"><circle cx="90" cy="60" r="50" fill={color} /><path d="M10 220 a80 80 0 0 1 160 0 Z" fill={color} /></svg>
      <div style={{ color: C.white, fontWeight: 900, fontSize: 50, marginTop: 10 }}>{label}</div>
    </div>
  );
};

const Big: React.FC<{ text: string; sub: string; at: number; color: string }> = ({ text, sub, at, color }) => {
  const f = useCurrentFrame(); const e = pop(f, at);
  if (f < at) return null;
  return (
    <div style={{ position: 'absolute', top: 600, width: '100%', textAlign: 'center', fontFamily: F, transform: `scale(${e})` }}>
      <div style={{ color, fontWeight: 900, fontSize: 220, lineHeight: 1 }}>{text}</div>
      <div style={{ color: C.white, fontWeight: 700, fontSize: 54, marginTop: 10 }}>{sub}</div>
    </div>
  );
};

const SourceLine: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', top: 1220, width: '100%', textAlign: 'center', color: C.light, fontFamily: F, fontSize: 30 }}>{text}</div>
);

const SFX_CUTS = SCENES.map((_, k) => sceneStart(k)).filter(f => f > 0);
const SFX_SENT = timing.map((s: { start: number }) => Math.round(s.start * FPS)).filter((f: number) => f > 0);
export const Umtausch: React.FC = () => {
  const { durationInFrames } = useVideoConfig();
  const rel = (k: number, i: number) => t(i) - sceneStart(k);
  return (
    <AbsoluteFill style={{ background: C.navy }}>
      <Audio src={staticFile('gs/vo.mp3')} />
      <Sfx cues={[{ frame: sceneStart(2) + rel(2, 7) + 10, src: 'sfx/pen.wav' as const, vol: 0.4 }, ...SFX_CUTS.map(f => ({ frame: f, src: 'sfx/whoosh_fast.wav' as const, vol: 0.5 })), ...SFX_SENT.map(f => ({ frame: f, src: 'sfx/click.wav' as const, vol: 0.3 }))] as Cue[]} />
      <div style={{ position: 'absolute', top: 90, width: '100%', textAlign: 'center', color: C.light, fontFamily: F, fontWeight: 700, fontSize: 30, letterSpacing: 5 }}>ALLTAG KLAR</div>
      {SCENES.map((s, k) => (
        <Sequence key={k} from={sceneStart(k)} durationInFrames={sceneEnd(k, durationInFrames) - sceneStart(k)}>
          <Headline l1={s.l1} l2={s.l2} c2={s.c2} />
          {k === 0 && <Gift />}
          {k === 1 && <>
            <Shop />
            <Pill text="Oft freiwillig möglich" bg={C.teal} at={rel(1, 4)} y={1020} size={56} />
            <SourceLine text="Widerrufsrecht nur online oder außerhalb von Geschäftsräumen: § 312g BGB" />
          </>}
          {k === 2 && (
            <SourceCard image="gs/source.png" imageCssWidth={src.card.w} imageCssHeight={src.card.h} lines={[]}
              marks={[{ lines: src.lines, at: rel(2, 7) + 10 }]} width={860} top={430} framesPerLine={12}
              url="gesetze-im-internet.de/bgb/__355.html" source="§ 355 BGB, Frist ab Erhalt der Ware: § 356 BGB" checked="abgerufen am 9.12.2026" />
          )}
          {k === 3 && <>
            <Person x={110} label="Käufer" color={C.teal} at={6} />
            <Person x={670} label="Du" color={C.light} at={rel(3, 10)} />
          </>}
          {k === 4 && <><Big text="2" sub="Jahre" at={rel(4, 13)} color={C.teal} /><SourceLine text="§ 438 BGB" /></>}
          {k === 5 && <><Big text="3" sub="Jahre" at={rel(5, 15)} color={C.teal} /><SourceLine text="Regelmäßige Verjährung: § 195 BGB" /></>}
          {k === 6 && <>
            <Gift />
            <Pill text="Schreib es in die Kommentare" bg={C.yellow} at={rel(6, 17)} y={1060} size={52} />
          </>}
        </Sequence>
      ))}
      <Captions />
    </AbsoluteFill>
  );
};
