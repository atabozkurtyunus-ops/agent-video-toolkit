import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import '@fontsource/fira-sans/900.css';

// Covers of the electricity film (1280 x 720): brand blue, one headline, one badge. A shows the contract, B shows Lena.
const F = 'Fira Sans, system-ui, sans-serif';
const Cover: React.FC<{ img: string; h: number; x: number; y: number; size: number; pill: string; split: number; mark?: boolean; children: React.ReactNode }> = ({ img, h, x, y, size, pill, split, mark, children }) => (
  <AbsoluteFill style={{ background: '#0e2750' }}>
    <div style={{ position: 'absolute', left: split, top: 0, right: 0, height: 720, overflow: 'hidden' }}>
      <Img src={staticFile(`img/${img}.png`)} style={{ position: 'absolute', height: h, width: h * 16 / 9, left: -x, top: -y, maxWidth: 'none' }} />
      {mark && <div style={{ position: 'absolute', left: 262, top: 492, width: 350, height: 34, background: '#ffd21f', mixBlendMode: 'multiply', transform: 'rotate(-21deg)', transformOrigin: '0 50%', borderRadius: 6 }} />}
    </div>
    <div style={{ position: 'absolute', left: 50, top: 50, font: `900 ${size}px/0.98 ${F}`, letterSpacing: '-0.04em', color: '#fff', whiteSpace: 'nowrap' }}>{children}</div>
    <div style={{ position: 'absolute', left: 50, bottom: 48, background: '#c4202b', color: '#fff', font: `900 56px/1 ${F}`, padding: '20px 30px', borderRadius: 18 }}>{pill}</div>
  </AbsoluteFill>
);
const Y: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: '#f2c94c' }}>{children}</span>;
export const CoverA: React.FC = () => <Cover img="vertrag" h={830} x={440} y={60} size={128} pill="Stromvertrag" split={620} mark>Steht das<br /><Y>bei dir?</Y></Cover>;
export const CoverB: React.FC = () => <Cover img="zaehler" h={900} x={500} y={66} size={112} pill="Stromvertrag" split={610}>Nicht jeder<br /><Y>spart!</Y></Cover>;
