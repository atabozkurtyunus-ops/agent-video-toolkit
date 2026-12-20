import React from 'react';
import { interpolate, spring } from 'remotion';

// Flat everyday objects in the brand colours, drawn in code. Each takes the frame since its beat began.
const C = { navy: '#0e2750', mid: '#334a73', light: '#8a9bbd', bone: '#f4efe6', yellow: '#f2c94c', red: '#e5484d', green: '#66d2bf', white: '#ffffff', paper: '#ffffff', line: '#d9d2c4' };
const F = 'Fira Sans, system-ui, sans-serif';
const sp = (f: number, d = 14) => spring({ frame: f, fps: 30, config: { damping: d, stiffness: 140 } });
const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

export type Art =
  | { a: 'ticket'; price: string; old?: string; name?: string }
  | { a: 'phone'; button: string; status?: string; tapAt?: number }
  | { a: 'calendar'; day: string; month: string; tone?: 'red' | 'navy'; cross?: boolean }
  | { a: 'payslip'; label: string; value: string }
  | { a: 'wallet'; amount: string }
  | { a: 'card'; value: string }
  | { a: 'switch' }
  | { a: 'house' }
  | { a: 'letter'; label: string; stamp?: string }
  | { a: 'piggy'; coin: string }
  | { a: 'child'; coin: string }
  | { a: 'weekend' }
  | { a: 'mailbox' }
  | { a: 'list'; dates: string[] }
  | { a: 'smile' }
  | { a: 'jar'; to: number; label?: string; frames?: number }
  | { a: 'grow'; from: number; to: number }
  | { a: 'swap'; old: string; now: string }
  | { a: 'wave'; label: string }
  | { a: 'talk' };

const lines2 = (t: string) => t.split('\n').map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l}</React.Fragment>);

const Stage: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const e = sp(f, 16);
  const bob = Math.sin(f / 22) * 10, tilt = Math.sin(f / 37) * 1.5; // a slow idle float, so a held picture still breathes
  return <div style={{ position: 'absolute', right: 120, top: 150, width: 700, height: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - e) * 40 + bob}px) rotate(${tilt}deg) scale(${0.84 + 0.06 * e})`, opacity: e }}>{children}</div>;
};

const Calendar: React.FC<{ day: string; month: string; tone?: 'red' | 'navy'; cross?: boolean; f: number; size?: number }> = ({ day, month, tone = 'red', cross, f, size = 460 }) => (
  <svg width={size} height={size} viewBox="0 0 460 460">
    <rect x="30" y="60" width="400" height="370" rx="44" fill={C.white} stroke={C.navy} strokeWidth="14" />
    <path d="M30 104 a44 44 0 0 1 44 -44 h312 a44 44 0 0 1 44 44 v56 h-400 z" fill={tone === 'red' ? C.red : C.navy} />
    <line x1="130" y1="30" x2="130" y2="96" stroke={C.navy} strokeWidth="22" strokeLinecap="round" />
    <line x1="330" y1="30" x2="330" y2="96" stroke={C.navy} strokeWidth="22" strokeLinecap="round" />
    <text x="230" y="140" textAnchor="middle" fill={C.white} style={{ font: `900 52px ${F}`, letterSpacing: 4 }}>{month}</text>
    <text x="230" y="350" textAnchor="middle" fill={C.navy} style={{ font: `900 ${day.length > 2 ? 120 : 170}px ${F}` }}>{day}</text>
    {cross && <path d="M110 200 L350 400 M350 200 L110 400" stroke={C.red} strokeWidth="16" strokeLinecap="round" opacity={0.7}
      strokeDasharray="320" strokeDashoffset={interpolate(f, [10, 26], [320, 0], cl)} />}
  </svg>
);

export const ArtView: React.FC<{ art: Art; f: number }> = ({ art, f }) => {
  switch (art.a) {
    case 'ticket': {
      const flip = sp(f - 20);
      return (
        <Stage f={f}>
          <div style={{ width: 620, height: 360, background: C.yellow, borderRadius: 36, position: 'relative', transform: 'rotate(-6deg)', boxShadow: `inset 0 0 0 12px ${C.navy}` }}>
            <div style={{ position: 'absolute', left: -36, top: 144, width: 72, height: 72, borderRadius: 36, background: C.bone }} />
            <div style={{ position: 'absolute', right: -36, top: 144, width: 72, height: 72, borderRadius: 36, background: C.bone }} />
            <div style={{ position: 'absolute', left: 70, top: 56, font: `900 44px ${F}`, color: C.navy, letterSpacing: 2 }}>MONATSTICKET</div>
            <div style={{ position: 'absolute', left: 70, top: 112, width: 470, borderTop: `8px dashed ${C.navy}` }} />
            {art.name && <div style={{ position: 'absolute', left: 70, top: 136, font: `700 40px ${F}`, color: C.navy }}>{art.name}</div>}
            {art.name && <div style={{ position: 'absolute', left: 70, top: 186, font: `700 28px ${F}`, color: C.mid }}>Gültig ab Januar</div>}
            {art.old && <div style={{ position: 'absolute', left: 70, top: 150, font: `700 56px ${F}`, color: C.mid, opacity: 1 - flip * 0.6, textDecoration: flip > 0.5 ? 'line-through' : 'none', textDecorationColor: C.red }}>{art.old}</div>}
            <div style={{ position: 'absolute', left: 70, top: 210, font: `900 110px ${F}`, color: C.navy, opacity: art.old ? flip : 1, transform: `translateY(${(1 - (art.old ? flip : 1)) * 20}px)` }}>{art.price}</div>
          </div>
        </Stage>
      );
    }
    case 'phone': {
      const tap = art.tapAt ?? 30; const pressed = f >= tap;
      const ring = interpolate(f, [tap, tap + 18], [0, 1], cl);
      return (
        <Stage f={f}>
          <div style={{ width: 360, height: 680, borderRadius: 56, background: C.navy, padding: 22, boxSizing: 'border-box' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 38, background: C.white, position: 'relative', overflow: 'hidden', fontFamily: F }}>
              <div style={{ height: 90, background: C.bone, display: 'flex', alignItems: 'center', padding: '0 28px', font: `900 30px ${F}`, color: C.navy }}>{art.button === 'Abonnieren' ? 'Kanal' : 'Mein Abo'}</div>
              {art.status && <div style={{ margin: '40px 28px 0', padding: '18px 20px', borderRadius: 18, background: '#fde8e8', color: C.red, font: `700 28px ${F}`, lineHeight: 1.2 }}>{art.status}</div>}
              <div style={{ position: 'absolute', left: 28, right: 28, bottom: 70, height: 96, borderRadius: 48, background: pressed ? C.green : C.yellow, color: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `900 30px ${F}`, transform: `scale(${pressed ? 0.96 + 0.04 * sp(f - tap - 4) : 1})` }}>{art.button}</div>
              {pressed && <div style={{ position: 'absolute', left: 150 - 60 * ring, bottom: 118 - 60 * ring, width: 40 + 120 * ring, height: 40 + 120 * ring, borderRadius: 999, border: `6px solid ${C.navy}`, opacity: 1 - ring }} />}
            </div>
          </div>
        </Stage>
      );
    }
    case 'calendar':
      return <Stage f={f}><div style={{ transform: `scale(${1 + 0.12 * sp(f - 6, 10) - 0.06 * sp(f - 30, 20)})` }}><Calendar day={art.day} month={art.month} tone={art.tone} cross={art.cross} f={f} /></div></Stage>;
    case 'weekend': {
      const arrow = interpolate(f, [14, 28], [0, 1], cl);
      return (
        <Stage f={f}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Calendar day="31" month="SA JULI" cross f={f} size={300} />
            <svg width="90" height="80"><path d={`M5 40 H${5 + 70 * arrow}`} stroke={C.navy} strokeWidth="12" strokeLinecap="round" />{arrow > 0.9 && <path d="M55 15 L80 40 L55 65" stroke={C.navy} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />}</svg>
            <div style={{ opacity: interpolate(f, [24, 34], [0, 1], cl), transform: `scale(${0.8 + 0.2 * sp(f - 24, 12)})` }}><Calendar day="2" month="MO AUG" tone="navy" f={f} size={300} /></div>
          </div>
        </Stage>
      );
    }
    case 'payslip': {
      const hi = interpolate(f, [24, 40], [0, 1], cl);
      return (
        <Stage f={f}>
          <div style={{ width: 520, height: 640, background: C.paper, borderRadius: 20, boxShadow: `0 0 0 6px ${C.navy}`, padding: '48px 46px', boxSizing: 'border-box', fontFamily: F, transform: 'rotate(3deg)' }}>
            <div style={{ font: `900 38px ${F}`, color: C.navy }}>Lohnabrechnung</div>
            <div style={{ font: `700 26px ${F}`, color: C.light, marginTop: 6 }}>Januar 2027</div>
            {[0, 1, 2].map((i) => <div key={i} style={{ height: 18, borderRadius: 9, background: C.line, marginTop: 34, width: `${90 - i * 18}%` }} />)}
            <div style={{ marginTop: 44, position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', padding: '14px 10px' }}>
              <div style={{ position: 'absolute', inset: 0, background: C.yellow, borderRadius: 10, transform: `scaleX(${hi})`, transformOrigin: 'left' }} />
              <span style={{ position: 'relative', font: `700 32px ${F}`, color: C.navy }}>{art.label}</span>
              <span style={{ position: 'relative', font: `900 44px ${F}`, color: C.navy }}>{art.value}</span>
            </div>
            {[0, 1].map((i) => <div key={i} style={{ height: 18, borderRadius: 9, background: C.line, marginTop: 34, width: `${70 + i * 15}%` }} />)}
          </div>
        </Stage>
      );
    }
    case 'wallet': {
      const coin = sp(f - 18, 10);
      return (
        <Stage f={f}>
          <svg width="560" height="480" viewBox="0 0 560 480">
            <g transform={`translate(0 ${(1 - coin) * -160})`} opacity={coin}>
              <circle cx="380" cy="110" r="92" fill={C.yellow} stroke={C.navy} strokeWidth="12" />
              <text x="380" y="132" textAnchor="middle" style={{ font: `900 58px ${F}` }} fill={C.navy}>€</text>
            </g>
            <rect x="40" y="170" width="460" height="280" rx="40" fill={C.navy} />
            <rect x="330" y="250" width="200" height="120" rx="30" fill={C.mid} />
            <circle cx="390" cy="310" r="20" fill={C.yellow} />
          </svg>
          <div style={{ position: 'absolute', left: 120, top: 470, font: `900 76px ${F}`, color: C.white }}>{art.amount}</div>
        </Stage>
      );
    }
    case 'card':
      return (
        <Stage f={f}>
          <div style={{ width: 600, height: 380, borderRadius: 36, background: C.white, boxShadow: `0 0 0 10px ${C.navy}`, position: 'relative', fontFamily: F, transform: 'rotate(-4deg)' }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 100, background: C.green, borderRadius: '36px 36px 0 0' }} />
            <div style={{ position: 'absolute', left: 40, top: 26, font: `900 40px ${F}`, color: C.navy }}>Krankenkasse</div>
            <div style={{ position: 'absolute', left: 40, top: 140, width: 90, height: 70, borderRadius: 12, background: C.yellow }} />
            <div style={{ position: 'absolute', left: 40, top: 250, font: `700 30px ${F}`, color: C.mid }}>Zusatzbeitrag</div>
            <div style={{ position: 'absolute', right: 40, top: 220, font: `900 100px ${F}`, color: C.navy }}>{art.value}</div>
          </div>
        </Stage>
      );
    case 'switch': {
      const m = interpolate(f, [20, 50], [0, 1], cl);
      const mini = (label: string, bg: string, o: number) => (
        <div style={{ width: 260, height: 170, borderRadius: 24, background: C.white, boxShadow: `0 0 0 8px ${C.navy}`, overflow: 'hidden', opacity: o, fontFamily: F }}>
          <div style={{ height: 52, background: bg }} /><div style={{ padding: '22px 20px', font: `900 34px ${F}`, color: C.navy }}>{label}</div>
        </div>
      );
      return (
        <Stage f={f}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {mini('alte Kasse', C.light, 1 - 0.5 * m)}
            <svg width="120" height="80"><path d={`M5 40 H${5 + 90 * m}`} stroke={C.navy} strokeWidth="12" strokeLinecap="round" />{m > 0.9 && <path d="M75 12 L105 40 L75 68" stroke={C.navy} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />}</svg>
            {mini('neue Kasse', C.green, 0.3 + 0.7 * m)}
          </div>
        </Stage>
      );
    }
    case 'house':
      return (
        <Stage f={f}>
          <svg width="520" height="500" viewBox="0 0 520 500">
            <path d="M60 240 L260 70 L460 240" fill="none" stroke={C.navy} strokeWidth="26" strokeLinejoin="round" strokeLinecap="round" />
            <rect x="110" y="230" width="300" height="230" fill={C.yellow} stroke={C.navy} strokeWidth="18" />
            <rect x="225" y="330" width="70" height="130" fill={C.navy} />
            <rect x="140" y="270" width="60" height="60" fill={C.white} stroke={C.navy} strokeWidth="10" />
            <rect x="320" y="270" width="60" height="60" fill={C.white} stroke={C.navy} strokeWidth="10" />
          </svg>
        </Stage>
      );
    case 'letter': {
      const st = sp(f - 24, 9);
      return (
        <Stage f={f}>
          <div style={{ width: 500, height: 620, background: C.paper, borderRadius: 16, boxShadow: `0 0 0 6px ${C.navy}`, padding: 46, boxSizing: 'border-box', position: 'relative', transform: 'rotate(-3deg)', fontFamily: F }}>
            <div style={{ font: `900 40px ${F}`, color: C.navy }}>{art.label}</div>
            {[92, 80, 86, 60, 75, 88, 50].map((w, i) => <div key={i} style={{ height: 16, borderRadius: 8, background: C.line, marginTop: 30, width: `${w}%` }} />)}
            {art.stamp && <div style={{ position: 'absolute', right: 40, bottom: 50, width: 200, height: 200, borderRadius: 100, border: `10px solid ${C.red}`, color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', font: `900 34px ${F}`, transform: `rotate(-14deg) scale(${1.6 - 0.6 * st})`, opacity: st }}>{lines2(art.stamp)}</div>}
          </div>
        </Stage>
      );
    }
    case 'jar': {
      // Coins drop month by month into a jar; the level and the sum count up to `to`.
      const p = interpolate(f, [8, art.frames ?? 110], [0, 1], cl);
      const sum = Math.round(p * art.to / 10) * 10;
      const level = 330 * p;
      const drop = interpolate(f % 12, [0, 10], [0, 1], cl);
      return (
        <Stage f={f}>
          <svg width="650" height="700" viewBox="0 0 560 600">
            {p < 1 && <g transform={`translate(0 ${-120 + drop * 200})`} opacity={1 - drop * 0.7}><circle cx="280" cy="60" r="34" fill={C.yellow} stroke={C.navy} strokeWidth="8" /><text x="280" y="72" textAnchor="middle" fill={C.navy} style={{ font: `900 30px ${F}` }}>€</text></g>}
            <rect x="140" y="150" width="280" height="40" rx="12" fill={C.navy} />
            <path d="M150 190 h260 v330 a30 30 0 0 1 -30 30 h-200 a30 30 0 0 1 -30 -30 z" fill={C.white} stroke={C.navy} strokeWidth="14" />
            <clipPath id="jarclip"><path d="M157 197 h246 v323 a23 23 0 0 1 -23 23 h-200 a23 23 0 0 1 -23 -23 z" /></clipPath>
            <g clipPath="url(#jarclip)">
              <rect x="150" y={543 - level} width="260" height={level} fill={C.yellow} />
              {Array.from({ length: Math.floor(level / 26) }).map((_, i) => <line key={i} x1="160" x2="400" y1={540 - i * 26} y2={540 - i * 26} stroke="#e0b43a" strokeWidth="4" />)}
            </g>
            <text x="280" y="420" textAnchor="middle" fill={C.navy} style={{ font: `900 64px ${F}` }}>{sum.toLocaleString('de-DE')} €</text>
            {art.label && <text x="280" y="590" textAnchor="middle" fill={C.mid} style={{ font: `700 32px ${F}` }}>{art.label}</text>}
          </svg>
        </Stage>
      );
    }
    case 'grow': {
      // The child grows while the age counts from `from` to `to`.
      const p = interpolate(f, [10, 90], [0, 1], cl);
      const age = Math.round(art.from + (art.to - art.from) * p);
      const k = 0.6 + 0.4 * p;
      return (
        <Stage f={f}>
          <svg width="600" height="600" viewBox="0 0 600 600">
            <line x1="40" y1="560" x2="560" y2="560" stroke={C.navy} strokeWidth="10" strokeLinecap="round" />
            {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={470} x2={500} y1={560 - i * 110} y2={560 - i * 110} stroke={C.mid} strokeWidth="6" />)}
            <g transform={`translate(260 560) scale(${k}) translate(-260 -560)`}>
              <circle cx="260" cy="190" r="80" fill={C.yellow} stroke={C.navy} strokeWidth="14" />
              <path d="M140 560 v-170 a120 120 0 0 1 240 0 v170 z" fill={C.green} stroke={C.navy} strokeWidth="14" />
            </g>
            <rect x="380" y="30" width="200" height="110" rx="24" fill={C.navy} />
            <text x="480" y="108" textAnchor="middle" fill={C.yellow} style={{ font: `900 70px ${F}` }}>{age} J.</text>
          </svg>
        </Stage>
      );
    }
    case 'swap': {
      // The old contract slides away and is crossed out, the new one comes in.
      const out = interpolate(f, [14, 40], [0, 1], cl);
      const inn = sp(f - 34, 13);
      const doc = (x: number, y: number, label: string, tone: string) => (
        <g transform={`translate(${x} ${y})`}>
          <rect x="0" y="0" width="230" height="300" rx="20" fill={C.white} stroke={C.navy} strokeWidth="12" />
          <rect x="0" y="0" width="230" height="64" rx="20" fill={tone} /><rect x="0" y="40" width="230" height="24" fill={tone} />
          <text x="115" y="44" textAnchor="middle" fill={C.navy} style={{ font: `900 30px ${F}` }}>{label}</text>
          {[100, 140, 180, 220].map((yy, i) => <rect key={i} x="28" y={yy} width={[170, 130, 160, 100][i]} height="14" rx="7" fill={C.line} />)}
        </g>
      );
      return (
        <Stage f={f}>
          <svg width="640" height="560" viewBox="0 0 640 560">
            <g opacity={1 - out * 0.55} transform={`translate(${-out * 40} ${out * 30}) rotate(${-out * 8} 160 280)`}>
              {doc(40, 120, art.old, C.light)}
              <line x1="50" y1="140" x2="260" y2="410" stroke={C.red} strokeWidth="16" strokeLinecap="round" strokeDasharray="360" strokeDashoffset={360 * (1 - out)} />
            </g>
            <path d="M300 270 h50 M330 248 l24 22 l-24 22" stroke={C.navy} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={inn} />
            <g transform={`translate(${380 + (1 - inn) * 80} 90) scale(${0.85 + 0.15 * inn})`} opacity={inn}>{doc(0, 0, art.now, C.green)}</g>
          </svg>
        </Stage>
      );
    }
    case 'wave': {
      // A depot without guarantee: the line goes up and down while it draws.
      const p = interpolate(f, [6, 80], [0, 1], cl);
      const pts = [[40, 380], [110, 330], [170, 360], [230, 280], [290, 320], [350, 230], [410, 290], [470, 190], [530, 240], [580, 150]];
      const n = Math.max(2, Math.ceil(pts.length * p));
      const d = pts.slice(0, n).map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ');
      const last = pts[n - 1];
      return (
        <Stage f={f}>
          <svg width="620" height="520" viewBox="0 0 620 520">
            <line x1="40" y1="440" x2="590" y2="440" stroke={C.navy} strokeWidth="8" strokeLinecap="round" />
            <line x1="40" y1="440" x2="40" y2="90" stroke={C.navy} strokeWidth="8" strokeLinecap="round" />
            <path d={d} stroke={C.green} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={last[0]} cy={last[1]} r="16" fill={C.yellow} stroke={C.navy} strokeWidth="6" />
            <text x="320" y="500" textAnchor="middle" fill={C.mid} style={{ font: `700 34px ${F}` }}>{art.label}</text>
          </svg>
        </Stage>
      );
    }
    case 'talk': {
      // Two speech bubbles: a question, then advice.
      const a1 = sp(f - 4, 12), a2 = sp(f - 26, 12);
      return (
        <Stage f={f}>
          <svg width="600" height="520" viewBox="0 0 600 520">
            <g transform={`translate(40 60) scale(${a1})`} opacity={a1}>
              <path d="M0 30 a30 30 0 0 1 30 -30 h240 a30 30 0 0 1 30 30 v120 a30 30 0 0 1 -30 30 h-180 l-50 50 v-50 h-10 a30 30 0 0 1 -30 -30 z" fill={C.white} stroke={C.navy} strokeWidth="12" />
              <text x="150" y="125" textAnchor="middle" fill={C.navy} style={{ font: `900 110px ${F}` }}>?</text>
            </g>
            <g transform={`translate(260 250) scale(${a2})`} opacity={a2}>
              <path d="M0 30 a30 30 0 0 1 30 -30 h240 a30 30 0 0 1 30 30 v120 a30 30 0 0 1 -30 30 h-10 v50 l-50 -50 h-180 a30 30 0 0 1 -30 -30 z" fill={C.green} stroke={C.navy} strokeWidth="12" />
              <path d="M95 95 l35 35 l75 -75" stroke={C.navy} strokeWidth="18" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </svg>
        </Stage>
      );
    }
    case 'piggy':
    case 'child': {
      const drop = interpolate(f % 45, [0, 30], [0, 1], cl);
      return (
        <Stage f={f}>
          <svg width="600" height="560" viewBox="0 0 600 560">
            <g transform={`translate(0 ${-200 + drop * 200})`} opacity={1 - drop * 0.9}>
              <circle cx="300" cy="140" r="58" fill={C.yellow} stroke={C.navy} strokeWidth="10" />
            </g>
            {art.a === 'piggy' ? (
              <g>
                <ellipse cx="300" cy="360" rx="220" ry="160" fill={C.yellow} stroke={C.navy} strokeWidth="16" />
                <rect x="250" y="210" width="100" height="18" rx="9" fill={C.navy} />
                <circle cx="430" cy="320" r="16" fill={C.navy} />
                <ellipse cx="510" cy="370" rx="40" ry="50" fill={C.yellow} stroke={C.navy} strokeWidth="14" />
                <rect x="150" y="480" width="50" height="60" rx="14" fill={C.navy} /><rect x="400" y="480" width="50" height="60" rx="14" fill={C.navy} />
              </g>
            ) : (
              <g>
                <circle cx="300" cy="270" r="70" fill={C.yellow} stroke={C.navy} strokeWidth="14" />
                <path d="M190 540 v-110 a110 110 0 0 1 220 0 v110 z" fill={C.green} stroke={C.navy} strokeWidth="14" />
                <rect x="400" y="430" width="140" height="110" rx="20" fill={C.navy} /><rect x="440" y="415" width="60" height="30" rx="10" fill={C.navy} />
              </g>
            )}
          </svg>
          <div style={{ position: 'absolute', left: 445, top: 95, whiteSpace: 'nowrap', font: `900 56px ${F}`, color: C.navy }}>{art.coin}</div>
        </Stage>
      );
    }
    case 'smile': {
      const wink = (f % 60) > 50 ? 0.15 : 1;
      return (
        <Stage f={f}>
          <svg width="520" height="520" viewBox="0 0 520 520">
            {Array.from({ length: 12 }).map((_, i) => { const r = (i * 30 + f * 0.8) * Math.PI / 180; return <line key={i} x1={260 + Math.cos(r) * 205} y1={260 + Math.sin(r) * 205} x2={260 + Math.cos(r) * 245} y2={260 + Math.sin(r) * 245} stroke={C.yellow} strokeWidth="16" strokeLinecap="round" />; })}
            <circle cx="260" cy="260" r="175" fill={C.yellow} stroke={C.navy} strokeWidth="14" />
            <ellipse cx="200" cy="220" rx="20" ry={28 * wink} fill={C.navy} />
            <ellipse cx="320" cy="220" rx="20" ry="28" fill={C.navy} />
            <path d="M170 300 Q260 390 350 300" stroke={C.navy} strokeWidth="16" fill="none" strokeLinecap="round" />
          </svg>
        </Stage>
      );
    }
    case 'mailbox':
      return (
        <Stage f={f}>
          <svg width="560" height="520" viewBox="0 0 560 520">
            <rect x="250" y="300" width="50" height="200" fill={C.navy} />
            <path d="M80 300 v-110 a110 110 0 0 1 110 -110 h200 a110 110 0 0 1 110 110 v110 z" fill={C.yellow} stroke={C.navy} strokeWidth="16" />
            <g transform={`translate(${interpolate(f, [10, 40], [-260, 0], cl)} 0)`}>
              <rect x="150" y="150" width="200" height="130" rx="12" fill={C.white} stroke={C.navy} strokeWidth="10" />
              <path d="M150 160 L250 230 L350 160" fill="none" stroke={C.navy} strokeWidth="10" />
            </g>
          </svg>
        </Stage>
      );
    case 'list':
      return (
        <Stage f={f}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30 }}>
            {art.dates.map((d, i) => {
              const [day, month] = d.split(' ');
              return <div key={i} style={{ opacity: sp(f - i * 10), transform: `scale(${0.8 + 0.2 * sp(f - i * 10)})` }}><Calendar day={day} month={month} tone={i === 0 ? 'red' : 'navy'} f={f} size={300} /></div>;
            })}
          </div>
        </Stage>
      );
  }
};
