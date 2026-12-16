import React from 'react';
import { AbsoluteFill } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';

const C = { navy: '#0e2750', ink: '#0b1d3d', yellow: '#f2c94c', red: '#e5484d', green: '#66d2bf', white: '#ffffff', bone: '#f4efe6', light: '#8a9bbd' };
const F = 'Fira Sans, system-ui, sans-serif';
const big = (size: number, color: string): React.CSSProperties => ({ color, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: '-0.04em' });

// A: the year as the picture. "2027" huge, "Das ändert sich" in a pill, arrows up for prices and pay.
export const ThumbA: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy, fontFamily: F }}>
    <div style={{ position: 'absolute', left: 60, top: 70 }}>
      <div style={{ display: 'inline-block', background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 84, padding: '8px 30px', borderRadius: 20, transform: 'rotate(-2deg)' }}>Das ändert sich</div>
      <div style={{ ...big(330, C.white), marginTop: 10 }}>2027</div>
    </div>
    <svg style={{ position: 'absolute', left: 820, top: 90 }} width="420" height="560" viewBox="0 0 420 560">
      <g>
        <rect x="20" y="40" width="380" height="140" rx="30" fill={C.white} stroke={C.ink} strokeWidth="12" />
        <text x="50" y="135" fill={C.navy} style={{ font: `900 68px ${F}` }}>Lohn</text>
        <path d="M330 150 V70 M300 100 L330 66 L360 100" stroke={C.green} strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(0 200)">
        <rect x="20" y="40" width="380" height="140" rx="30" fill={C.white} stroke={C.ink} strokeWidth="12" />
        <text x="50" y="135" fill={C.navy} style={{ font: `900 68px ${F}` }}>Ticket</text>
        <path d="M330 150 V70 M300 100 L330 66 L360 100" stroke={C.red} strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <circle cx="80" cy="480" r="70" fill={C.yellow} stroke={C.ink} strokeWidth="12" />
      <text x="80" y="506" textAnchor="middle" fill={C.navy} style={{ font: `900 76px ${F}` }}>€</text>
    </svg>
  </AbsoluteFill>
);

// B: the warning. A phone with the cancelled ticket and a red "!" badge. "Bahn-Abo weg?" plus the date.
export const ThumbB: React.FC<{ more?: boolean }> = ({ more }) => (
  <AbsoluteFill style={{ background: C.bone, fontFamily: F }}>
    <div style={{ position: 'absolute', left: 60, top: more ? 60 : 110 }}>
      <div style={{ ...big(more ? 180 : 200, C.red) }}>31.12.</div>
      <div style={{ ...big(more ? 135 : 150, C.navy), marginTop: 18 }}>Bahn-Abo<br />weg?</div>
      {more && <div style={{ display: 'inline-block', marginTop: 34, background: C.navy, color: C.yellow, fontWeight: 900, fontSize: 60, padding: '10px 30px', borderRadius: 20 }}>+ 5 weitere Änderungen</div>}
    </div>
    <svg style={{ position: 'absolute', left: 800, top: 40 }} width="440" height="640" viewBox="0 0 440 640">
      <rect x="70" y="30" width="300" height="580" rx="48" fill={C.white} stroke={C.ink} strokeWidth="16" transform="rotate(6 220 320)" />
      <g transform="rotate(6 220 320)">
        <rect x="110" y="110" width="220" height="120" rx="18" fill={C.yellow} />
        <line x1="130" y1="150" x2="310" y2="150" stroke={C.navy} strokeWidth="8" strokeDasharray="12 9" />
        <rect x="135" y="180" width="110" height="22" rx="10" fill={C.navy} />
        <line x1="100" y1="100" x2="340" y2="240" stroke={C.red} strokeWidth="18" strokeLinecap="round" />
        <rect x="105" y="290" width="230" height="70" rx="16" fill="#fde3e3" />
        <text x="220" y="336" textAnchor="middle" fill={C.red} style={{ font: `900 30px ${F}` }}>Gekündigt</text>
        <rect x="105" y="470" width="230" height="80" rx="40" fill={C.green} />
        <text x="220" y="522" textAnchor="middle" fill={C.navy} style={{ font: `900 30px ${F}` }}>Reaktivieren</text>
      </g>
      <circle cx="350" cy="80" r="62" fill={C.red} stroke={C.white} strokeWidth="10" />
      <text x="350" y="110" textAnchor="middle" fill={C.white} style={{ font: `900 90px ${F}` }}>!</text>
    </svg>
  </AbsoluteFill>
);

// C: money. A payslip with the new hourly wage, the words "Mehr Lohn ab Januar".
export const ThumbC: React.FC = () => (
  <AbsoluteFill style={{ background: C.yellow, fontFamily: F }}>
    <div style={{ position: 'absolute', left: 60, top: 120 }}>
      <div style={{ ...big(150, C.navy) }}>Mehr Lohn</div>
      <div style={{ display: 'inline-block', marginTop: 30, background: C.navy, color: C.yellow, fontWeight: 900, fontSize: 96, padding: '10px 34px', borderRadius: 22 }}>ab Januar</div>
    </div>
    <svg style={{ position: 'absolute', left: 820, top: 60 }} width="420" height="600" viewBox="0 0 420 600">
      <g transform="rotate(5 210 300)">
        <rect x="30" y="20" width="360" height="520" rx="26" fill={C.white} stroke={C.ink} strokeWidth="14" />
        <text x="65" y="95" fill={C.navy} style={{ font: `900 40px ${F}` }}>Lohnabrechnung</text>
        {[140, 180, 220].map((y, i) => <rect key={i} x="65" y={y} width={[260, 210, 150][i]} height="16" rx="8" fill="#d9d2c4" />)}
        <rect x="50" y="280" width="320" height="110" rx="16" fill={C.yellow} />
        <text x="70" y="324" fill={C.navy} style={{ font: `700 30px ${F}` }}>pro Stunde</text>
        <text x="70" y="372" fill={C.navy} style={{ font: `900 58px ${F}` }}>14,60 €</text>
        {[430, 470].map((y, i) => <rect key={i} x="65" y={y} width={[230, 170][i]} height="16" rx="8" fill="#d9d2c4" />)}
      </g>
      <circle cx="350" cy="520" r="62" fill={C.green} stroke={C.ink} strokeWidth="12" />
      <path d="M350 555 V490 M325 512 L350 484 L375 512" stroke={C.ink} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </AbsoluteFill>
);

export const ThumbB2: React.FC = () => <ThumbB more />;
