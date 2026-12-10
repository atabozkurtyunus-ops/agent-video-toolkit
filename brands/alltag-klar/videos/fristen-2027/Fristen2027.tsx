import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame } from 'remotion';
import '@fontsource/fira-sans/400.css';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';
import timing from './fr-timing.json';
import { Sfx, Cue } from './Sfx';

const FPS = 30;
const C = { bone: '#f4efe6', navy: '#0e2750', mid: '#334a73', yellow: '#f2c94c', red: '#e5484d' };
const F = 'Fira Sans, system-ui, sans-serif';
const at = (i: number) => Math.round(timing[i].start * FPS);

// card rows, each revealed on the sentence that names it (sentence index)
const ROWS = [
  { s: 1, d: '1.1.', w: 'Mindestlohn: 14,60 € pro Stunde', n: 'Bisher 13,90 €, brutto.', t: 'Prüf deine Lohnabrechnung im Februar.' },
  { s: 2, d: '1.1.', w: 'Minijob: bis 633 € im Monat', n: 'Bisher 603 €.', t: 'Du darfst mehr verdienen.' },
  { s: 3, d: '1.1.', w: 'Deutschlandticket: 66,80 € im Monat', n: 'Bisher 63 €.', t: 'Prüf dein Abo. Manche brauchen deine Zustimmung.' },
  { s: 4, d: 'neu', w: 'Frühstart-Rente: 10 € im Monat', n: 'Kinder von 6 bis 18, ab Jahrgang 2020. Gilt rückwirkend ab 2026.', t: 'Kein Antrag nötig.' },
  { s: 6, d: '1.1.', w: 'Riester endet für neue Verträge', n: 'Neue Produkte, z. B. ein Altersvorsorgedepot.', t: 'Alter Vertrag? Wechsel ist freiwillig.' },
  { s: 7, d: '2.8.', w: 'Steuererklärung 2026 abgeben', n: 'Wenn du musst und ohne Steuerberatung.', t: 'Der 31. Juli ist ein Samstag, also gilt Montag.' },
];
const OPEN = 9, SHOT = 10, LONG = 11, FOLLOW = 12;

const Pill: React.FC<{ text: string; from: number; to?: number; bg: string; color: string; y: number }> = ({ text, from, to = 1e9, bg, color, y }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const e = spring({ frame: f - from, fps: FPS, config: { damping: 14, stiffness: 170 } });
  return (
    <div style={{ position: 'absolute', top: y, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: bg, color, fontFamily: F, fontWeight: 900, fontSize: 60, padding: '20px 48px', borderRadius: 999, transform: `scale(${e})` }}>{text}</div>
    </div>
  );
};

export const Fristen2027: React.FC = () => {
  const f = useCurrentFrame();
  const active = (() => { let a = -1; ROWS.forEach((r, i) => { if (f >= at(r.s)) a = i; }); return f >= at(OPEN) ? -1 : a; })();
  const flash = interpolate(f, [at(SHOT) + 20, at(SHOT) + 24, at(SHOT) + 34], [0, 0.9, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dim = f >= at(LONG) ? 0.35 : 1;
  return (
    <AbsoluteFill style={{ background: C.bone, fontFamily: F, color: C.navy }}>
      <Audio src={staticFile('fr/vo.mp3')} />
      <Sfx cues={[...ROWS.map(r => ({ frame: at(r.s), src: 'sfx/click.wav' as const, vol: 0.35 })), { frame: at(SHOT), src: 'sfx/whoosh_fast.wav' as const, vol: 0.5 }, { frame: at(LONG), src: 'sfx/whoosh_fast.wav' as const, vol: 0.5 }] as Cue[]} />
      <div style={{ position: 'absolute', left: 64, right: 64, top: 150, opacity: dim }}>
        <div style={{ fontWeight: 700, fontSize: 26, letterSpacing: 5, color: C.mid, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 14, height: 14, borderRadius: 7, background: C.yellow, display: 'inline-block' }} />ALLTAG KLAR
        </div>
        <div style={{ fontWeight: 900, fontSize: 84, lineHeight: 1.02, marginTop: 26, transform: `translateY(${(1 - spring({ frame: f, fps: FPS, config: { damping: 15 } })) * 18}px)` }}>
          Was ändert sich 2027?<br />
          <span style={{ background: C.yellow, padding: '0 12px', marginLeft: -12 }}>Das betrifft dein Geld</span>
        </div>
        <div style={{ marginTop: 44, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {ROWS.map((r, i) => {
            const shown = f >= at(r.s);
            const e = shown ? spring({ frame: f - at(r.s), fps: FPS, config: { damping: 200 } }) : 0;
            const on = i === active;
            return (
              <div key={i} style={{
                display: 'grid', gridTemplateColumns: '118px 1fr', gap: 22, paddingTop: 16, borderTop: `3px solid ${C.navy}`,
                opacity: shown ? e : 0.12 * interpolate(f, [8 + i * 5, 16 + i * 5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), transform: `translateX(${(1 - e) * 40}px)`, position: 'relative',
              }}>
                {on && <div style={{ position: 'absolute', left: -24, right: -24, top: 6, bottom: -10, background: C.yellow, opacity: 0.45, zIndex: 0, borderRadius: 12 }} />}
                <div style={{ fontWeight: 900, fontSize: 42, lineHeight: 1, position: 'relative', transformOrigin: 'left top',
                  color: i === 5 && f >= at(8) ? C.red : C.navy,
                  transform: `scale(${i === 5 && f >= at(8) ? 1 + 0.35 * spring({ frame: f - at(8), fps: FPS, config: { damping: 9 } }) : 1})` }}>{r.d}</div>
                <div style={{ position: 'relative' }}>
                  <div style={{ fontWeight: 900, fontSize: 37, lineHeight: 1.1 }}>{r.w}</div>
                  <div style={{ fontSize: 27, color: C.mid, marginTop: 4 }}>{r.n}</div>
                  <div style={{ fontWeight: 700, fontSize: 27, marginTop: 6 }}>
                    <span style={i === 3 && f >= at(5) && f < at(OPEN) ? { background: '#66d2bf', padding: '2px 10px', borderRadius: 8, marginLeft: -10 } : {}}>→ {r.t}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 30, fontWeight: 700, fontSize: 30, color: C.red, opacity: f >= at(OPEN) ? 1 : 0 }}>Noch offen: Kindergeld und Grundfreibetrag 2027.</div>
        <div style={{ marginTop: 10, fontSize: 23, color: C.mid, lineHeight: 1.35, opacity: f >= at(OPEN) ? 1 : 0 }}>
          <b>Stand: 9. Dezember 2026</b> · Quellen: Bundesregierung, § 149 und § 108 AO
        </div>
      </div>
      {/* screenshot cue: corner brackets, then a shutter flash */}
      {f >= at(SHOT) && f < at(LONG) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width="1080" height="1920">
          {[[40, 120, 1, 1], [1040, 120, -1, 1], [40, 1640, 1, -1], [1040, 1640, -1, -1]].map(([x, y, sx, sy], i) => (
            <path key={i} d={`M${x} ${y + 90 * sy} V${y} H${x + 90 * sx}`} stroke={C.navy} strokeWidth="10" fill="none" strokeLinecap="round" />
          ))}
        </svg>
      )}
      <div style={{ position: 'absolute', inset: 0, background: '#ffffff', opacity: flash }} />
      <Pill text="Mach einen Screenshot" from={at(SHOT)} to={at(LONG)} bg={C.navy} color="#ffffff" y={1660} />
      <Pill text="Alle Details: 30.12." from={at(LONG)} bg={C.yellow} color={C.navy} y={760} />
      <Pill text="Folge für mehr Tipps" from={at(FOLLOW)} bg={C.navy} color="#ffffff" y={900} />
    </AbsoluteFill>
  );
};
