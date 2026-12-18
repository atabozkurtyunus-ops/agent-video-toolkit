import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import timing from './kg-timing.json';

// Short "Kindergeld ohne Antrag" (9:16). Every sentence has its own picture; dates and key words get a pen ring.
const FPS = 30;
const C = { navy: '#0e2750', ink: '#0b1d3d', yellow: '#f2c94c', green: '#66d2bf', red: '#e5484d', white: '#ffffff', light: '#8a9bbd', mid: '#334a73', bone: '#f4efe6', line: '#d9d2c4' };
const F = 'Fira Sans, system-ui, sans-serif';
const T = timing as { text: string; start: number; end: number }[];
const at = (i: number) => Math.round(T[i].start * FPS);
const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const sp = (f: number, d = 13) => spring({ frame: f, fps: FPS, config: { damping: d, stiffness: 150 } });
export const KG_TOTAL = Math.ceil(T[T.length - 1].end * FPS) + 45;

// scenes: first sentence index, headline (two lines), accent colour of line 2
const SCENES = [
  { s: 0, l1: 'Kindergeld', l2: 'ohne Antrag', c: C.yellow },
  { s: 1, l1: 'Bundesrat:', l2: 'beschlossen', c: C.green },
  { s: 2, l1: 'Bisher:', l2: 'Brief und Antrag', c: C.light },
  { s: 3, l1: 'Neu:', l2: 'zahlt von selbst', c: C.green },
  { s: 4, l1: 'Sobald dein Kind', l2: 'die Steuer-ID hat', c: C.yellow },
  { s: 5, l1: 'In zwei', l2: 'Schritten', c: C.yellow },
  { s: 8, l1: 'Aber nur,', l2: 'wenn …', c: C.red },
  { s: 9, l1: 'Brief mit QR-Code?', l2: 'Antrag wie bisher', c: C.yellow },
  { s: 11, l1: 'Tipp:', l2: 'Konto aktuell?', c: C.green },
  { s: 13, l1: 'Wie lange hat', l2: 'dein Antrag gedauert?', c: C.yellow },
];

const Ring: React.FC<{ f: number; from: number; color?: string; children: React.ReactNode }> = ({ f, from, color = C.red, children }) => {
  const p = interpolate(f, [from, from + 16], [0, 1], cl);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      {p > 0 && <span style={{ position: 'absolute', left: '-6%', top: '-30%', width: '112%', height: '160%', border: `8px solid ${color}`, borderRadius: '50%', transform: 'rotate(-2deg)', boxSizing: 'border-box',
        WebkitMaskImage: `conic-gradient(from -60deg, #000 ${p * 360}deg, transparent ${p * 360}deg)`, maskImage: `conic-gradient(from -60deg, #000 ${p * 360}deg, transparent ${p * 360}deg)` }} />}
    </span>
  );
};

const Headline: React.FC<{ l1: string; l2: string; c: string; f: number; ring?: boolean }> = ({ l1, l2, c, f, ring }) => {
  const e = sp(f, 15);
  return (
    <div style={{ position: 'absolute', top: 210, left: 60, right: 60, textAlign: 'center', fontFamily: F, fontWeight: 900, fontSize: 96, lineHeight: 1.08, transform: `translateY(${(1 - e) * 24}px)`, opacity: e }}>
      <div style={{ color: C.white }}>{l1}</div>
      <div style={{ color: c }}>{ring ? <Ring f={f} from={14}>{l2}</Ring> : l2}</div>
    </div>
  );
};

// ---------- pictures ----------
const Box: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const e = sp(f, 14); const bob = Math.sin(f / 20) * 8;
  return <div style={{ position: 'absolute', top: 560, left: 0, right: 0, height: 820, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - e) * 60 + bob}px) scale(${1.22 + 0.1 * e})`, opacity: e }}>{children}</div>;
};

const Form: React.FC<{ f: number; label: string; cross?: boolean; pen?: boolean }> = ({ f, label, cross, pen }) => {
  const x = interpolate(f, [16, 30], [0, 1], cl);
  const penX = interpolate(f % 50, [0, 40], [0, 1], cl);
  return (
    <svg width="560" height="680" viewBox="0 0 560 680">
      <rect x="70" y="40" width="420" height="580" rx="30" fill={C.white} stroke={C.ink} strokeWidth="14" />
      <text x="280" y="130" textAnchor="middle" fill={C.navy} style={{ font: `900 56px ${F}` }}>{label}</text>
      {[200, 260, 320, 380, 440].map((y, i) => <rect key={i} x="120" y={y} width={[300, 240, 280, 200, 260][i]} height="20" rx="10" fill={C.line} />)}
      {cross && <path d="M60 60 L500 600 M500 60 L60 600" stroke={C.red} strokeWidth="26" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - x} />}
      {pen && <g transform={`translate(${130 + penX * 240} ${500}) rotate(35)`}><rect x="-12" y="-120" width="24" height="120" rx="8" fill={C.yellow} stroke={C.ink} strokeWidth="6" /><path d="M-12 0 L0 26 L12 0 Z" fill={C.ink} /></g>}
    </svg>
  );
};

const Coin: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => {
  const d = interpolate(f % 40, [0, 30], [0, 1], cl);
  return <g transform={`translate(${x} ${y - 160 + d * 160})`} opacity={1 - d * 0.6}><circle r="44" fill={C.yellow} stroke={C.ink} strokeWidth="10" /><text y="20" textAnchor="middle" fill={C.navy} style={{ font: `900 54px ${F}` }}>€</text></g>;
};

const Letter: React.FC<{ f: number }> = ({ f }) => {
  const open = interpolate(f, [8, 24], [0, 1], cl);
  return (
    <svg width="640" height="560" viewBox="0 0 640 560">
      <g transform={`translate(170 ${150 - open * 120})`}>
        <rect x="0" y="0" width="300" height="300" rx="16" fill={C.white} stroke={C.ink} strokeWidth="10" />
        {Array.from({ length: 49 }).map((_, k) => { const r = Math.floor(k / 7), c = k % 7; const finder = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2); const on = finder || ((r * 3 + c * 5 + r * c) % 3 === 0); return on ? <rect key={k} x={36 + c * 33} y={36 + r * 33} width="31" height="31" fill={C.navy} /> : null; })}
      </g>
      <rect x="80" y="240" width="480" height="300" rx="24" fill={C.yellow} stroke={C.ink} strokeWidth="14" />
      <path d="M80 250 L320 420 L560 250" fill="none" stroke={C.ink} strokeWidth="14" strokeLinejoin="round" />
    </svg>
  );
};

const Pay: React.FC<{ f: number }> = ({ f }) => {
  const t = interpolate(f % 60, [6, 40], [0, 1], cl);
  return (
    <svg width="900" height="600" viewBox="0 0 900 600">
      <g>
        <path d="M60 220 L220 120 L380 220 Z" fill={C.green} stroke={C.ink} strokeWidth="12" strokeLinejoin="round" />
        <rect x="80" y="220" width="280" height="240" fill={C.white} stroke={C.ink} strokeWidth="12" />
        {[120, 200, 280].map((x) => <rect key={x} x={x} y="260" width="40" height="160" fill={C.line} />)}
        <text x="220" y="520" textAnchor="middle" fill={C.white} style={{ font: `900 40px ${F}` }}>Familienkasse</text>
      </g>
      <g transform={`translate(${400 + t * 300} ${300 - Math.sin(t * Math.PI) * 140})`} opacity={t < 0.95 ? 1 : 0}><circle r="40" fill={C.yellow} stroke={C.ink} strokeWidth="10" /><text y="18" textAnchor="middle" fill={C.navy} style={{ font: `900 48px ${F}` }}>€</text></g>
      <g transform="translate(640 250)">
        <rect x="0" y="0" width="240" height="170" rx="28" fill={C.navy} stroke={C.ink} strokeWidth="10" />
        <rect x="140" y="55" width="120" height="70" rx="20" fill={C.mid} />
        <circle cx="185" cy="90" r="14" fill={C.yellow} />
      </g>
      <path d="M380 330 h40" stroke={C.white} strokeWidth="0" />
    </svg>
  );
};

const IdCard: React.FC<{ f: number }> = ({ f }) => {
  const n = Math.round(interpolate(f, [10, 40], [0, 11], cl));
  const digits = '12 345 678 901'.slice(0, n + Math.floor(n / 3));
  const ok = sp(f - 44, 10);
  return (
    <svg width="760" height="520" viewBox="0 0 760 520">
      <rect x="40" y="60" width="680" height="400" rx="36" fill={C.white} stroke={C.ink} strokeWidth="14" />
      <rect x="40" y="60" width="680" height="100" rx="36" fill={C.yellow} /><rect x="40" y="120" width="680" height="40" fill={C.yellow} />
      <text x="90" y="130" fill={C.navy} style={{ font: `900 54px ${F}` }}>Steuer-ID</text>
      <circle cx="170" cy="290" r="70" fill={C.green} stroke={C.ink} strokeWidth="10" />
      <text x="280" y="310" fill={C.navy} style={{ font: `900 52px ${F}`, letterSpacing: 2 }}>{digits}</text>
      <rect x="280" y="360" width="300" height="20" rx="10" fill={C.line} />
      <g transform={`translate(640 430) scale(${ok})`}><circle r="62" fill={C.green} stroke={C.ink} strokeWidth="10" /><path d="M-28 0 l20 22 l36 -42" stroke={C.ink} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
    </svg>
  );
};

const Kid: React.FC<{ x: number; y: number; s?: number; c?: string; o?: number }> = ({ x, y, s = 1, c = C.green, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}><circle cx="0" cy="-150" r="52" fill={C.yellow} stroke={C.ink} strokeWidth="10" /><path d="M-80 0 v-60 a80 80 0 0 1 160 0 v60 z" fill={c} stroke={C.ink} strokeWidth="10" /></g>
);

const Steps: React.FC<{ f: number; fAll: number; step2: number }> = ({ f, fAll, step2 }) => {
  const on2 = fAll >= step2;
  const pill = (x: number, n: string, active: boolean) => (
    <g transform={`translate(${x} 90)`}><circle r="70" fill={active ? C.yellow : C.mid} stroke={C.ink} strokeWidth="10" /><text y="30" textAnchor="middle" fill={active ? C.navy : C.light} style={{ font: `900 90px ${F}` }}>{n}</text></g>
  );
  const nk = sp(f - 18, 10);
  return (
    <svg width="900" height="720" viewBox="0 0 900 720">
      {pill(250, '1', !on2)}
      <path d="M340 90 h220" stroke={C.light} strokeWidth="12" strokeLinecap="round" strokeDasharray="20 18" />
      {pill(650, '2', on2)}
      {!on2 ? (
        <g>
          <Kid x={330} y={600} s={1.1} c={C.mid} />
          <Kid x={570} y={620} s={0.85 * nk} />
          <text x="570" y="700" textAnchor="middle" fill={C.yellow} style={{ font: `900 44px ${F}` }}>weiteres Kind</text>
        </g>
      ) : (
        <g>
          <Kid x={450} y={620} s={0.95 * sp(fAll - step2, 10)} />
          <text x="450" y="700" textAnchor="middle" fill={C.yellow} style={{ font: `900 44px ${F}` }}>erstes Kind</text>
        </g>
      )}
    </svg>
  );
};

const Checklist: React.FC<{ f: number; fAll: number }> = ({ f, fAll }) => {
  const items = ['In Deutschland wohnen', 'Ein Elternteil arbeitet hier', 'Familienkasse kennt dein Konto'];
  const dur = (T[8].end - T[8].start) * FPS;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 34, fontFamily: F, transform: 'scale(0.78)' }}>
      {items.map((t, i) => {
        const a = at(8) + (dur * (i + 0.4)) / 3; const e = fAll >= a ? sp(fAll - a, 12) : 0;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 28, opacity: e, transform: `translateX(${(1 - e) * 60}px)` }}>
            <div style={{ width: 86, height: 86, borderRadius: 20, background: C.green, border: `8px solid ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>
              <svg width="50" height="50" viewBox="0 0 50 50"><path d="M8 26 l12 12 l24 -28" stroke={C.ink} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div style={{ color: C.white, fontWeight: 900, fontSize: 58 }}>{t}</div>
          </div>
        );
      })}
    </div>
  );
};

const PhoneIban: React.FC<{ f: number; fAll: number }> = ({ fAll }) => {
  const send = fAll >= at(12) ? sp(fAll - at(12), 11) : 0;
  return (
    <svg width="520" height="760" viewBox="0 0 520 760">
      <rect x="60" y="20" width="400" height="720" rx="56" fill={C.white} stroke={C.ink} strokeWidth="16" />
      <text x="260" y="130" textAnchor="middle" fill={C.navy} style={{ font: `900 40px ${F}` }}>Neues Konto</text>
      <rect x="110" y="180" width="300" height="80" rx="16" fill={C.bone} />
      <text x="130" y="232" fill={C.navy} style={{ font: `700 34px ${F}` }}>IBAN DE…</text>
      <rect x="110" y="300" width="240" height="20" rx="10" fill={C.line} /><rect x="110" y="350" width="200" height="20" rx="10" fill={C.line} />
      <rect x="110" y="560" width="300" height="100" rx="50" fill={send > 0 ? C.green : C.yellow} />
      <text x="260" y="625" textAnchor="middle" fill={C.navy} style={{ font: `900 38px ${F}` }}>{send > 0 ? 'Gesendet ✓' : 'An Familienkasse'}</text>
      {send > 0 && <circle cx="260" cy="610" r={60 + send * 80} fill="none" stroke={C.green} strokeWidth="8" opacity={1 - send} />}
    </svg>
  );
};

const Bubble: React.FC<{ f: number }> = ({ f }) => {
  const e = sp(f - 4, 10);
  return (
    <svg width="760" height="560" viewBox="0 0 760 560">
      <g transform={`translate(380 260) scale(${e}) translate(-380 -260)`}>
        <path d="M60 80 a50 50 0 0 1 50 -50 h540 a50 50 0 0 1 50 50 v280 a50 50 0 0 1 -50 50 h-380 l-110 100 v-100 h-50 a50 50 0 0 1 -50 -50 z" fill={C.white} stroke={C.ink} strokeWidth="14" />
        <text x="380" y="210" textAnchor="middle" fill={C.navy} style={{ font: `900 76px ${F}` }}>2 Wochen?</text>
        <text x="380" y="310" textAnchor="middle" fill={C.mid} style={{ font: `700 56px ${F}` }}>2 Monate?</text>
      </g>
    </svg>
  );
};

const Picture: React.FC<{ k: number; f: number; fAll: number }> = ({ k, f, fAll }) => {
  switch (k) {
    case 0: return <Box f={f}><svg width="760" height="720" viewBox="0 0 760 720"><foreignObject x="100" y="20" width="560" height="680"><Form f={f} label="Antrag" cross /></foreignObject><Coin f={f} x={640} y={600} /></svg></Box>;
    case 1: {
      const st = interpolate(f, [10, 20], [1.8, 1], cl), so = interpolate(f, [10, 16], [0, 1], cl);
      return <Box f={f}><div style={{ position: 'relative' }}><Form f={f} label="Gesetz" /><div style={{ position: 'absolute', left: 150, top: 380, width: 300, height: 170, border: `12px solid ${C.green}`, borderRadius: 24, color: C.green, fontFamily: F, fontWeight: 900, fontSize: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', transform: `rotate(-12deg) scale(${st})`, opacity: so, background: 'rgba(255,255,255,0.85)' }}>BESCHLOSSEN<br />25.09.2026</div></div></Box>;
    }
    case 2: { const mid = Math.round((T[2].start + (T[2].end - T[2].start) * 0.55) * FPS); return <Box f={f}>{fAll < mid ? <div style={{ transform: 'scale(0.8)' }}><Letter f={f} /></div> : <div style={{ transform: `scale(${0.75 + 0.05 * sp(fAll - mid, 12)})` }}><Form f={fAll - mid} label="Antrag" pen /></div>}</Box>; }
    case 3: return <Box f={f}><div style={{ transform: 'scale(0.74)' }}><Pay f={f} /></div></Box>;
    case 4: return <Box f={f}><IdCard f={f} /></Box>;
    case 5: return <Box f={f}><Steps f={f} fAll={fAll} step2={at(7)} /></Box>;
    case 6: return <Box f={f}><Checklist f={f} fAll={fAll} /></Box>;
    case 7: return <Box f={f}>{fAll < at(10) ? <Letter f={f} /> : <Form f={fAll - at(10)} label="Antrag" pen />}</Box>;
    case 8: return <Box f={f}><PhoneIban f={f} fAll={fAll} /></Box>;
    default: return <Box f={f}><Bubble f={f} /></Box>;
  }
};

const SFX: { frame: number; src: string; vol: number }[] = [
  { frame: 2, src: 'pop', vol: 0.4 }, { frame: 16, src: 'pen', vol: 0.4 }, { frame: 18, src: 'pen', vol: 0.35 },
  { frame: at(1) + 10, src: 'pop', vol: 0.45 },
  { frame: at(4) + 46, src: 'dink_chime', vol: 0.35 },
  { frame: at(5) + 2, src: 'whoosh_fast', vol: 0.3 }, { frame: at(7), src: 'dink_tick', vol: 0.3 },
  { frame: at(8), src: 'alert', vol: 0.5 },
  { frame: at(12), src: 'dink_chime', vol: 0.4 },
  { frame: at(13) + 4, src: 'pop', vol: 0.4 },
];

export const KindergeldShort: React.FC = () => {
  const fAll = useCurrentFrame();
  const k = SCENES.reduce((acc, s, i) => (fAll >= at(s.s) - 4 ? i : acc), 0);
  const sc = SCENES[k]; const f = fAll - Math.max(0, at(sc.s) - 4) + (k === 0 ? 30 : 0); // scene 0 starts fully drawn: the first frame is the cover
  const sent = T.findIndex((x, i) => fAll >= x.start * FPS && (i === T.length - 1 || fAll < T[i + 1].start * FPS));
  const flash = k === 6 && f < 20 ? 1 - f / 20 : 0;
  return (
    <AbsoluteFill style={{ background: C.navy, fontFamily: F }}>
      <Audio src={staticFile('kg/kg.mp3')} />
      {SFX.map((c, i) => <Sequence key={i} from={c.frame} durationInFrames={45} layout="none"><Audio src={staticFile(`sfx/${c.src}.wav`)} volume={c.vol} /></Sequence>)}
      {k === 0 && <div style={{ position: 'absolute', top: 90, left: 0, right: 0, textAlign: 'center' }}><span style={{ display: 'inline-block', background: C.red, color: C.white, fontWeight: 900, fontSize: 64, padding: '8px 34px', borderRadius: 999, transform: `scale(${1 + 0.06 * Math.sin(fAll / 6) * Math.max(0, 1 - fAll / 60)})` }}>AB 2027</span></div>}
      <Headline key={k} l1={sc.l1} l2={sc.l2} c={sc.c} f={f} ring={k === 0 || k === 3} />
      <Picture k={k} f={f} fAll={fAll} />
      {flash > 0 && <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 ${22 * flash}px ${C.red}` }} />}
      {sent >= 0 && fAll > 20 && (
        <div style={{ position: 'absolute', left: 70, right: 70, bottom: 250, textAlign: 'center', color: C.white, fontWeight: 700, fontSize: 50, lineHeight: 1.25 }}>{T[sent].text}</div>
      )}
      {k >= 1 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center', color: C.light, fontWeight: 700, fontSize: 32 }}>Quelle: Bundesrat, 25.09.2026 · Stand 18.12.2026</div>}
    </AbsoluteFill>
  );
};
