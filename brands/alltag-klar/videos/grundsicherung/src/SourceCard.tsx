import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';

// A source shown on screen: a screenshot of the official page, the cited lines marked in yellow,
// the source named underneath. Screenshot and line boxes come from the page itself (Playwright),
// so the wording on screen is the wording of the source.

export type LineBox = { x: number; y: number; w: number; h: number }; // CSS px, relative to the screenshot

export type SourceCardProps = {
  image: string;            // file in public/, e.g. 'law-card.png'
  imageCssWidth: number;    // the screenshot's width in CSS px (image px / deviceScaleFactor)
  imageCssHeight: number;
  lines: LineBox[];         // the lines to mark, in reading order
  marks?: { lines: LineBox[]; at: number }[]; // instead of lines: groups that mark at their own frame
  width?: number;           // card width in video px (default: frame width - 120)
  url: string;              // shown in the bar above the page, e.g. 'gesetze-im-internet.de/burlg/__9.html'
  source: string;           // shown under the card, e.g. 'Bundesurlaubsgesetz § 9'
  checked: string;          // e.g. 'abgerufen am 9.12.2026'
  top?: number;             // y of the card
  markFrom?: number;        // frame the marker starts
  framesPerLine?: number;
  zoom?: number;            // push-in on the marked lines at the end (1 = none)
};

const C = {
  navy: '#0e2750',
  yellow: '#f2c94c',
  page: '#eef1f6',
  bar: '#1f3b6b',
  textLight: '#8a9bbd',
};

export const SourceCard: React.FC<SourceCardProps> = ({
  image, imageCssWidth, imageCssHeight, lines, marks, width: cardWidth, url, source, checked,
  top = 560, markFrom = 18, framesPerLine = 14, zoom = 1,
}) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  const cardW = cardWidth ?? width - 120;
  const left = (width - cardW) / 2;
  // each marked line with the frame it starts at
  const groups = marks ?? [{ lines, at: markFrom }];
  const sched = groups.flatMap(g => g.lines.map((l, i) => ({ l, from: g.at + i * framesPerLine })));
  const allLines = sched.map(x => x.l);
  const pad = 36;
  const s = (cardW - pad * 2) / imageCssWidth; // CSS px -> video px
  const imgH = imageCssHeight * s;
  const barH = 64;

  const enter = spring({ frame, fps, config: { damping: 200 } });
  const y = interpolate(enter, [0, 1], [120, 0]);

  const markEnd = Math.max(...sched.map(x => x.from)) + framesPerLine;
  const firstMark = Math.min(...sched.map(x => x.from));
  const push = interpolate(frame, [markEnd, markEnd + 30], [1, zoom], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
  // push in around the middle of the marked lines
  const first = allLines[0], last = allLines[allLines.length - 1];
  const originY = top + barH + pad + ((first.y + last.y + last.h) / 2) * s;

  return (
    <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: `50% ${originY}px` }}>
      <div style={{ position: 'absolute', left, top: top + y, width: cardW, opacity: enter }}>
        <div style={{
          height: barH, background: C.bar, borderRadius: '24px 24px 0 0', display: 'flex', alignItems: 'center',
          padding: '0 28px', gap: 12, color: '#ffffff', fontSize: 28, fontFamily: 'Fira Sans, system-ui, sans-serif',
        }}>
          <svg width="22" height="26" viewBox="0 0 22 26"><rect x="2" y="11" width="18" height="13" rx="3" fill="#ffffff" /><path d="M6 11V7a5 5 0 0 1 10 0v4" stroke="#ffffff" strokeWidth="3" fill="none" /></svg>
          <span>{url}</span>
        </div>
        <div style={{ background: C.page, padding: pad, borderRadius: '0 0 24px 24px', position: 'relative' }}>
          <div style={{ position: 'relative', width: cardW - pad * 2, height: imgH }}>
            <Img src={staticFile(image)} style={{ width: '100%', height: imgH, display: 'block' }} />
            {sched.map(({ l, from }, i) => {
              const p = interpolate(frame, [from, from + framesPerLine], [0, 1], {
                extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad),
              });
              return (
                <div key={i} style={{
                  position: 'absolute', left: l.x * s - 6, top: l.y * s, height: l.h * s, width: (l.w * s + 12) * p,
                  background: C.yellow, mixBlendMode: 'multiply', borderRadius: 6,
                }} />
              );
            })}
          </div>
        </div>
        <div style={{
          marginTop: 28, color: C.textLight, fontSize: 30, lineHeight: 1.35, fontFamily: 'Fira Sans, system-ui, sans-serif',
          opacity: interpolate(frame, [firstMark, firstMark + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
        }}>
          <span style={{ color: '#ffffff' }}>Quelle: {source}</span><br />{checked}
        </div>
      </div>
    </AbsoluteFill>
  );
};
