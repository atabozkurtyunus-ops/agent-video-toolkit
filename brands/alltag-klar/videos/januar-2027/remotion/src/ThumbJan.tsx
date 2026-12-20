import React from 'react';
import { AbsoluteFill } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';

// Covers for "Neu seit 1. Januar: Strom billiger, Pflege teurer" (1280 x 720). Three for YouTube's cover test.
const C = { navy: '#0e2750', mid: '#334a73', light: '#8a9bbd', bone: '#f4efe6', yellow: '#f2c94c', red: '#e5484d', green: '#2fb39d', white: '#ffffff' };
const F = 'Fira Sans, system-ui, sans-serif';

const Bolt: React.FC<{ s: number; fill?: string }> = ({ s, fill = C.yellow }) => (
  <svg width={s} height={s * 1.08} viewBox="0 0 520 560">
    <circle cx="260" cy="280" r="230" fill={C.yellow} opacity="0.25" />
    <path d="M300 40 L120 320 H250 L210 520 L400 220 H270 Z" fill={fill} stroke={C.navy} strokeWidth="18" strokeLinejoin="round" />
  </svg>
);
const Care: React.FC<{ s: number; ink?: string }> = ({ s, ink = C.navy }) => (
  <svg width={s} height={s * 0.94} viewBox="0 0 620 580">
    <path d="M310 150 C250 80 160 110 180 180 C195 230 260 260 310 300 C360 260 425 230 440 180 C460 110 370 80 310 150 Z" fill={C.red} opacity="0.35" />
    <circle cx="200" cy="210" r="62" fill={C.yellow} stroke={ink} strokeWidth="14" />
    <path d="M150 180 a55 40 0 0 1 100 0" fill={C.white} stroke={ink} strokeWidth="10" />
    <path d="M110 540 v-150 a90 90 0 0 1 180 0 v150 z" fill={C.light} stroke={ink} strokeWidth="14" />
    <path d="M110 420 L70 470 V550" stroke={ink} strokeWidth="14" fill="none" strokeLinecap="round" />
    <circle cx="420" cy="170" r="66" fill={C.yellow} stroke={ink} strokeWidth="14" />
    <path d="M320 540 v-170 a100 100 0 0 1 200 0 v170 z" fill="#66d2bf" stroke={ink} strokeWidth="14" />
    <path d="M340 400 C310 420 290 420 270 410" stroke={ink} strokeWidth="16" fill="none" strokeLinecap="round" />
  </svg>
);
const Arrow: React.FC<{ up: boolean; s: number }> = ({ up, s }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill={up ? C.red : C.green} />
    <path d={up ? 'M50 22 L76 52 H60 V78 H40 V52 H24 Z' : 'M50 78 L76 48 H60 V22 H40 V48 H24 Z'} fill={C.white} />
  </svg>
);

// A: two rows, the turn in the title as two arrows.
export const ThumbJanA: React.FC = () => (
  <AbsoluteFill style={{ background: C.bone, fontFamily: F, color: C.navy }}>
    <div style={{ position: 'absolute', left: 60, top: 44, background: C.navy, color: C.yellow, fontWeight: 900, fontSize: 46, padding: '8px 26px', borderRadius: 16 }}>Seit 1. Januar</div>
    {[{ t: 'Strom', w: 'billiger', up: false, top: 150 }, { t: 'Pflege', w: 'teurer', up: true, top: 400 }].map((r, i) => (
      <div key={i} style={{ position: 'absolute', left: 60, top: r.top, display: 'flex', alignItems: 'center', gap: 30 }}>
        <Arrow up={r.up} s={190} />
        <div style={{ fontWeight: 900, fontSize: 118, lineHeight: 0.92, letterSpacing: '-0.04em' }}>{r.t}<br /><span style={{ color: r.up ? C.red : C.green }}>{r.w}</span></div>
      </div>
    ))}
    <div style={{ position: 'absolute', right: 40, top: 60 }}><Bolt s={300} /></div>
    <div style={{ position: 'absolute', right: 30, bottom: 20 }}><Care s={360} /></div>
  </AbsoluteFill>
);

// B: one question for the biggest group that pays more.
export const ThumbJanB: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy, fontFamily: F, color: C.white }}>
    <div style={{ position: 'absolute', left: 60, top: 60, fontWeight: 900, fontSize: 140, lineHeight: 0.92, letterSpacing: '-0.04em' }}>
      Keine<br />Kinder?
    </div>
    <div style={{ position: 'absolute', left: 60, top: 350, fontWeight: 900, fontSize: 92, lineHeight: 1, color: C.yellow, letterSpacing: '-0.03em' }}>Du zahlst<br />jetzt mehr.</div>
    <div style={{ position: 'absolute', left: 60, bottom: 46, background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 40, padding: '10px 26px', borderRadius: 16 }}>+ 4 neue Regeln seit 1. Januar</div>
    <div style={{ position: 'absolute', right: 40, top: 110 }}><Care s={470} ink={C.white} /></div>
    <div style={{ position: 'absolute', right: 70, top: 60 }}><Arrow up s={150} /></div>
  </AbsoluteFill>
);

// C: the number first.
export const ThumbJanC: React.FC = () => (
  <AbsoluteFill style={{ background: C.yellow, fontFamily: F, color: C.navy }}>
    <div style={{ position: 'absolute', left: 60, top: 50, fontWeight: 900, fontSize: 52 }}>Seit 1.1.2027 neu</div>
    <div style={{ position: 'absolute', left: 54, top: 120, fontWeight: 900, fontSize: 250, lineHeight: 0.9, letterSpacing: '-0.05em' }}>5 Regeln</div>
    <div style={{ position: 'absolute', left: 60, top: 370, fontWeight: 900, fontSize: 78, lineHeight: 1.02 }}>für dein Geld</div>
    <div style={{ position: 'absolute', left: 60, bottom: 50, display: 'flex', gap: 18 }}>
      <div style={{ background: C.green, color: C.white, fontWeight: 900, fontSize: 44, padding: '8px 24px', borderRadius: 14 }}>Strom ↓</div>
      <div style={{ background: C.red, color: C.white, fontWeight: 900, fontSize: 44, padding: '8px 24px', borderRadius: 14 }}>Pflege ↑</div>
    </div>
    <div style={{ position: 'absolute', right: 30, bottom: 30 }}><Bolt s={330} fill={C.white} /></div>
  </AbsoluteFill>
);
