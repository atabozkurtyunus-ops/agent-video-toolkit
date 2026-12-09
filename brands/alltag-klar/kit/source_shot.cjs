// Screenshot of an official page for SourceCard: the box that holds the cited text, plus the line
// boxes of that text, so the marker sits on the real words.
//
//   node source_shot.cjs <url-or-file> <out-dir> [--title .jnentitel] [--text .jurAbsatz] [--width 300]
//
// Defaults fit gesetze-im-internet.de (law title and paragraph). Writes <out-dir>/source.png (3x) and
// <out-dir>/source.json ({ card: {w,h}, lines: [{x,y,w,h}] } in CSS px) for SourceCard's props.
// If the page will not load through a proxy, save it with curl (HTML, css/, img/) and pass the file path.

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const [target, outDir] = args;
if (!target || !outDir) { console.error('usage: node source_shot.cjs <url-or-file> <out-dir> [--title sel] [--text sel] [--width px]'); process.exit(2); }
const titleSel = opt('--title', '.jnentitel');
const textSel = opt('--text', '.jurAbsatz');
const width = Number(opt('--width', '300'));

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 700, height: 1200 }, deviceScaleFactor: 3 });
  const url = /^https?:/.test(target) ? target : 'file://' + path.resolve(target);
  await page.goto(url, { waitUntil: 'load' });
  const r = await page.evaluate(({ titleSel, textSel, width }) => {
    const a = document.querySelector(titleSel), z = document.querySelector(textSel);
    if (!a || !z) return { error: `selector not found: ${!a ? titleSel : textSel}` };
    let c = a; while (c && !c.contains(z)) c = c.parentElement;
    c.id = '__card'; c.style.width = width + 'px'; c.style.boxSizing = 'border-box';
    const cr = c.getBoundingClientRect();
    const range = document.createRange(); range.selectNodeContents(z);
    const lines = [...range.getClientRects()].map(q => ({ x: q.x - cr.x, y: q.y - cr.y, w: q.width, h: q.height }));
    return { card: { w: cr.width, h: cr.height }, lines };
  }, { titleSel, textSel, width });
  if (r.error) { console.error(r.error); process.exit(1); }
  fs.mkdirSync(outDir, { recursive: true });
  await page.locator('#__card').screenshot({ path: path.join(outDir, 'source.png') });
  fs.writeFileSync(path.join(outDir, 'source.json'), JSON.stringify(r, null, 1));
  console.log(`${path.join(outDir, 'source.png')}  ${r.lines.length} lines`);
  await browser.close();
})();
