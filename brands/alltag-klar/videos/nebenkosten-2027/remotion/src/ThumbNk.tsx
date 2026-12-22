import React from 'react';
import { AbsoluteFill } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import { NkView } from './artNk';

// Covers for "Nebenkostenabrechnung prüfen" (1280 x 720).
const C = { navy: '#0e2750', light: '#b9c5dc', bone: '#f4efe6', yellow: '#f2c94c', red: '#e5484d', green: '#66d2bf', white: '#ffffff' };
const F = 'Fira Sans, system-ui, sans-serif';
const Bill: React.FC<{ rot: number; bad: string[]; stamp?: string; w?: number }> = ({ rot, bad, stamp, w = 540 }) => (
  <svg width={w} height={w * 1.16} viewBox="0 0 500 580" style={{ transform: `rotate(${rot}deg)`, overflow: 'visible' }}>
    <rect x="10" y="10" width="480" height="560" rx="26" fill={C.white} stroke={C.navy} strokeWidth="14" />
    <path d="M10 116 V36 a26 26 0 0 1 26 -26 h428 a26 26 0 0 1 26 26 v80 z" fill={C.green} stroke={C.navy} strokeWidth="14" />
    <text x="40" y="84" fill={C.navy} style={{ font: `900 56px ${F}` }}>Nebenkosten</text>
    {[0, 1, 2, 3].map((i) => { const y = 150 + i * 100; const t = bad[i]; return t ? <g key={i}><rect x="30" y={y} width="440" height="80" rx="14" fill={C.red} /><text x="50" y={y + 57} fill={C.white} style={{ font: `900 48px ${F}` }}>{t}</text></g> : <g key={i}><rect x="44" y={y + 30} width="240" height="20" rx="10" fill="#d9d2c4" /><rect x="380" y={y + 30} width="76" height="20" rx="10" fill="#d9d2c4" /></g>; })}
    {stamp && <g transform="translate(250 360) rotate(-14)"><rect x="-225" y="-68" width="450" height="136" rx="20" fill={C.white} stroke={C.red} strokeWidth="16" /><text x="0" y="32" textAnchor="middle" fill={C.red} style={{ font: `900 92px ${F}` }}>{stamp}</text></g>}
  </svg>
);
export const ThumbNkA: React.FC = () => (
  <AbsoluteFill style={{ background: C.yellow, fontFamily: F, color: C.navy }}>
    <div style={{ position: 'absolute', left: 56, top: 56, fontWeight: 900, fontSize: 122, lineHeight: 0.95, letterSpacing: '-0.04em' }}>Das darf<br />hier nicht<br />stehen!</div>
    <div style={{ position: 'absolute', left: 56, bottom: 54, background: C.navy, color: C.yellow, fontWeight: 900, fontSize: 54, padding: '12px 28px', borderRadius: 18 }}>Abrechnung prüfen</div>
    <div style={{ position: 'absolute', right: 40, top: 40 }}><Bill rot={4} bad={['', 'Verwaltung', 'Reparatur', 'Kabel-TV']} /></div>
  </AbsoluteFill>
);
export const ThumbNkB: React.FC = () => (
  <AbsoluteFill style={{ background: '#5c1a2b', fontFamily: F, color: C.white }}>
    <div style={{ position: 'absolute', left: 56, top: 56, fontWeight: 900, fontSize: 112, lineHeight: 0.95, letterSpacing: '-0.04em' }}>Oft nichts<br /><span style={{ color: C.yellow }}>nachzahlen!</span></div>
    <div style={{ position: 'absolute', left: 60, top: 350, fontWeight: 900, fontSize: 62, lineHeight: 1.08 }}>Wann kam<br />dein Brief?</div>
    <div style={{ position: 'absolute', left: 60, bottom: 54, fontWeight: 700, fontSize: 44, color: '#f1d3da' }}>Abrechnung für 2025</div>
    <div style={{ position: 'absolute', right: 50, top: 40 }}><Bill rot={5} bad={[]} stamp="ZU SPÄT" /></div>
  </AbsoluteFill>
);
export const ThumbNkC: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy, fontFamily: F, color: C.white }}>
    <div style={{ position: 'absolute', left: 50, top: 6, fontWeight: 900, fontSize: 300, lineHeight: 0.95, letterSpacing: '-0.05em', color: C.yellow }}>5</div>
    <div style={{ position: 'absolute', left: 240, top: 92, fontWeight: 900, fontSize: 130, lineHeight: 1, letterSpacing: '-0.04em' }}>Fehler</div>
    <div style={{ position: 'absolute', left: 56, top: 320, fontWeight: 900, fontSize: 84, lineHeight: 1.02, letterSpacing: '-0.03em' }}>kosten Mieter<br />viel Geld</div>
    <div style={{ position: 'absolute', left: 56, bottom: 54, background: C.red, fontWeight: 900, fontSize: 52, padding: '10px 28px', borderRadius: 18 }}>Abrechnung prüfen</div>
    <div style={{ position: 'absolute', right: 40, top: 60, width: 560, height: 600, background: C.bone, borderRadius: 56, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div style={{ transform: 'scale(0.88)' }}><NkView m="penline" f={60} /></div></div>
  </AbsoluteFill>
);
