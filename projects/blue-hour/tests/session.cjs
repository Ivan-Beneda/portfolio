const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { serve } = require('../tools/serve.cjs');
const { once } = require('node:events');
const { createHash } = require('node:crypto');
const sharp = require('sharp');
const hash = (b) => createHash('sha256').update(b).digest('hex');
async function launch(disableGPU = false) {
  const browser = await chromium.launch({
    channel: process.env.CHANNEL || 'msedge',
    headless: true,
    args: disableGPU ? ['--disable-webgl'] : [],
  });
  return browser;
}
async function withServer(run, disableGPU = false) {
  const { server, origin, base } = await serve(process.argv[2]);
  let browser;
  try {
    browser = await launch(disableGPU);
    console.log('Engine', browser.version(), disableGPU ? 'WebGL disabled' : '');
    await run({ browser, origin, base });
  } finally {
    await browser?.close();
    server.close();
    if (server.listening) await once(server, 'close');
  }
}
async function pageAt(env, opts = {}) {
  const { browser, origin, base } = env;
  const p = await browser.newPage({
    viewport: { width: 1366, height: 800 },
    reducedMotion: 'reduce',
    acceptDownloads: true,
    ...opts,
  });
  p.setDefaultTimeout(15500);
  const errors = [],
    requests = [],
    offsite = [];
  p.on('console', (c) => {
    if (c.type() === 'error') errors.push(c.text().slice(0, 320));
  });
  p.on('pageerror', (err) => errors.push(err.message));
  p.on('request', (req) => {
    const url = req.url();
    if (url.startsWith(origin + '/')) requests.push(url.slice(origin.length));
    else if (!url.startsWith('blob:') && !url.startsWith('data:')) offsite.push(url);
  });
  async function visit(query, path = base) {
    await p.goto(origin + path + query);
    const scope = path === '/frame' ? p.frames().find((f) => f !== p.mainFrame()) : p;
    await scope.waitForFunction(
      () =>
        document.body.dataset.ready === 'true' &&
        document.body.getAttribute('aria-busy') === 'false'
    );
    await scope.evaluate(() => document.fonts.ready);
    return scope;
  }
  async function finish() {
    assert.deepEqual(errors, []);
    assert.deepEqual(offsite, []);
    const privateData = await p.evaluate(() => [
      localStorage.length,
      sessionStorage.length,
      document.cookie,
    ]);
    assert.deepEqual(privateData, [0, 0, '']);
    await p.close();
  }
  return { p, errors, requests, offsite, visit, finish };
}
async function snapDownload(p, button = '#save') {
  const [download] = await Promise.all([p.waitForEvent('download'), p.locator(button).click()]);
  assert.match(download.suggestedFilename(), /^blue-hour-[a-z-]+-\d{4}-\d+x\d+\.png$/);
  const stream = await download.createReadStream();
  const parts = [];
  for await (const part of stream) parts.push(part);
  const raw = Buffer.concat(parts);
  const info = await sharp(raw).metadata();
  assert.equal(info.format, 'png');
  assert.ok(!info.exif && !info.xmp && !info.iptc);
  assert.ok(download.suggestedFilename().endsWith(info.width + 'x' + info.height + '.png'));
  const preview = await sharp(raw).resize(180, 120).removeAlpha().raw().toBuffer();
  assert.ok(Math.max(...preview) - Math.min(...preview) > 68);
  return { width: info.width, height: info.height, hash: hash(raw), size: raw.length, preview };
}
module.exports = { hash, launch, pageAt, snapDownload, withServer };
