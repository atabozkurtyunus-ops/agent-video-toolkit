import React from 'react';
import { AbsoluteFill, Img, getStaticFiles, staticFile } from 'remotion';
import '@fontsource/fira-sans/900.css';

// Covers (1280 x 720): brand blue, one headline, one badge. A grey block stands in until the picture arrives.
const have = new Set(getStaticFiles().map((x) => x.name));
const F = 'Fira Sans, system-ui, sans-serif';
const Cover: React.FC<{ img: string; h: number; x: number; y: number; size: number; pill: string; split: number; mark?: boolean; children: React.ReactNode }> = ({ img, h, x, y, size, pill, split, mark, children }) => (
  <AbsoluteFill style={{ background: '#0e2750' }}>
    <div style={{ position: 'absolute', left: split, top: 0, right: 0, height: 720, overflow: 'hidden' }}>
      {have.has(`img/${img}.png`) ? <Img src={staticFile(`img/${img}.png`)} style={{ position: 'absolute', height: h, width: h * 16 / 9, left: -x, top: -y, maxWidth: 'none' }} /> : <div style={{ position: 'absolute', inset: 0, background: '#5a6680' }} />}
      {mark && <div style={{ position: 'absolute', left: 262, top: 492, width: 350, height: 34, background: '#ffd21f', mixBlendMode: 'multiply', transform: 'rotate(-21deg)', transformOrigin: '0 50%', borderRadius: 6 }} />}
    </div>
    <div style={{ position: 'absolute', left: 50, top: 50, font: `900 ${size}px/0.98 ${F}`, letterSpacing: '-0.04em', color: '#fff', whiteSpace: 'nowrap' }}>{children}</div>
    <div style={{ position: 'absolute', left: 50, bottom: 48, background: '#c4202b', color: '#fff', font: `900 56px/1 ${F}`, padding: '20px 30px', borderRadius: 18 }}>{pill}</div>
  </AbsoluteFill>
);
const Y: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: '#f2c94c' }}>{children}</span>;
export const CoverA: React.FC = () => <Cover img="f29" h={760} x={515} y={10} size={138} pill="Frühstart-Rente" split={665}>Enkel geht<br /><Y>leer aus?</Y></Cover>;
export const CoverB: React.FC = () => <Cover img="f26" h={760} x={320} y={10} size={124} pill="Frühstart-Rente" split={640}>Heute<br /><Y>unter-<br />schreiben?</Y></Cover>;
