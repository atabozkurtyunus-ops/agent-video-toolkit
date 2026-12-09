// Screenshot the block of an official page that holds a quote, plus the line boxes of the quote.
//   node shot_quote.cjs <url> <out-dir> "<quote>" [--width 620] [--up 0] [--banz "search|title"]
// Writes source.png (deviceScaleFactor 3) and source.json { card:{w,h}, lines:[{x,y,w,h}], quote, url }.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2);
const opt = (n, d) => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : d; };
const [url, out, quote] = a;
const font = opt('--font', ''); const width = Number(opt('--width', '620')), up = Number(opt('--up', '0')), banz = opt('--banz', '');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1400 }, deviceScaleFactor: 3 });
  if (banz) {
    const [q, title] = banz.split('|');
    await p.goto('https://www.bundesanzeiger.de/pub/de/start?0', { waitUntil: 'networkidle', timeout: 60000 });
    const c = p.getByText('Nur technisch notwendige Cookies akzeptieren'); if (await c.count()) await c.first().click().catch(() => {});
    const box = p.locator('input[name="fulltext"]').first(); await box.fill(q); await box.press('Enter');
    await p.waitForLoadState('networkidle'); await p.getByText(title).first().click(); await p.waitForLoadState('networkidle');
  } else {
    for (let i = 0; i < 4; i++) { try { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 40000 }); break; } catch (e) { await p.waitForTimeout(3000); } }
    await p.waitForTimeout(2500);
  }
  // hide cookie banners and sticky overlays that sit over the text
  await p.addStyleTag({ content: '[class*="cookie" i],[id*="cookie" i],[class*="consent" i],[id*="consent" i]{display:none!important}' });
  if (font) await p.addStyleTag({ content: `body, body * { font-size: ${font} !important; line-height: 1.45 !important; font-family: Arial, sans-serif !important }` });
  const r = await p.evaluate(({ quote, width, up }) => {
    const norm = s => s.replace(/\s+/g, ' ');
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let full = '', map = [], n;
    while ((n = walker.nextNode())) {
      const t = n.nodeValue; if (!t) continue;
      for (let i = 0; i < t.length; i++) {
        if (/\s/.test(t[i])) continue;
        full += t[i]; map.push([n, i]);
      }
    }
    const q = quote.replace(/\s+/g, ''); const k = full.indexOf(q);
    if (k < 0) return { error: 'quote not found' };
    const range = document.createRange();
    range.setStart(map[k][0], map[k][1]); const e = map[k + q.length - 1]; range.setEnd(e[0], e[1] + 1);
    let c = range.commonAncestorContainer; if (c.nodeType === 3) c = c.parentElement;
    while (c && getComputedStyle(c).display.startsWith('inline')) c = c.parentElement;
    for (let i = 0; i < up && c.parentElement; i++) c = c.parentElement;
    for (let x = c; x && x !== document.body; x = x.parentElement) {
      if (x.hidden) x.hidden = false; x.removeAttribute('aria-hidden');
      const st = getComputedStyle(x);
      if (st.display === 'none') x.style.display = 'block';
      if (st.visibility === 'hidden') x.style.visibility = 'visible';
      if (st.maxHeight !== 'none' || st.height === '0px') { x.style.maxHeight = 'none'; x.style.height = 'auto'; }
      if (st.overflow === 'hidden') x.style.overflow = 'visible';
      if (st.opacity === '0') x.style.opacity = '1';
    }
    c.id = '__card'; c.style.width = width + 'px'; c.style.maxWidth = width + 'px'; c.style.boxSizing = 'border-box';
    c.style.background = '#ffffff'; c.style.padding = '18px 22px'; c.style.margin = '0';
    const cr = c.getBoundingClientRect();
    const lines = [...range.getClientRects()].filter(q => q.width > 2).map(q => ({ x: q.x - cr.x, y: q.y - cr.y, w: q.width, h: q.height }));
    // merge rects on the same line
    const m = []; lines.sort((A, B) => A.y - B.y || A.x - B.x).forEach(l => { const L = m[m.length - 1];
      if (L && Math.abs(L.y - l.y) < 4) { const x2 = Math.max(L.x + L.w, l.x + l.w); L.x = Math.min(L.x, l.x); L.w = x2 - L.x; L.h = Math.max(L.h, l.h); } else m.push({ ...l }); });
    return { card: { w: cr.width, h: cr.height }, lines: m };
  }, { quote, width, up });
  if (r.error) { console.error(r.error); process.exit(1); }
  fs.mkdirSync(out, { recursive: true });
  await p.locator('#__card').scrollIntoViewIfNeeded();
  await p.locator('#__card').screenshot({ path: path.join(out, 'source.png') });
  fs.writeFileSync(path.join(out, 'source.json'), JSON.stringify({ ...r, quote, url: banz ? 'bundesanzeiger.de' : url }, null, 1));
  console.log(out, r.lines.length, 'lines', Math.round(r.card.w) + 'x' + Math.round(r.card.h));
  await b.close();
})();
