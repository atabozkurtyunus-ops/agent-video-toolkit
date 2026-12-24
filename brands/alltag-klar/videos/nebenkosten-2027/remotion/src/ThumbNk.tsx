import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';

// Covers for "Nebenkostenabrechnung prüfen" (1280 x 720), photo look: Lena on the right, few big words on the left.
const C = { navy: '#0e2750', yellow: '#f2c94c', red: '#c4202b', white: '#ffffff', wine: '#4a1420', teal: '#0c3f41' };
const F = 'Fira Sans, system-ui, sans-serif';
const Photo: React.FC<{ src: string; y: number; w?: number }> = ({ src, y, w = 600 }) => (
  <div style={{ position: 'absolute', right: 0, top: 0, width: w, height: 720, overflow: 'hidden' }}><Img src={staticFile(`thumb/${src}.png`)} style={{ position: 'absolute', width: w, height: w * 16 / 9, top: -y }} /></div>
);
const Big: React.FC<{ size: number; top?: number; children: React.ReactNode; color?: string }> = ({ size, top = 50, children, color = C.white }) => <div style={{ position: 'absolute', left: 50, top, font: `900 ${size}px/0.98 ${F}`, letterSpacing: '-0.04em', color, whiteSpace: 'nowrap' }}>{children}</div>;
const Pill: React.FC<{ bg: string; color: string; children: React.ReactNode }> = ({ bg, color, children }) => <div style={{ position: 'absolute', left: 50, bottom: 48, background: bg, color, font: `900 56px/1 ${F}`, padding: '20px 30px', borderRadius: 18 }}>{children}</div>;

export const ThumbNkA: React.FC = () => (
  <AbsoluteFill style={{ background: C.wine }}><Photo src="ueber" y={150} />
    <Big size={114}>Das darf<br /><span style={{ color: C.yellow }}>nicht</span> auf die<br />Rechnung!</Big><Pill bg={C.white} color={C.red}>Nebenkosten</Pill></AbsoluteFill>
);
export const ThumbNkB: React.FC = () => (
  <AbsoluteFill style={{ background: C.teal }}><Photo src="froh" y={150} />
    <Big size={120}>Oft nichts<br /><span style={{ color: C.yellow }}>nachzahlen!</span></Big>
    <div style={{ position: 'absolute', left: 54, top: 370, font: `700 58px/1.12 ${F}`, color: C.white }}>Brief zu spät?</div><Pill bg={C.yellow} color={C.navy}>Nebenkosten 2025</Pill></AbsoluteFill>
);
export const ThumbNkC: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy }}><Photo src="nk_b_rechner" y={150} />
    <Big size={290} top={10} color={C.yellow}>5</Big><Big size={130} top={110}><span style={{ marginLeft: 180 }}>Fehler</span></Big><Big size={104} top={330}>kosten dich<br />Geld</Big><Pill bg={C.red} color={C.white}>Nebenkosten</Pill></AbsoluteFill>
);
