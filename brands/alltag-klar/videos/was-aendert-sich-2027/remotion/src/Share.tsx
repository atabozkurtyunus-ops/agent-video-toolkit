import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import '@fontsource/fira-sans/700.css';
import '@fontsource/fira-sans/900.css';

// A post for the creator's own social channels pointing to the long video. The link is pasted by hand.
const C = { navy: '#0e2750', mid: '#334a73', light: '#8a9bbd', bone: '#f4efe6', yellow: '#f2c94c', red: '#e5484d', white: '#ffffff' };
const F = 'Fira Sans, system-ui, sans-serif';
const TOPICS = ['Deutschlandticket', 'Mindestlohn und Minijob', 'Rente', 'Krankenkasse', 'Steuererklärung', 'Grundsteuer'];

const Play: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="48" fill={C.red} />
    <path d="M40 30 L72 50 L40 70 Z" fill={C.white} />
  </svg>
);

const Brand: React.FC<{ dark?: boolean }> = ({ dark }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontWeight: 700, fontSize: 30, letterSpacing: 6, color: dark ? C.navy : C.white }}>
    <span style={{ width: 18, height: 18, borderRadius: 9, background: C.yellow }} />ALLTAG KLAR
  </div>
);

const Topics: React.FC<{ size: number; cols: number; short?: boolean }> = ({ size, cols, short }) => (
  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, rowGap: size * 0.5, columnGap: 30 }}>
    {TOPICS.map((t0, i) => { const t = short ? t0.replace(' und ', ', ') : t0; return (
      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: size, fontWeight: 700, color: C.white }}>
        <span style={{ flex: 'none', width: size * 1.6, height: size * 1.6, borderRadius: size, background: C.yellow, color: C.navy, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{i + 1}</span>{t}
      </div>
    ); })}
  </div>
);

const Thumb: React.FC<{ w: number }> = ({ w }) => (
  <div style={{ position: 'relative', width: w, height: w * 9 / 16, borderRadius: 28, overflow: 'hidden', boxShadow: `0 0 0 8px ${C.white}` }}>
    <Img src={staticFile('thumb_b2.png')} style={{ width: '100%', height: '100%' }} />
    <div style={{ position: 'absolute', right: 24, bottom: 24 }}><Play size={w * 0.13} /></div>
  </div>
);

// 1080 x 1080: feed post (Instagram, Facebook, WhatsApp)
export const ShareSquare: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy, fontFamily: F, padding: '56px 70px', boxSizing: 'border-box' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Brand />
      <div style={{ background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 30, padding: '8px 22px', borderRadius: 999 }}>Neues Video</div>
    </div>
    <div style={{ marginTop: 40, fontWeight: 900, fontSize: 70, lineHeight: 1.02, letterSpacing: '-0.03em', color: C.white }}>
      Was ändert sich 2027?<br /><span style={{ color: C.yellow }}>Das betrifft dein Geld</span>
    </div>
    <div style={{ marginTop: 40, display: 'flex', gap: 40, alignItems: 'center' }}>
      <Thumb w={470} />
      <div style={{ flex: 1 }}><Topics size={27} cols={1} /></div>
    </div>
    <div style={{ position: 'absolute', left: 70, right: 70, bottom: 56, display: 'flex', alignItems: 'center', gap: 20 }}>
      <Play size={64} />
      <div style={{ fontSize: 40, fontWeight: 900, color: C.white }}>Jetzt auf YouTube</div>
      <div style={{ marginLeft: 'auto', fontSize: 28, fontWeight: 700, color: C.light }}>6 Änderungen, alle Fristen, offizielle Quellen</div>
    </div>
  </AbsoluteFill>
);

// 1080 x 1920: story / status on the phone. Top and bottom 220 px stay clear of the app's own buttons;
// the link (sticker or pasted text) goes below the button.
export const ShareStory: React.FC = () => (
  <AbsoluteFill style={{ background: C.navy, fontFamily: F, padding: '230px 80px 0', boxSizing: 'border-box' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <Brand />
      <div style={{ background: C.yellow, color: C.navy, fontWeight: 900, fontSize: 36, padding: '8px 26px', borderRadius: 999 }}>Neues Video</div>
    </div>
    <div style={{ marginTop: 44, fontWeight: 900, fontSize: 96, lineHeight: 1.0, letterSpacing: '-0.035em', color: C.white }}>
      Was ändert sich 2027?<br /><span style={{ color: C.yellow }}>Das betrifft dein Geld</span>
    </div>
    <div style={{ marginTop: 50 }}><Thumb w={920} /></div>
    <div style={{ marginTop: 50 }}><Topics size={34} cols={2} short /></div>
    <div style={{ marginTop: 56, alignSelf: 'center', display: 'flex', alignItems: 'center', gap: 22, background: C.red, color: C.white, fontWeight: 900, fontSize: 52, padding: '22px 46px 22px 26px', borderRadius: 999 }}>
      <svg width="64" height="64" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill={C.white} /><path d="M40 30 L72 50 L40 70 Z" fill={C.red} /></svg>
      Jetzt auf YouTube ansehen
    </div>
    <div style={{ marginTop: 26, alignSelf: 'center', fontSize: 34, fontWeight: 700, color: C.light }}>Link unten</div>
  </AbsoluteFill>
);
