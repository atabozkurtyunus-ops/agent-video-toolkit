import React from 'react';
import { AbsoluteFill } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';

// Covers for "Führerschein umtauschen: Frist 19. Januar 2027" (1280 x 720).
const C = { navy: '#0e2750', mid: '#334a73', light: '#8a9bbd', bone: '#f4efe6', yellow: '#f2c94c', red: '#e5484d', white: '#ffffff' };
const F = 'Fira Sans, system-ui, sans-serif';
const PINK = '#f6d3dc', PINK2 = '#e9a9ba';

const Card: React.FC<{ w: number; stamp?: boolean; hi?: boolean; rot?: number }> = ({ w, stamp, hi, rot = -6 }) => (
  <svg width={w} height={w * 0.66} viewBox="0 0 440 290" style={{ transform: `rotate(${rot}deg)` }}>
    <rect x="10" y="10" width="420" height="264" rx="22" fill={PINK} stroke={C.navy} strokeWidth="12" />
    <rect x="32" y="30" width="60" height="40" rx="6" fill={C.navy} /><text x="62" y="60" textAnchor="middle" fill={C.yellow} style={{ font: `900 26px ${F}` }}>D</text>
    <text x="110" y="60" fill={C.navy} style={{ font: `900 24px ${F}`, letterSpacing: 2 }}>FÜHRERSCHEIN</text>
    <rect x="32" y="90" width="100" height="130" rx="10" fill={PINK2} />
    <circle cx="82" cy="138" r="26" fill={C.yellow} /><path d="M44 220 a38 38 0 0 1 76 0 z" fill={C.yellow} />
    {[['1.', 102], ['2.', 130], ['3.', 158], ['4a.', 186], ['5.', 214]].map(([l, yy], i) => (
      <g key={i}>
        {hi && l === '4a.' && <rect x="146" y={(yy as number) - 24} width="270" height="34" rx="8" fill={C.yellow} stroke={C.red} strokeWidth="5" />}
        <text x="150" y={yy as number} fill={C.navy} style={{ font: `900 20px ${F}` }}>{l}</text>
        <rect x="196" y={(yy as number) - 14} width={[180, 150, 170, 120, 190][i]} height="12" rx="6" fill={C.navy} opacity="0.35" />
      </g>
    ))}
    {stamp && <g transform="translate(230 160) rotate(-14)">
      <rect x="-190" y="-46" width="380" height="92" rx="14" fill="none" stroke={C.red} strokeWidth="12" />
      <text x="0" y="20" textAnchor="middle" fill={C.red} style={{ font: `900 56px ${F}`, letterSpacing: 4 }}>UNGÜLTIG</text>
    </g>}
  </svg>
);

export const ThumbFsA: React.FC = () => (
  <AbsoluteFill style={{ background: C.bone, fontFamily: F, color: C.navy }}>
    <div style={{ position: 'absolute', left: 60, top: 60, fontWeight: 900, fontSize: 104, lineHeight: 0.95, letterSpacing: '-0.04em' }}>Führerschein<br />von 2002<br />bis 2004?</div>
    <div style={{ position: 'absolute', left: 60, bottom: 60, background: C.red, color: C.white, fontWeight: 900, fontSize: 58, padding: '12px 30px', borderRadius: 18 }}>Bis 19.1. tauschen</div>
    <div style={{ position: 'absolute', right: 40, top: 150 }}><Card w={560} stamp /></div>
  </AbsoluteFill>
);

export const ThumbFsB: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy, fontFamily: F, color: C.white }}>
    <div style={{ position: 'absolute', left: 56, top: 40, fontWeight: 900, fontSize: 200, lineHeight: 0.9, letterSpacing: '-0.05em', color: C.red }}>19.1.</div>
    <div style={{ position: 'absolute', left: 60, top: 260, fontWeight: 900, fontSize: 92, lineHeight: 1.0, letterSpacing: '-0.03em' }}>Führerschein<br /><span style={{ color: C.yellow }}>ungültig?</span></div>
    <div style={{ position: 'absolute', left: 60, bottom: 50, fontWeight: 700, fontSize: 40, color: C.light }}>Karten von 2002, 2003, 2004</div>
    <div style={{ position: 'absolute', right: 30, top: 170 }}><Card w={560} rot={6} /></div>
  </AbsoluteFill>
);

export const ThumbFsC: React.FC = () => (
  <AbsoluteFill style={{ background: C.yellow, fontFamily: F, color: C.navy }}>
    <div style={{ position: 'absolute', left: 60, top: 60, fontWeight: 900, fontSize: 96, lineHeight: 0.95, letterSpacing: '-0.04em' }}>Schau hier<br />nach!</div>
    <div style={{ position: 'absolute', left: 60, top: 300, fontWeight: 900, fontSize: 56, lineHeight: 1.05 }}>Steht da<br />2002 bis 2004?</div>
    <div style={{ position: 'absolute', left: 60, bottom: 54, background: C.navy, color: C.yellow, fontWeight: 900, fontSize: 48, padding: '10px 26px', borderRadius: 16 }}>Umtausch bis 19.1.2027</div>
    <div style={{ position: 'absolute', right: 30, top: 140 }}><Card w={620} hi rot={-3} /></div>
  </AbsoluteFill>
);
