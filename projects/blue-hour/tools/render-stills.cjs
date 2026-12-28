// Optional asset authoring step. Produce fallback photos using the live 3D renderer.
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { build } = require('esbuild');
const sharp = require('sharp');
const { createHash } = require('node:crypto');
const root = path.resolve(__dirname, '..');
const output = process.argv[2];
if (!output) throw Error('Use node tools/render-stills.cjs NEW-FOLDER');
const origin = 'http://127.0.0.1:8397/';
const source = `
  import {createView,loadArt} from './src/scene.mjs';
  import {begin,renderState,photoPath} from './src/state.mjs';
  async function go(){
    const art=await loadArt();
    const canvas=document.querySelector('canvas');
    const view=createView(canvas,art,'high');
    window.capture=({width,height,v,t})=>{
      const s=begin('?time='+t+'&view='+v,true);
      view.draw(renderState(s),width,height);
      const data=canvas.toDataURL('image/png').split(',')[1];
      return {data,name:photoPath(s,width/height).split('/')[1]};
    };
  }
  go().catch(error=>{window.broken=String(error)});
`;
(async () => {
  const options = {
    stdin: { contents: source, resolveDir: root },
    write: false,
    bundle: true,
    nodePaths: (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean),
    loader: { '.glsl': 'text', '.frag': 'text', '.vert': 'text' },
  };
  const code = (await build(options)).outputFiles[0].contents;
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || 'msedge',
    headless: true,
  });
  const { views, times } = await import('../src/state.mjs');
  try {
    await fs.mkdir(output);
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const problems = [];
    page.on('console', (c) => {
      if (c.type() === 'error') problems.push(c.text());
    });
    page.on('pageerror', (e) => problems.push(e.message));
    await page.route('**/*', async (r) => {
      const url = r.request().url();
      if (!url.startsWith(origin)) return r.abort();
      const file = url.slice(origin.length);
      if (!file)
        return r.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><body><canvas></canvas><script src="run.js"></script>',
        });
      if (file === 'run.js')
        return r.fulfill({ contentType: 'text/javascript', body: Buffer.from(code) });
      if (!/^art\/[a-z]+\.(?:webp|png|glb\.gz)$/.test(file)) return r.abort();
      return r.fulfill({ body: await fs.readFile(path.join(root, 'assets', file)) });
    });
    await page.goto(origin);
    await page.waitForFunction(() => window.capture || window.broken);
    const broken = await page.evaluate(() => window.broken);
    if (broken) throw Error(broken);
    let total = 0;
    for (const v of views)
      for (const t of times)
        for (const [width, height] of [
          [1344, 840],
          [900, 1440],
        ]) {
          const { data, name } = await page.evaluate((args) => window.capture(args), {
            width,
            height,
            v,
            t,
          });
          assert.deepEqual(problems, []);
          assert.match(name, /^[a-z-]+\.webp$/);
          const img = sharp(Buffer.from(data, 'base64'));
          const buf = await img.webp({ quality: 86, smartSubsample: true, effort: 5 }).toBuffer();
          const file = path.join(output, name);
          const info = await sharp(buf).metadata();
          assert.deepEqual([info.width, info.height], [width, height]);
          assert.ok(buf.length > 9000 && !info.exif && !info.xmp);
          await fs.writeFile(file, buf, { flag: 'wx' });
          assert.deepEqual(await fs.readFile(file), buf);
          total += buf.length;
          console.log(name, buf.length, createHash('sha256').update(buf).digest('hex'));
        }
    console.log('Total', total);
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
