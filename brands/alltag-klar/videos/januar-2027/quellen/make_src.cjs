// Renders each quote in sources.json as a page card (source.png) and the boxes of the marked words (source.json).
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const OUT = path.join(__dirname, '../remotion/public/src');
const items = JSON.parse(fs.readFileSync(path.join(__dirname, 'sources.json'), 'utf8'));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 700, height: 900 }, deviceScaleFactor: 2 });
  for (const it of items) {
    await p.setContent(`<html><body style="margin:0;background:#fff"><div id="card" style="width:620px;padding:22px;box-sizing:border-box;font:400 21px/1.5 Georgia,'DejaVu Serif',serif;color:#222">
      <div style="font:700 15px Arial,sans-serif;letter-spacing:1px;color:#5a6b85;margin-bottom:10px">BUNDESRATKOMPAKT · ${esc(it.head)}</div>
      <div id="t">${esc(it.text)}</div></div></body></html>`);
    const res = await p.evaluate((marks) => {
      const node = document.getElementById('t').firstChild; const text = node.textContent;
      const card = document.getElementById('card').getBoundingClientRect();
      const lines = [];
      for (const m of marks) {
        const i = text.indexOf(m); const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + m.length);
        for (const q of r.getClientRects()) if (q.width > 2) lines.push({ x: q.x - card.x, y: q.y - card.y, w: q.width, h: q.height });
      }
      return { card: { w: card.width, h: card.height }, lines };
    }, it.mark);
    fs.mkdirSync(path.join(OUT, it.id), { recursive: true });
    await (await p.$('#card')).screenshot({ path: path.join(OUT, it.id, 'source.png') });
    fs.writeFileSync(path.join(OUT, it.id, 'source.json'), JSON.stringify({ ...res, quote: it.mark.join(' … '), url: 'https://www.' + it.url }, null, 1));
    console.log(it.id, res.lines.length, 'Zeilen markiert');
  }
  await b.close();
})();
