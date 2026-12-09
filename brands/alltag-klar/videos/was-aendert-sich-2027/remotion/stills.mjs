import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'fs';
const list = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(1).map(l => l.split(' '));
const out = process.argv[3]; fs.mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: 'src/index.ts' });
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const composition = await selectComposition({ serveUrl, id: 'Lang2027', browserExecutable });
for (const [f, name] of list) {
  await renderStill({ serveUrl, composition, frame: Number(f), output: `${out}/${name}.jpeg`, imageFormat: 'jpeg', scale: 0.5, browserExecutable });
}
console.log('done', list.length);
