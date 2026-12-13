import assert from 'node:assert/strict';
import { dependency } from './paths.mjs';
import { server } from './serve.mjs';

export async function session(callback) {
  const local = await server();
  let browser;
  try {
    browser = await dependency('playwright').chromium.launch({
      headless: true,
      channel: process.env.CHANNEL || undefined,
      args: ['--enable-unsafe-swiftshader'],
    });
    const context = await browser.newContext({ viewport: { width: 940, height: 560 }, reducedMotion: 'reduce' });
    const external = [], errors = [], requests = [];
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === local.origin) {
        requests.push(url.pathname);
        return route.continue();
      }
      external.push(url.origin);
      return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
    page.on('console', m => {
      if (m.type() === 'error') { errors.push(m.text()); console.error(m.text()); }
    });
    page.setDefaultTimeout(25000);
    async function open(id, lang = 'sk', mode = 'webgl') {
      await page.goto(local.origin + '/models/?model=' + id + '&lang=' + lang);
      await page.waitForSelector('body[data-ready=true]');
      assert.equal(await page.locator('body').getAttribute('data-mode'), mode, id);
      await page.evaluate(() => document.fonts.ready);
    }
    await callback({ page, context, open, requests, errors, origin: local.origin });
    assert.deepEqual(external, [], 'Off-origin requests');
    assert.deepEqual(errors, [], 'Browser errors');
  } finally {
    await browser?.close();
    local.close();
  }
}
