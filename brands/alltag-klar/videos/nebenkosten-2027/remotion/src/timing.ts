import w0 from '../public/audio/00-words.json';
import t0 from '../public/audio/00-timing.json';
import w1 from '../public/audio/01-words.json';
import t1 from '../public/audio/01-timing.json';
import w2 from '../public/audio/02-words.json';
import t2 from '../public/audio/02-timing.json';
import w3 from '../public/audio/03-words.json';
import t3 from '../public/audio/03-timing.json';
import w4 from '../public/audio/04-words.json';
import t4 from '../public/audio/04-timing.json';
import w5 from '../public/audio/05-words.json';
import t5 from '../public/audio/05-timing.json';
import w6 from '../public/audio/06-words.json';
import t6 from '../public/audio/06-timing.json';
import w7 from '../public/audio/07-words.json';
import t7 from '../public/audio/07-timing.json';
import w8 from '../public/audio/08-words.json';
import t8 from '../public/audio/08-timing.json';
import w9 from '../public/audio/09-words.json';
import t9 from '../public/audio/09-timing.json';

export const FPS = 30;
export const TIMING: { text: string; start: number; end: number }[][] = [t0, t1, t2, t3, t4, t5, t6, t7, t8, t9];
export const WORDS: { w: string; t: number }[][] = [w0, w1, w2, w3, w4, w5, w6, w7, w8, w9];
const norm = (x: string) => x.toLowerCase().replace(/[^a-zäöüß0-9]/g, '');
export const wordFrame = (n: number, s: number, word: string) => {
  const x = TIMING[n][s]; const hit = WORDS[n].find((q) => q.t >= x.start - 0.08 && q.t <= x.end && norm(q.w).startsWith(norm(word)));
  return Math.round((hit ? hit.t : x.start + 0.4) * FPS);
};
const LAST = 7, TAIL = 12, END_HOLD = 165;
export const LAYOUT = (() => {
  let f = 0; const chapters = TIMING.slice(0, 8).map((t, n) => { const len = Math.ceil(t[t.length - 1].end * FPS) + (n === LAST ? END_HOLD : TAIL); const from = f; f += len; return { n, from, len }; });
  return { chapters, total: f };
})();
// 8 and 9 are test openings for the choice of style, not part of the video.
export const testLen = (n: 8 | 9) => Math.ceil(TIMING[n][TIMING[n].length - 1].end * FPS) + 45;
