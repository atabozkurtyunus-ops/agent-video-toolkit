import React from 'react';
import { interpolate, spring } from 'remotion';
import { NkArt, NkView } from './artNk';

// Flat everyday objects in the brand colours, drawn in code. Each takes the frame since its beat began.
const C = { navy: '#0e2750', mid: '#334a73', light: '#8a9bbd', bone: '#f4efe6', yellow: '#f2c94c', red: '#e5484d', green: '#66d2bf', white: '#ffffff', paper: '#ffffff', line: '#d9d2c4' };
const F = 'Fira Sans, system-ui, sans-serif';
const sp = (f: number, d = 14) => spring({ frame: f, fps: 30, config: { damping: d, stiffness: 140 } });
const cl = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

export type Art =
  | NkArt
  | { a: 'ticket'; price: string; old?: string; name?: string }
  | { a: 'phone'; button: string; status?: string; tapAt?: number }
  | { a: 'calendar'; day: string; month: string; tone?: 'red' | 'navy'; cross?: boolean }
  | { a: 'payslip'; label: string; value: string; sub?: string }
  | { a: 'wallet'; amount: string }
  | { a: 'card'; value: string; title?: string; label?: string }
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
  | { a: 'talk' }
  | { a: 'meter'; label?: string }
  | { a: 'bill'; title: string; sub?: string; label: string; value: string; old?: string }
  | { a: 'pie'; label: string }
  | { a: 'compare' }
  | { a: 'person'; kids?: number; cross?: boolean }
  | { a: 'care'; mode: 'hands' | 'door' | 'rest' | 'guide' }
  | { a: 'stairs'; steps: string[]; hi?: number }
  | { a: 'id'; mode: 'phone' | 'age' | 'pass' | 'office' | 'more' }
  | { a: 'checks'; items: ('home' | 'bank' | 'work')[] }
  | { a: 'cig'; price?: string; more?: boolean }
  | { a: 'bottle'; label?: string }
  | { a: 'umbrella'; shrink?: boolean }
  | { a: 'form'; gone?: boolean; label?: string }
  | { a: 'bolt' }
  | { a: 'drinks' }
  | { a: 'licence'; mode: 'front' | 'field' | 'invalid' | 'swap' | 'paper' | 'phone' | 'punched'; year?: string }
  | { a: 'police' }
  | { a: 'car' }
  | { a: 'nogo'; what: 'exam' | 'doctor' }
  | { a: 'office'; label: string }
  | { a: 'post' }
  | { a: 'docs'; n: 1 | 2 | 3 };

const lines2 = (t: string) => t.split('\n').map((l, i) => <React.Fragment key={i}>{i > 0 && <br />}{l}</React.Fragment>);

const Stage: React.FC<{ f: number; children: React.ReactNode }> = ({ f, children }) => {
  const e = sp(f, 16);
  const bob = Math.sin(f / 22) * 10, tilt = Math.sin(f / 37) * 1.5; // a slow idle float, so a held picture still breathes
  return <div style={{ position: 'absolute', right: 120, top: 150, width: 700, height: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - e) * 40 + bob}px) rotate(${tilt}deg) scale(${0.84 + 0.06 * e})`, opacity: e }}><div style={{ position: 'absolute', inset: 0, borderRadius: 64, background: C.bone }} /><div style={{ position: 'relative', width: 700, height: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'scale(0.92)' }}>{children}</div></div>;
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
    case 'nk': return <Stage f={f}><NkView m={art.m} f={f} /></Stage>;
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
              <div style={{ height: 90, background: C.bone, display: 'flex', alignItems: 'center', padding: '0 28px', font: `900 30px ${F}`, color: C.navy }}>{art.button === 'Abonnieren' ? 'Kanal' : art.button.includes('Antrag') ? 'Online' : 'Mein Abo'}</div>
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
            <div style={{ font: `700 26px ${F}`, color: C.light, marginTop: 6 }}>{art.sub ?? 'Januar 2027'}</div>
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
            <div style={{ position: 'absolute', left: 40, top: 26, font: `900 40px ${F}`, color: C.navy }}>{art.title ?? 'Krankenkasse'}</div>
            <div style={{ position: 'absolute', left: 40, top: 140, width: 90, height: 70, borderRadius: 12, background: C.yellow }} />
            <div style={{ position: 'absolute', left: 40, top: 250, font: `700 30px ${F}`, color: C.mid }}>{art.label ?? 'Zusatzbeitrag'}</div>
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
    case 'bolt': {
      const glow = 0.5 + 0.5 * Math.sin(f / 6);
      return (
        <Stage f={f}>
          <svg width="520" height="560" viewBox="0 0 520 560">
            <circle cx="260" cy="280" r={200 + 14 * glow} fill={C.yellow} opacity={0.25} />
            <path d="M300 40 L120 320 H250 L210 520 L400 220 H270 Z" fill={C.yellow} stroke={C.navy} strokeWidth="16" strokeLinejoin="round" />
          </svg>
        </Stage>
      );
    }
    case 'meter': {
      // An electricity meter; the drum counts up.
      const n = Math.floor(f * 3) % 100000;
      const digits = String(12000 + n).padStart(5, '0').split('');
      const disc = (f * 9) % 360;
      return (
        <Stage f={f}>
          <svg width="520" height="620" viewBox="0 0 520 620">
            <rect x="40" y="30" width="440" height="560" rx="40" fill={C.white} stroke={C.navy} strokeWidth="14" />
            <rect x="80" y="80" width="360" height="200" rx="18" fill={C.bone} stroke={C.navy} strokeWidth="8" />
            <text x="110" y="130" fill={C.navy} style={{ font: `900 34px ${F}` }}>kWh</text>
            {digits.map((d, i) => <g key={i}><rect x={110 + i * 62} y="150" width="54" height="90" rx="8" fill={i === 4 ? C.red : C.navy} /><text x={137 + i * 62} y="222" textAnchor="middle" fill={C.white} style={{ font: `900 64px ${F}` }}>{d}</text></g>)}
            <rect x="110" y="330" width="300" height="34" rx="17" fill={C.line} />
            <rect x={110 + 260 * ((disc / 360))} y="330" width="40" height="34" rx="12" fill={C.red} />
            <path d="M255 400 L200 490 H250 L235 560 L300 460 H252 Z" fill={C.yellow} stroke={C.navy} strokeWidth="8" strokeLinejoin="round" />
          </svg>
          {art.label && <div style={{ position: 'absolute', bottom: -10, left: 0, right: 0, textAlign: 'center', font: `900 60px ${F}`, color: C.navy }}>{art.label}</div>}
        </Stage>
      );
    }
    case 'bill': {
      const hi = interpolate(f, [18, 34], [0, 1], cl);
      const flip = sp(f - 30, 14);
      return (
        <Stage f={f}>
          <div style={{ width: 540, height: 660, background: C.paper, borderRadius: 20, boxShadow: `0 0 0 6px ${C.navy}`, padding: '48px 44px', boxSizing: 'border-box', fontFamily: F, transform: 'rotate(-2.5deg)' }}>
            <div style={{ font: `900 40px ${F}`, color: C.navy }}>{art.title}</div>
            {art.sub && <div style={{ font: `700 26px ${F}`, color: C.light, marginTop: 6 }}>{art.sub}</div>}
            {[0, 1].map((i) => <div key={i} style={{ height: 18, borderRadius: 9, background: C.line, marginTop: 32, width: `${88 - i * 20}%` }} />)}
            <div style={{ marginTop: 40, position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 12px' }}>
              <div style={{ position: 'absolute', inset: 0, background: C.yellow, borderRadius: 10, transform: `scaleX(${hi})`, transformOrigin: 'left' }} />
              <span style={{ position: 'relative', font: `700 32px ${F}`, color: C.navy }}>{art.label}</span>
              <span style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                {art.old && <span style={{ font: `700 30px ${F}`, color: C.mid, textDecoration: flip > 0.5 ? 'line-through' : 'none', textDecorationColor: C.red, textDecorationThickness: 4 }}>{art.old}</span>}
                <span style={{ font: `900 ${art.value.length > 10 ? 32 : 46}px ${F}`, color: C.navy, opacity: art.old ? flip : 1, whiteSpace: 'nowrap' }}>{art.value}</span>
              </span>
            </div>
            {[0, 1, 2].map((i) => <div key={i} style={{ height: 18, borderRadius: 9, background: C.line, marginTop: 32, width: `${64 + i * 12}%` }} />)}
          </div>
        </Stage>
      );
    }
    case 'pie': {
      // The price is a pie; the tax is one thin slice that lifts out.
      const lift = sp(f - 16, 10);
      const a = 0.16 * Math.PI; // slice angle
      const r = 220, cx = 260, cy = 270;
      const x1 = cx + r * Math.cos(-Math.PI / 2), y1 = cy + r * Math.sin(-Math.PI / 2);
      const x2 = cx + r * Math.cos(-Math.PI / 2 + a), y2 = cy + r * Math.sin(-Math.PI / 2 + a);
      const dx = Math.cos(-Math.PI / 2 + a / 2) * 50 * lift, dy = Math.sin(-Math.PI / 2 + a / 2) * 50 * lift;
      return (
        <Stage f={f}>
          <svg width="560" height="600" viewBox="0 0 520 580">
            <circle cx={cx} cy={cy} r={r} fill={C.green} stroke={C.navy} strokeWidth="12" />
            <path d={`M${cx} ${cy} L${cx} ${cy - r} A${r} ${r} 0 0 0 ${cx + r * Math.cos(-Math.PI / 2 - 1.4)} ${cy + r * Math.sin(-Math.PI / 2 - 1.4)} Z`} fill={C.light} stroke={C.navy} strokeWidth="10" />
            <path d={`M${cx + dx} ${cy + dy} L${x1 + dx} ${y1 + dy} A${r} ${r} 0 0 1 ${x2 + dx} ${y2 + dy} Z`} fill={C.yellow} stroke={C.navy} strokeWidth="10" />
            <text x={cx + 150} y={cy - 210} fill={C.navy} style={{ font: `900 38px ${F}` }} opacity={lift}>{art.label}</text>
            <text x={cx} y={cy + 300} textAnchor="middle" fill={C.mid} style={{ font: `700 32px ${F}` }}>Dein Strompreis</text>
          </svg>
        </Stage>
      );
    }
    case 'compare': {
      const a1 = sp(f - 4), a2 = sp(f - 16);
      const box = (x: number, label: string, tone: string, e: number, good: boolean) => (
        <g transform={`translate(${x} ${60 + (1 - e) * 40})`} opacity={e}>
          <rect width="230" height="380" rx="26" fill={C.white} stroke={C.navy} strokeWidth="12" />
          <rect width="230" height="80" rx="26" fill={tone} /><rect y="50" width="230" height="30" fill={tone} />
          <text x="115" y="56" textAnchor="middle" fill={C.navy} style={{ font: `900 34px ${F}` }}>{label}</text>
          <text x="115" y="190" textAnchor="middle" fill={C.navy} style={{ font: `900 54px ${F}` }}>ct/kWh</text>
          {[240, 280].map((y, i) => <rect key={i} x="30" y={y} width={[170, 120][i]} height="14" rx="7" fill={C.line} />)}
          {good && <circle cx="115" cy="335" r="30" fill={C.green} stroke={C.navy} strokeWidth="6" />}
          {good && <path d="M100 335 l11 11 l22 -24" stroke={C.navy} strokeWidth="8" fill="none" strokeLinecap="round" />}
        </g>
      );
      return (
        <Stage f={f}>
          <svg width="600" height="520" viewBox="0 0 600 520">
            {box(30, 'Anbieter A', C.light, a1, false)}
            {box(330, 'Anbieter B', C.yellow, a2, f > 40)}
          </svg>
        </Stage>
      );
    }
    case 'person': {
      const k = art.kids ?? 0;
      const cr = interpolate(f, [16, 30], [0, 1], cl);
      return (
        <Stage f={f}>
          <svg width="600" height="560" viewBox="0 0 600 560">
            <circle cx="230" cy="170" r="80" fill={C.yellow} stroke={C.navy} strokeWidth="14" />
            <path d="M110 540 v-150 a120 120 0 0 1 240 0 v150 z" fill={C.green} stroke={C.navy} strokeWidth="14" />
            {Array.from({ length: Math.max(k, art.cross ? 1 : 0) }).map((_, i) => (
              <g key={i} transform={`translate(${410 + i * 90} 0)`} opacity={art.cross ? 0.35 : sp(f - 8 - i * 8)}>
                <circle cx="0" cy="340" r="44" fill={C.yellow} stroke={C.navy} strokeWidth="10" />
                <path d="M-60 540 v-80 a60 60 0 0 1 120 0 v80 z" fill={C.light} stroke={C.navy} strokeWidth="10" />
              </g>
            ))}
            {art.cross && <path d="M350 290 L480 540 M480 290 L350 540" stroke={C.red} strokeWidth="16" strokeLinecap="round" strokeDasharray="290" strokeDashoffset={290 * (1 - cr)} />}
          </svg>
        </Stage>
      );
    }
    case 'care': {
      if (art.mode === 'door') {
        const w = interpolate(f, [8, 40], [0, 1], cl);
        return (
          <Stage f={f}>
            <svg width="600" height="560" viewBox="0 0 600 560">
              <rect x="40" y="60" width="240" height="460" rx="12" fill={C.bone} stroke={C.navy} strokeWidth="14" />
              <path d={`M40 60 L${40 + 240 * (1 - w * 0.7)} ${60 + 30 * w} V${520 - 30 * w} L40 520 Z`} fill={C.yellow} stroke={C.navy} strokeWidth="12" />
              <g transform={`translate(${520 - 180 * w} 0)`}>
                <circle cx="0" cy="210" r="62" fill={C.yellow} stroke={C.navy} strokeWidth="12" />
                <path d="M-90 520 v-140 a90 90 0 0 1 180 0 v140 z" fill={C.green} stroke={C.navy} strokeWidth="12" />
                <path d="M-30 400 h60 M0 370 v60" stroke={C.white} strokeWidth="14" strokeLinecap="round" />
              </g>
            </svg>
          </Stage>
        );
      }
      if (art.mode === 'rest') {
        const t = interpolate(f, [6, 60], [0, 1], cl);
        return (
          <Stage f={f}>
            <svg width="620" height="540" viewBox="0 0 620 540">
              <g opacity={1 - t * 0.6}>
                <rect x="40" y="120" width="190" height="300" rx="20" fill={C.white} stroke={C.navy} strokeWidth="12" />
                <rect x="115" y="170" width="40" height="190" rx="20" fill={C.line} />
                <rect x="115" y={250 - 0} width="40" height="110" rx="20" fill={C.red} />
                <circle cx="135" cy="380" r="34" fill={C.red} />
              </g>
              <g opacity={0.3 + 0.7 * t} transform={`translate(${(1 - t) * 40} 0)`}>
                <path d="M300 420 L560 330" stroke={C.navy} strokeWidth="16" strokeLinecap="round" />
                <path d="M330 420 L420 250 L590 280" stroke={C.navy} strokeWidth="14" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M320 430 h280" stroke={C.navy} strokeWidth="14" strokeLinecap="round" />
                <circle cx="520" cy="110" r="56" fill={C.yellow} />
              </g>
            </svg>
          </Stage>
        );
      }
      if (art.mode === 'guide') {
        const a2 = sp(f - 14);
        return (
          <Stage f={f}>
            <svg width="620" height="560" viewBox="0 0 620 560">
              <circle cx="180" cy="170" r="70" fill={C.yellow} stroke={C.navy} strokeWidth="12" />
              <path d="M70 520 v-130 a110 110 0 0 1 220 0 v130 z" fill={C.green} stroke={C.navy} strokeWidth="12" />
              <g transform={`translate(${(1 - a2) * 60} 0)`} opacity={a2}>
                <rect x="320" y="180" width="230" height="290" rx="18" fill={C.white} stroke={C.navy} strokeWidth="12" />
                <rect x="320" y="180" width="230" height="64" rx="18" fill={C.navy} />
                {[280, 330, 380, 430].map((y, i) => <g key={i}><circle cx="355" cy={y} r="12" fill={i < Math.floor(f / 15) ? C.green : C.line} /><rect x="380" y={y - 8} width={[130, 110, 140, 90][i]} height="16" rx="8" fill={C.line} /></g>)}
              </g>
            </svg>
          </Stage>
        );
      }
      // hands: a helper holds an older person by the arm
      const lean = Math.sin(f / 14) * 2;
      return (
        <Stage f={f}>
          <svg width="620" height="580" viewBox="0 0 620 580">
            <path d="M310 150 C250 80 160 110 180 180 C195 230 260 260 310 300 C360 260 425 230 440 180 C460 110 370 80 310 150 Z" fill={C.red} opacity="0.2" />
            <g transform={`rotate(${lean} 200 540)`}>
              <circle cx="200" cy="210" r="62" fill={C.yellow} stroke={C.navy} strokeWidth="12" />
              <path d="M150 180 a55 40 0 0 1 100 0" fill={C.white} stroke={C.navy} strokeWidth="8" />
              <path d="M110 540 v-150 a90 90 0 0 1 180 0 v150 z" fill={C.light} stroke={C.navy} strokeWidth="12" />
              <path d="M110 420 L70 470 V550" stroke={C.navy} strokeWidth="12" fill="none" strokeLinecap="round" />
            </g>
            <circle cx="420" cy="170" r="66" fill={C.yellow} stroke={C.navy} strokeWidth="12" />
            <path d="M320 540 v-170 a100 100 0 0 1 200 0 v170 z" fill={C.green} stroke={C.navy} strokeWidth="12" />
            <path d="M340 400 C310 420 290 420 270 410" stroke={C.navy} strokeWidth="14" fill="none" strokeLinecap="round" />
            <circle cx="268" cy="410" r="14" fill={C.yellow} stroke={C.navy} strokeWidth="6" />
          </svg>
        </Stage>
      );
    }
    case 'stairs': {
      const n = art.steps.length;
      return (
        <Stage f={f}>
          <svg width="640" height="560" viewBox="0 0 640 560">
            {art.steps.map((t, i) => {
              const e = sp(f - i * 8);
              const w = 560 / n, h = 90 + i * (360 / Math.max(1, n - 1));
              const on = art.hi === i;
              return (
                <g key={i} opacity={e} transform={`translate(0 ${(1 - e) * 30})`}>
                  <rect x={40 + i * w} y={520 - h} width={w - 10} height={h} rx="12" fill={on ? C.yellow : C.white} stroke={C.navy} strokeWidth="10" />
                  <text x={40 + i * w + (w - 10) / 2} y={520 - h + 56} textAnchor="middle" fill={C.navy} style={{ font: `900 ${t.length > 4 ? 34 : 44}px ${F}` }}>{t}</text>
                </g>
              );
            })}
            <line x1="30" y1="525" x2="610" y2="525" stroke={C.navy} strokeWidth="10" strokeLinecap="round" />
          </svg>
        </Stage>
      );
    }
    case 'id': {
      const card = (x: number, y: number, s: number, label = 'PERSONALAUSWEIS') => (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <rect width="340" height="214" rx="22" fill="#dfe8f5" stroke={C.navy} strokeWidth="10" />
          <rect width="340" height="54" rx="22" fill={C.navy} /><rect y="32" width="340" height="22" fill={C.navy} />
          <text x="22" y="40" fill={C.white} style={{ font: `900 24px ${F}`, letterSpacing: 2 }}>{label}</text>
          <rect x="22" y="76" width="96" height="116" rx="10" fill={C.light} />
          <circle cx="70" cy="118" r="24" fill={C.yellow} /><path d="M34 192 a36 36 0 0 1 72 0 z" fill={C.yellow} />
          {[90, 124, 158].map((yy, i) => <rect key={i} x="138" y={yy} width={[170, 140, 110][i]} height="14" rx="7" fill={C.mid} opacity="0.5" />)}
        </g>
      );
      if (art.mode === 'phone' || art.mode === 'more') {
        const slide = sp(f - 10, 14);
        const extra = art.mode === 'more' ? sp(f - 20, 12) : 0;
        return (
          <Stage f={f}>
            <svg width="620" height="640" viewBox="0 0 620 640">
              <rect x="170" y="20" width="300" height="600" rx="48" fill={C.navy} />
              <rect x="188" y="40" width="264" height="560" rx="34" fill={C.white} />
              <rect x="188" y="40" width="264" height="80" rx="34" fill={C.bone} /><rect x="188" y="90" width="264" height="30" fill={C.bone} />
              <text x="320" y="98" textAnchor="middle" fill={C.navy} style={{ font: `900 28px ${F}` }}>Wallet</text>
              <g opacity={slide}>{card(-60 + 260 * slide, 160, 0.72)}</g>
              {art.mode === 'more' && <g opacity={extra}>
                <g transform="translate(205 340)"><rect width="230" height="100" rx="16" fill={C.green} stroke={C.navy} strokeWidth="6" /><text x="115" y="62" textAnchor="middle" fill={C.navy} style={{ font: `900 26px ${F}` }}>Führerschein</text></g>
                <g transform="translate(205 460)"><rect width="230" height="100" rx="16" fill={C.yellow} stroke={C.navy} strokeWidth="6" /><text x="115" y="62" textAnchor="middle" fill={C.navy} style={{ font: `900 24px ${F}` }}>Geburtsurkunde</text></g>
              </g>}
              {art.mode === 'phone' && <g opacity={sp(f - 34)}><rect x="215" y="380" width="210" height="80" rx="40" fill={C.yellow} /><text x="320" y="432" textAnchor="middle" fill={C.navy} style={{ font: `900 30px ${F}` }}>Ausweisen</text></g>}
            </svg>
          </Stage>
        );
      }
      if (art.mode === 'age') {
        const inf = interpolate(f, [16, 50], [0, 1], cl);
        return (
          <Stage f={f}>
            <svg width="620" height="560" viewBox="0 0 620 560">
              {card(40, 70, 1.6)}
              <g transform="translate(330 360)"><circle r="92" fill={C.yellow} stroke={C.navy} strokeWidth="12" /><text y="28" textAnchor="middle" fill={C.navy} style={{ font: `900 76px ${F}` }}>70+</text></g>
              <path d="M110 460 C110 400 200 400 250 460 C300 520 390 520 390 460 C390 400 300 400 250 460 C200 520 110 520 110 460 Z" fill="none" stroke={C.green} strokeWidth="16" strokeLinecap="round" strokeDasharray="700" strokeDashoffset={700 * (1 - inf)} transform="translate(-40 20)" />
            </svg>
          </Stage>
        );
      }
      if (art.mode === 'office') {
        const a2 = sp(f - 12);
        return (
          <Stage f={f}>
            <svg width="620" height="560" viewBox="0 0 620 560">
              <path d="M60 200 L310 60 L560 200 Z" fill={C.navy} />
              <rect x="90" y="200" width="440" height="300" fill={C.white} stroke={C.navy} strokeWidth="14" />
              {[140, 250, 360, 450].map((x, i) => <rect key={i} x={x} y="230" width="30" height="240" fill={C.line} />)}
              <rect x="260" y="360" width="100" height="140" fill={C.yellow} stroke={C.navy} strokeWidth="10" />
              <g opacity={a2} transform={`translate(0 ${(1 - a2) * 20})`}><rect x="200" y="20" width="220" height="64" rx="32" fill={C.green} /><text x="310" y="64" textAnchor="middle" fill={C.navy} style={{ font: `900 30px ${F}` }}>geöffnet</text></g>
            </svg>
          </Stage>
        );
      }
      // pass: moving box, the passport stays closed
      const box = sp(f - 6);
      return (
        <Stage f={f}>
          <svg width="620" height="560" viewBox="0 0 620 560">
            <g transform={`translate(${(1 - box) * -80} 0)`} opacity={box}>
              <path d="M40 260 h260 v240 h-260 z" fill="#d9a35a" stroke={C.navy} strokeWidth="12" />
              <path d="M40 260 l40 -60 h260 l-40 60 z" fill="#e8b874" stroke={C.navy} strokeWidth="12" strokeLinejoin="round" />
              <path d="M300 260 l40 -60 v240 l-40 60 z" fill="#c48f48" stroke={C.navy} strokeWidth="12" strokeLinejoin="round" />
              <rect x="120" y="340" width="100" height="24" rx="6" fill={C.navy} opacity="0.4" />
            </g>
            <g transform={`translate(390 150) rotate(${-6 + Math.sin(f / 15) * 3})`}>
              <rect width="180" height="250" rx="18" fill="#7a2335" stroke={C.navy} strokeWidth="10" />
              <circle cx="90" cy="110" r="40" fill="none" stroke={C.yellow} strokeWidth="8" />
              <text x="90" y="200" textAnchor="middle" fill={C.yellow} style={{ font: `900 24px ${F}` }}>REISEPASS</text>
            </g>
          </svg>
        </Stage>
      );
    }
    case 'checks': {
      const icon = (k: string) => k === 'home'
        ? <g><path d="M0 40 L50 0 L100 40 V100 H0 Z" fill={C.yellow} stroke={C.navy} strokeWidth="8" strokeLinejoin="round" /><rect x="38" y="56" width="24" height="44" fill={C.navy} /></g>
        : k === 'bank'
          ? <g><rect y="10" width="110" height="74" rx="12" fill={C.white} stroke={C.navy} strokeWidth="8" /><rect y="26" width="110" height="16" fill={C.navy} /><rect x="14" y="56" width="40" height="12" rx="6" fill={C.light} /></g>
          : <g><rect y="30" width="110" height="70" rx="12" fill={C.mid} stroke={C.navy} strokeWidth="8" /><path d="M35 30 v-14 a8 8 0 0 1 8 -8 h24 a8 8 0 0 1 8 8 v14" fill="none" stroke={C.navy} strokeWidth="8" /></g>;
      return (
        <Stage f={f}>
          <svg width="620" height="560" viewBox="0 0 620 560">
            {art.items.map((k, i) => {
              const e = sp(f - i * 14);
              const tick = interpolate(f, [10 + i * 14, 22 + i * 14], [0, 1], cl);
              return (
                <g key={i} transform={`translate(60 ${40 + i * 170})`} opacity={e}>
                  <rect width="500" height="140" rx="26" fill={C.white} stroke={C.navy} strokeWidth="10" />
                  <g transform="translate(30 20)">{icon(k)}</g>
                  {[50, 82].map((y, j) => <rect key={j} x="170" y={y} width={[200, 150][j]} height="16" rx="8" fill={C.line} />)}
                  <circle cx="430" cy="70" r="40" fill={tick > 0 ? C.green : C.bone} stroke={C.navy} strokeWidth="8" />
                  <path d="M410 70 l14 14 l28 -30" stroke={C.navy} strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray="70" strokeDashoffset={70 * (1 - tick)} />
                </g>
              );
            })}
          </svg>
        </Stage>
      );
    }
    case 'cig': {
      const tag = sp(f - 16, 10);
      const smoke = (f % 60) / 60;
      return (
        <Stage f={f}>
          <svg width="600" height="600" viewBox="0 0 600 600">
            <rect x="120" y="140" width="280" height="420" rx="24" fill={C.white} stroke={C.navy} strokeWidth="14" />
            <rect x="120" y="140" width="280" height="140" rx="24" fill={C.red} /><rect x="120" y="250" width="280" height="30" fill={C.red} />
            {[0, 1, 2, 3].map((i) => <g key={i}><rect x={150 + i * 60} y={60} width="44" height="110" rx="8" fill={C.white} stroke={C.navy} strokeWidth="8" /><rect x={150 + i * 60} y={60} width="44" height="34" rx="8" fill="#d9a35a" stroke={C.navy} strokeWidth="8" /></g>)}
            <path d={`M${172} ${50 - smoke * 40} q 20 -20 0 -40`} stroke={C.light} strokeWidth="8" fill="none" opacity={1 - smoke} strokeLinecap="round" />
            <rect x="160" y="330" width="200" height="70" rx="12" fill={C.yellow} stroke={C.navy} strokeWidth="6" />
            <text x="260" y="378" textAnchor="middle" fill={C.navy} style={{ font: `900 30px ${F}` }}>STEUER</text>
            {art.price && <g transform={`translate(430 300) rotate(${12 - 12 * tag}) scale(${tag})`}>
              <path d="M-40 -60 h150 a16 16 0 0 1 16 16 v88 a16 16 0 0 1 -16 16 h-150 l-40 -60 z" fill={C.yellow} stroke={C.navy} strokeWidth="8" />
              <circle cx="-38" cy="0" r="10" fill={C.navy} />
              <text x="40" y="16" textAnchor="middle" fill={C.navy} style={{ font: `900 ${art.price.length > 5 ? 36 : 46}px ${F}` }}>{art.price}</text>
            </g>}
            {art.more && <g transform="translate(450 470)" opacity={tag}><circle r="54" fill={C.red} /><text y="20" textAnchor="middle" fill={C.white} style={{ font: `900 56px ${F}` }}>+</text></g>}
          </svg>
        </Stage>
      );
    }
    case 'bottle': {
      const cubes = Math.min(5, Math.floor(f / 10));
      return (
        <Stage f={f}>
          <svg width="600" height="600" viewBox="0 0 600 600">
            <path d="M220 40 h80 v80 c0 30 60 50 60 110 v320 a30 30 0 0 1 -30 30 h-140 a30 30 0 0 1 -30 -30 v-320 c0 -60 60 -80 60 -110 z" fill="#f7d7d8" stroke={C.navy} strokeWidth="14" strokeLinejoin="round" />
            <rect x="210" y="20" width="100" height="40" rx="10" fill={C.red} stroke={C.navy} strokeWidth="10" />
            <rect x="170" y="300" width="180" height="120" rx="12" fill={C.white} stroke={C.navy} strokeWidth="8" />
            {art.label && <text x="260" y="374" textAnchor="middle" fill={C.navy} style={{ font: `900 34px ${F}` }}>{art.label}</text>}
            {Array.from({ length: cubes }).map((_, i) => (
              <g key={i} transform={`translate(${400 + (i % 2) * 80} ${470 - Math.floor(i / 2) * 80})`}>
                <rect width="66" height="66" rx="8" fill={C.white} stroke={C.navy} strokeWidth="8" />
                <circle cx="22" cy="22" r="4" fill={C.light} /><circle cx="44" cy="40" r="4" fill={C.light} />
              </g>
            ))}
          </svg>
        </Stage>
      );
    }
    case 'umbrella': {
      const k = art.shrink ? 1 - 0.35 * interpolate(f, [10, 40], [0, 1], cl) : 1;
      const out = art.shrink ? interpolate(f, [20, 46], [0, 1], cl) : 0;
      const ppl = [[150, 'k'], [240, 'p'], [330, 'p'], [420, 'k']] as const;
      return (
        <Stage f={f}>
          <svg width="620" height="560" viewBox="0 0 620 560">
            <g transform={`translate(290 160) scale(${k}) translate(-290 -160)`}>
              <path d="M40 220 A250 200 0 0 1 540 220 Q477 190 415 220 Q352 190 290 220 Q227 190 165 220 Q102 190 40 220 Z" fill={C.yellow} stroke={C.navy} strokeWidth="14" strokeLinejoin="round" />
              <line x1="290" y1="20" x2="290" y2="220" stroke={C.navy} strokeWidth="12" />
            </g>
            <line x1="290" y1={160 + 60 * k} x2="290" y2="480" stroke={C.navy} strokeWidth="12" />
            <path d="M290 480 a28 28 0 0 1 -56 0" stroke={C.navy} strokeWidth="12" fill="none" strokeLinecap="round" />
            {ppl.map(([x, t], i) => {
              const leave = i === 2 ? out : 0;
              const s = t === 'k' ? 0.7 : 1;
              return (
                <g key={i} transform={`translate(${x + leave * 170} ${300 + (1 - s) * 140}) scale(${s})`} opacity={1 - leave * 0.4}>
                  <circle cx="0" cy="40" r="38" fill={C.yellow} stroke={C.navy} strokeWidth="9" />
                  <path d="M-55 230 v-80 a55 55 0 0 1 110 0 v80 z" fill={i === 2 ? C.red : C.green} stroke={C.navy} strokeWidth="9" />
                </g>
              );
            })}
          </svg>
        </Stage>
      );
    }
    case 'form': {
      const g = art.gone ? interpolate(f, [12, 44], [0, 1], cl) : 0;
      const stamp = sp(f - 18, 9);
      return (
        <Stage f={f}>
          <div style={{ width: 480, height: 620, background: C.paper, borderRadius: 16, boxShadow: `0 0 0 6px ${C.navy}`, padding: 44, boxSizing: 'border-box', position: 'relative', fontFamily: F, transform: `translate(${g * 300}px, ${-g * 160}px) rotate(${-3 + g * 40}deg) scale(${1 - g * 0.5})`, opacity: 1 - g }}>
            <div style={{ font: `900 40px ${F}`, color: C.navy }}>{art.label ?? 'Antrag'}</div>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ marginTop: 34, display: 'flex', gap: 16, alignItems: 'center' }}><div style={{ width: 34, height: 34, border: `5px solid ${C.navy}`, borderRadius: 6 }} /><div style={{ height: 16, borderRadius: 8, background: C.line, width: `${[70, 55, 80, 45][i]}%` }} /></div>)}
            {!art.gone && <div style={{ position: 'absolute', right: 40, bottom: 50, width: 190, height: 190, borderRadius: 95, border: `10px solid ${C.red}`, color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `900 34px ${F}`, transform: `rotate(-14deg) scale(${1.6 - 0.6 * stamp})`, opacity: stamp }}>bisher</div>}
          </div>
        </Stage>
      );
    }
    case 'drinks': {
      // Milk, juice and a diet drink, each gets a green tick: not taxed.
      const item = (x: number, i: number, body: React.ReactNode) => {
        const e = sp(f - i * 10), t = interpolate(f, [12 + i * 10, 22 + i * 10], [0, 1], cl);
        return (
          <g key={i} transform={`translate(${x} ${60 + (1 - e) * 40})`} opacity={e}>
            {body}
            <circle cx="70" cy="420" r="38" fill={C.green} stroke={C.navy} strokeWidth="8" opacity={t} />
            <path d="M52 420 l12 12 l26 -28" stroke={C.navy} strokeWidth="9" fill="none" strokeLinecap="round" strokeDasharray="60" strokeDashoffset={60 * (1 - t)} />
          </g>
        );
      };
      return (
        <Stage f={f}>
          <svg width="620" height="560" viewBox="0 0 620 560">
            {item(20, 0, <g><path d="M20 80 L50 30 H90 L120 80 V340 H20 Z" fill={C.white} stroke={C.navy} strokeWidth="10" strokeLinejoin="round" /><rect x="35" y="150" width="70" height="80" rx="10" fill={C.light} /><text x="70" y="290" textAnchor="middle" fill={C.navy} style={{ font: `900 26px ${F}` }}>Milch</text></g>)}
            {item(225, 1, <g><rect x="25" y="60" width="90" height="280" rx="20" fill="#f2a541" stroke={C.navy} strokeWidth="10" /><rect x="45" y="30" width="50" height="40" rx="8" fill={C.green} stroke={C.navy} strokeWidth="8" /><circle cx="70" cy="190" r="30" fill={C.yellow} stroke={C.navy} strokeWidth="6" /><text x="70" y="300" textAnchor="middle" fill={C.navy} style={{ font: `900 26px ${F}` }}>Saft</text></g>)}
            {item(430, 2, <g><rect x="25" y="110" width="90" height="230" rx="16" fill={C.light} stroke={C.navy} strokeWidth="10" /><rect x="35" y="95" width="70" height="20" rx="6" fill={C.navy} /><text x="70" y="240" textAnchor="middle" fill={C.navy} style={{ font: `900 22px ${F}` }}>Süßstoff</text></g>)}
          </svg>
        </Stage>
      );
    }
    case 'licence': {
      const PINK = '#f6d3dc', PINK2 = '#e9a9ba';
      const card = (x: number, y: number, s: number, opts: { hi?: boolean; year?: string; fresh?: boolean } = {}) => (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
          <rect width="420" height="264" rx="22" fill={opts.fresh ? '#dbe9f7' : PINK} stroke={C.navy} strokeWidth="10" />
          <rect x="22" y="20" width="60" height="40" rx="6" fill={C.navy} /><text x="52" y="50" textAnchor="middle" fill={C.yellow} style={{ font: `900 26px ${F}` }}>D</text>
          <text x="100" y="50" fill={C.navy} style={{ font: `900 24px ${F}`, letterSpacing: 2 }}>FÜHRERSCHEIN</text>
          <rect x="22" y="80" width="100" height="130" rx="10" fill={opts.fresh ? C.light : PINK2} />
          <circle cx="72" cy="128" r="26" fill={C.yellow} /><path d="M34 210 a38 38 0 0 1 76 0 z" fill={C.yellow} />
          {[['1.', 92], ['2.', 120], ['3.', 148], ['4a.', 176], ['5.', 204]].map(([l, yy], i) => (
            <g key={i}>
              {opts.hi && l === '4a.' && <rect x="136" y={(yy as number) - 22} width="268" height="32" rx="8" fill={C.yellow} />}
              <text x="140" y={yy as number} fill={C.navy} style={{ font: `900 20px ${F}` }}>{l}</text>
              {opts.hi && l === '4a.' && opts.year
                ? <text x="190" y={yy as number} fill={C.navy} style={{ font: `900 22px ${F}` }}>{opts.year}</text>
                : <rect x="186" y={(yy as number) - 14} width={[180, 150, 170, 120, 190][i]} height="12" rx="6" fill={C.navy} opacity="0.35" />}
            </g>
          ))}
        </g>
      );
      if (art.mode === 'paper') {
        return (
          <Stage f={f}>
            <svg width="620" height="520" viewBox="0 0 620 520">
              <g transform={`rotate(${-4 + Math.sin(f / 18) * 2} 310 260)`}>
                <rect x="60" y="90" width="250" height="340" fill="#e8c6cf" stroke={C.navy} strokeWidth="10" />
                <rect x="310" y="90" width="250" height="340" fill="#efd2da" stroke={C.navy} strokeWidth="10" />
                <text x="185" y="170" textAnchor="middle" fill={C.navy} style={{ font: `900 34px ${F}` }}>Führerschein</text>
                <rect x="360" y="140" width="110" height="140" rx="6" fill={C.light} />
                {[230, 270, 310, 350].map((y, i) => <rect key={i} x="100" y={y} width={[170, 140, 160, 120][i]} height="14" rx="7" fill={C.navy} opacity="0.3" />)}
              </g>
            </svg>
          </Stage>
        );
      }
      if (art.mode === 'phone') {
        const slide = sp(f - 10, 14);
        return (
          <Stage f={f}>
            <svg width="620" height="640" viewBox="0 0 620 640">
              <rect x="170" y="20" width="300" height="600" rx="48" fill={C.navy} />
              <rect x="188" y="40" width="264" height="560" rx="34" fill={C.white} />
              <rect x="188" y="40" width="264" height="80" rx="34" fill={C.bone} /><rect x="188" y="90" width="264" height="30" fill={C.bone} />
              <text x="320" y="98" textAnchor="middle" fill={C.navy} style={{ font: `900 28px ${F}` }}>App</text>
              <g opacity={slide}>{card(-80 + 280 * slide, 170, 0.56)}</g>
              <g opacity={sp(f - 30)}><rect x="215" y="380" width="210" height="80" rx="40" fill={C.green} /><text x="320" y="432" textAnchor="middle" fill={C.navy} style={{ font: `900 28px ${F}` }}>Digital</text></g>
            </svg>
          </Stage>
        );
      }
      if (art.mode === 'swap') {
        const out = interpolate(f, [10, 34], [0, 1], cl), inn = sp(f - 28, 13);
        return (
          <Stage f={f}>
            <svg width="660" height="560" viewBox="0 0 660 560" style={{ overflow: 'visible' }}>
              <g opacity={1 - out * 0.6} transform={`translate(${-out * 6} ${out * 24}) rotate(${-out * 6} 170 170)`}>{card(0, 40, 0.82)}</g>
              <path d="M300 300 h60 M340 276 l26 24 l-26 24" stroke={C.navy} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={inn} />
              <g opacity={inn} transform={`translate(${(1 - inn) * 60} 0)`}>{card(310, 270, 0.82, { fresh: true })}</g>
            </svg>
          </Stage>
        );
      }
      const st = sp(f - 18, 9);
      const z = art.mode === 'field' ? 1 + 0.08 * sp(f - 6, 16) : 1;
      return (
        <Stage f={f}>
          <svg width="640" height="520" viewBox="0 0 640 520">
            <g transform={`translate(320 260) scale(${z}) translate(-320 -260)`}>{card(40, 100, 1.33, { hi: art.mode === 'field', year: art.year })}</g>
            {art.mode === 'invalid' && <g transform={`translate(330 290) rotate(-14) scale(${1.6 - 0.6 * st})`} opacity={st}>
              <rect x="-200" y="-50" width="400" height="100" rx="14" fill="none" stroke={C.red} strokeWidth="12" />
              <text x="0" y="20" textAnchor="middle" fill={C.red} style={{ font: `900 58px ${F}`, letterSpacing: 4 }}>UNGÜLTIG</text>
            </g>}
            {art.mode === 'punched' && [0, 1, 2].map((i) => <circle key={i} cx={220 + i * 110} cy={260} r={22 * st} fill={C.bone} stroke={C.navy} strokeWidth="6" />)}
          </svg>
        </Stage>
      );
    }
    case 'police': {
      const wave = Math.sin(f / 6) * 10;
      return (
        <Stage f={f}>
          <svg width="560" height="600" viewBox="0 0 560 600">
            <g transform={`rotate(${wave} 280 540)`}>
              <rect x="262" y="300" width="36" height="260" rx="14" fill={C.navy} />
              <circle cx="280" cy="210" r="150" fill={C.white} stroke={C.navy} strokeWidth="14" />
              <circle cx="280" cy="210" r="110" fill={C.red} />
              <circle cx="280" cy="210" r="60" fill={C.white} />
            </g>
          </svg>
        </Stage>
      );
    }
    case 'car': {
      const x = interpolate(f, [0, 90], [-60, 60], cl);
      const tick = sp(f - 20, 10);
      return (
        <Stage f={f}>
          <svg width="640" height="520" viewBox="0 0 640 520">
            <line x1="20" y1="430" x2="620" y2="430" stroke={C.navy} strokeWidth="10" strokeLinecap="round" />
            {[60, 220, 380, 540].map((lx, i) => <rect key={i} x={((lx - x * 3) % 640 + 640) % 640 - 40} y="460" width="70" height="12" rx="6" fill={C.light} />)}
            <g transform={`translate(${x} 0)`}>
              <path d="M110 380 v-60 a20 20 0 0 1 20 -20 h50 l60 -70 h170 l60 70 h40 a20 20 0 0 1 20 20 v60 z" fill={C.yellow} stroke={C.navy} strokeWidth="12" strokeLinejoin="round" />
              <path d="M260 240 h140 l45 55 h-215 z" fill={C.white} stroke={C.navy} strokeWidth="8" strokeLinejoin="round" />
              <circle cx="200" cy="390" r="42" fill={C.navy} /><circle cx="200" cy="390" r="16" fill={C.light} />
              <circle cx="440" cy="390" r="42" fill={C.navy} /><circle cx="440" cy="390" r="16" fill={C.light} />
            </g>
            <g transform={`translate(540 110) scale(${tick})`}><circle r="54" fill={C.green} stroke={C.navy} strokeWidth="8" /><path d="M-24 0 l16 16 l34 -36" stroke={C.navy} strokeWidth="12" fill="none" strokeLinecap="round" /></g>
          </svg>
        </Stage>
      );
    }
    case 'nogo': {
      const cr = interpolate(f, [12, 28], [0, 1], cl);
      return (
        <Stage f={f}>
          <svg width="600" height="560" viewBox="0 0 600 560">
            {art.what === 'exam' ? (
              <g>
                <rect x="140" y="60" width="320" height="420" rx="20" fill={C.white} stroke={C.navy} strokeWidth="12" />
                <text x="300" y="130" textAnchor="middle" fill={C.navy} style={{ font: `900 40px ${F}` }}>Prüfung</text>
                {[190, 260, 330, 400].map((y, i) => <g key={i}><circle cx="190" cy={y} r="18" fill="none" stroke={C.navy} strokeWidth="6" /><rect x="225" y={y - 8} width={[180, 150, 170, 120][i]} height="16" rx="8" fill={C.line} /></g>)}
              </g>
            ) : (
              <g>
                <circle cx="300" cy="170" r="80" fill={C.yellow} stroke={C.navy} strokeWidth="12" />
                <path d="M160 500 v-120 a140 140 0 0 1 280 0 v120 z" fill={C.white} stroke={C.navy} strokeWidth="12" />
                <path d="M240 300 c0 80 120 80 120 0" stroke={C.navy} strokeWidth="10" fill="none" /><circle cx="300" cy="400" r="24" fill={C.light} stroke={C.navy} strokeWidth="8" />
                
              </g>
            )}
            <path d="M110 70 L490 490 M490 70 L110 490" stroke={C.red} strokeWidth="22" strokeLinecap="round" strokeDasharray="570" strokeDashoffset={570 * (1 - cr)} opacity="0.9" />
          </svg>
        </Stage>
      );
    }
    case 'office': {
      const a2 = sp(f - 12);
      return (
        <Stage f={f}>
          <svg width="640" height="560" viewBox="0 0 640 560">
            <path d="M60 200 L320 60 L580 200 Z" fill={C.navy} />
            <rect x="90" y="200" width="460" height="300" fill={C.white} stroke={C.navy} strokeWidth="14" />
            {[140, 250, 370, 470].map((x, i) => <rect key={i} x={x} y="230" width="30" height="240" fill={C.line} />)}
            <rect x="270" y="360" width="100" height="140" fill={C.yellow} stroke={C.navy} strokeWidth="10" />
            <g opacity={a2} transform={`translate(0 ${(1 - a2) * 20})`}><rect x={320 - art.label.length * 11} y="16" width={art.label.length * 22} height="64" rx="16" fill={C.yellow} stroke={C.navy} strokeWidth="6" /><text x="320" y="60" textAnchor="middle" fill={C.navy} style={{ font: `900 32px ${F}` }}>{art.label}</text></g>
          </svg>
        </Stage>
      );
    }
    case 'docs': {
      // What to bring: each spoken item lands on the pile, the newest one is in front.
      const item = (i: number, x: number, y: number, rot: number, body: React.ReactNode) => {
        if (i > art.n) return null;
        const e = i === art.n ? sp(f - 2, 11) : 1;
        return <g key={i} transform={`translate(${x} ${y + (1 - e) * -140}) rotate(${rot}) scale(${i === art.n ? (art.n === 1 ? 1.05 : 0.8) + 0.25 * e : 0.86})`} opacity={i === art.n ? e : 0.6}>{body}</g>;
      };
      return (
        <Stage f={f}>
          <svg width="640" height="600" viewBox="0 0 640 600">
            {item(1, art.n === 1 ? 95 : 40, art.n === 1 ? 160 : 40, -5, <g><rect width="340" height="214" rx="22" fill="#dfe8f5" stroke={C.navy} strokeWidth="10" /><rect width="340" height="54" rx="22" fill={C.navy} /><text x="22" y="38" fill={C.white} style={{ font: `900 24px ${F}`, letterSpacing: 2 }}>AUSWEIS</text><circle cx="76" cy="120" r="28" fill={C.yellow} /><path d="M34 196 a42 42 0 0 1 84 0 z" fill={C.yellow} />{[96, 130, 164].map((y, i) => <rect key={i} x="150" y={y} width={[160, 130, 100][i]} height="14" rx="7" fill={C.mid} opacity="0.5" />)}</g>)}
            {item(2, 360, 130, 6, <g><rect width="190" height="244" rx="10" fill={C.white} stroke={C.navy} strokeWidth="10" /><rect x="18" y="18" width="154" height="208" fill="#dfe8f5" /><circle cx="95" cy="98" r="42" fill={C.yellow} stroke={C.navy} strokeWidth="6" /><path d="M28 226 a67 67 0 0 1 134 0 z" fill={C.green} stroke={C.navy} strokeWidth="6" /></g>)}
            {item(3, 110, 310, -3, <g><rect width="360" height="226" rx="20" fill="#f6d3dc" stroke={C.navy} strokeWidth="10" /><text x="92" y="44" fill={C.navy} style={{ font: `900 24px ${F}`, letterSpacing: 1 }}>FÜHRERSCHEIN</text><rect x="20" y="18" width="54" height="36" rx="6" fill={C.navy} /><rect x="20" y="70" width="88" height="116" rx="10" fill="#e9a9ba" />{[84, 112, 140, 168].map((y, i) => <rect key={i} x="130" y={y} width={[180, 150, 170, 120][i]} height="12" rx="6" fill={C.navy} opacity="0.35" />)}</g>)}
          </svg>
        </Stage>
      );
    }
    case 'post': {
      const fly = interpolate(f, [8, 50], [0, 1], cl);
      return (
        <Stage f={f}>
          <svg width="640" height="520" viewBox="165 60 460 390" style={{ overflow: 'visible' }}>
            <path d="M380 420 V300 L480 220 L580 300 V420 Z" fill={C.yellow} stroke={C.navy} strokeWidth="12" strokeLinejoin="round" />
            <rect x="460" y="340" width="40" height="80" fill={C.navy} />
            <g transform={`translate(${40 + fly * 330} ${220 - Math.sin(fly * Math.PI) * 120}) rotate(${-10 + fly * 10})`} opacity={1}>
              <rect width="170" height="110" rx="10" fill={C.white} stroke={C.navy} strokeWidth="8" />
              <path d="M0 6 L85 64 L170 6" fill="none" stroke={C.navy} strokeWidth="8" />
            </g>
          </svg>
        </Stage>
      );
    }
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
