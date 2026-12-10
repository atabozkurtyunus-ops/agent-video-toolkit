import React from 'react';
import { AbsoluteFill } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';

const C = { navy: '#0e2750', yellow: '#f2c94c', red: '#e5484d', white: '#ffffff', mid: '#334a73' };
const F = 'Fira Sans, system-ui, sans-serif';

// 1280x720. Text left, one object right, bottom-right corner kept free for the duration badge.
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy, fontFamily: F }}>
    <div style={{ position: 'absolute', left: 70, top: 120 }}>
      <div style={{ color: C.white, fontWeight: 900, fontSize: 190, lineHeight: 0.92, letterSpacing: '-0.04em' }}>AB<br />JANUAR</div>
      <div style={{ display: 'inline-block', marginTop: 34, background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 58, padding: '10px 28px', borderRadius: 18 }}>6 Änderungen</div>
      <div style={{ marginTop: 22, color: '#8a9bbd', fontWeight: 700, fontSize: 34 }}>für dein Geld</div>
    </div>
    <svg style={{ position: 'absolute', left: 760, top: 70 }} width="470" height="520" viewBox="0 0 460 520">
      <rect x="30" y="60" width="400" height="400" rx="44" fill={C.white} stroke="#0b1d3d" strokeWidth="16" transform="rotate(5 230 260)" />
      <g transform="rotate(5 230 260)">
        <path d="M30 104 a44 44 0 0 1 44 -44 h312 a44 44 0 0 1 44 44 v60 h-400 z" fill={C.red} />
        <line x1="130" y1="26" x2="130" y2="96" stroke="#0b1d3d" strokeWidth="24" strokeLinecap="round" />
        <line x1="330" y1="26" x2="330" y2="96" stroke="#0b1d3d" strokeWidth="24" strokeLinecap="round" />
        <text x="230" y="146" textAnchor="middle" fill={C.white} style={{ font: `900 60px ${F}`, letterSpacing: 6 }}>JANUAR</text>
        <text x="230" y="400" textAnchor="middle" fill={C.navy} style={{ font: `900 230px ${F}` }}>1</text>
      </g>
      <circle cx="80" cy="430" r="78" fill={C.yellow} stroke="#0b1d3d" strokeWidth="12" />
      <text x="80" y="456" textAnchor="middle" fill={C.navy} style={{ font: `900 80px ${F}` }}>€</text>
    </svg>
  </AbsoluteFill>
);
