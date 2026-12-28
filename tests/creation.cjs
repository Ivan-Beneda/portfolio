const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  if (browser) await browser.close();
});
async function pageFor(slug, width = 1180) {
  const p = await browser.newPage({ viewport: { width, height: 820 }, reducedMotion: 'reduce' });
  p.setDefaultTimeout(11000);
  await p.goto(base + '/?p=' + slug, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('[data-ready=yes]');
  return p;
}
const fs = require('node:fs/promises');
const by = (p, name) => p.getByRole('button', { name, exact: true });
async function fileFor(p, name) {
  const [dl] = await Promise.all([p.waitForEvent('download'), by(p, name).click()]);
  if (process.env.QA_EXPORT)
    await dl.saveAs(require('node:path').join(process.env.QA_EXPORT, dl.suggestedFilename()));
  return fs.readFile(await dl.path());
}
test('Pixel Forge single-click and stepped drag undo, redo, fill, mirror, duplicate, save, reopen', async () => {
  const p = await pageFor('pixels');
  try {
    const c = p.locator('.pixelBoard canvas');
    const sample = async (x, y) =>
      c.evaluate(
        (c, [x, y]) => [...c.getContext('2d').getImageData(24 * x + 10, 24 * y + 10, 1, 1).data],
        [x, y],
      );
    const ink = [165, 139, 255, 255],
      clear = [0, 0, 0, 0];
    await by(p, 'Duplikovať').click();
    await by(p, 'Vyčistiť').click();
    await by(p, 'Zrkadliť ťahy').click();
    const r = await c.boundingBox();
    await p.mouse.move(r.x + 5, r.y + 5);
    await p.mouse.down();
    await p.mouse.move(r.x + 5, r.y + r.height - 5);
    await p.mouse.up();
    for (const x of [0, 15]) assert.deepEqual(await sample(x, 10), ink);
    await by(p, 'Späť').click();
    assert.deepEqual(await sample(0, 0), clear);
    await by(p, 'Znova').click();
    assert.deepEqual(await sample(0, 0), ink);
    await by(p, 'Výplň').click();
    await c.click();
    assert.deepEqual(await sample(4, 4), ink);
    await by(p, 'Uložiť').click();
    await by(p, 'Odstrániť snímku').click();
    await by(p, 'Otvoriť').click();
    const png = await fileFor(p, 'PNG');
    assert.equal(png.readUInt32BE(16), 32);
    assert.equal(png.readUInt32BE(20), 16);
    await by(p, 'Snímka 2').click();
    assert.deepEqual(await sample(4, 4), ink);
    await c.focus();
    await c.press('Home');
    await c.press('ArrowDown');
    await c.press('ArrowRight');
    await c.press('e');
    await c.press('Space');
    assert.deepEqual(await sample(1, 1), clear);
    await c.press('Control+z');
    assert.deepEqual(await sample(1, 1), ink);
  } finally {
    await p.close();
  }
});
test('Eight-frame strip round trip, APNG is exported independently of guides', async () => {
  const p = await pageFor('pixels', 390);
  try {
    await by(p, 'Žeravík').click();
    await by(p, 'Predošlá snímka').click();
    assert.equal(await p.locator('.frames button').count(), 8);
    assert.equal(await by(p, 'Duplikovať').isDisabled(), true);
    const bytes = await fileFor(p, 'APNG');
    assert.equal(bytes.readUInt32BE(16), 16);
    assert.equal(bytes.toString('latin1').split('fcTL').length - 1, 8);
    const png = await fileFor(p, 'PNG');
    assert.equal(png.readUInt32BE(16), 128);
    const input = p.locator('input[type=file]');
    await input.setInputFiles({ name: 'loop.png', mimeType: 'image/apng', buffer: bytes });
    await p.locator('.studioFoot [role=status]').filter({ hasText: 'APNG načítaný' }).waitFor();
    assert.deepEqual(await fileFor(p, 'APNG'), bytes);
    await by(p, 'Odstrániť snímku').click();
    await input.setInputFiles({ name: 'strip.png', mimeType: 'image/png', buffer: png });
    await p.locator('.studioFoot [role=status]').filter({ hasText: 'palete' }).waitFor();
    assert.equal(await p.locator('.frames button').count(), 8);
    assert.deepEqual(await fileFor(p, 'PNG'), png);
  } finally {
    await p.close();
  }
});
test('Loop Deck saves a swung sequence, mutes across bars, exports WAV and MIDI and undoes a change', async () => {
  const p = await pageFor('tune');
  try {
    await by(p, 'Prehrať').click();
    await p.locator('.beat button.on').first().waitFor();
    await by(p, 'Zastaviť').click();
    await by(p, 'Vyčistiť').click();
    await p.locator('.beat button').first().click();
    await by(p, 'Uložiť').click();
    await by(p, 'Pôvodný rytmus').click();
    await by(p, 'Otvoriť').click();
    assert.equal(await p.locator('.beat button[aria-pressed=true]').count(), 1);
    await by(p, 'Ostrovy · 92 BPM').click();
    await by(p, 'Duplikovať takt').click();
    await by(p, 'Stíšiť stopu Kick').click();
    assert.equal(await p.locator('.deckRow[data-muted=true]').count(), 1);
    await by(p, 'Uložiť').click();
    const wav = await fileFor(p, 'WAV');
    assert.equal(wav.readUInt32LE(40), Math.round((3 * 44100 * 240) / 92) * 2);
    assert.equal(wav.length, wav.readUInt32LE(40) + 44);
    const mid = await fileFor(p, 'MIDI');
    assert.equal(mid.toString('ascii', 0, 4), 'MThd');
    assert.equal(mid.readUInt32BE(18), mid.length - 22);
    await by(p, 'Odstrániť takt').click();
    assert.equal(await by(p, 'Takt 3').count(), 0);
    await by(p, 'Späť').click();
    assert.equal(await by(p, 'Takt 3').count(), 1);
    await by(p, 'Pôvodný rytmus').click();
    await by(p, 'Otvoriť').click();
    assert.deepEqual(await fileFor(p, 'WAV'), wav);
  } finally {
    await p.close();
  }
});
test('Small screen uses two banks of eight steps, keyboard arrows and the old saved format', async () => {
  const p = await pageFor('tune', 320);
  try {
    await p.evaluate(() =>
      localStorage.setItem('ib.song', JSON.stringify({ p: Array(8).fill('0'.repeat(16)), b: 145 })),
    );
    await by(p, 'Otvoriť').click();
    assert.equal(await p.getByRole('slider', { name: 'BPM' }).inputValue(), '145');
    assert.equal(await p.locator('.beat button').count(), 64);
    await p.locator('[data-cell="7"]').focus();
    await p.keyboard.press('ArrowRight');
    await p.waitForSelector('[data-cell="8"]:focus');
    await p.keyboard.press('Space');
    assert.equal(await p.locator('[data-cell="8"]').getAttribute('aria-pressed'), 'true');
    await p.keyboard.press('ArrowLeft');
    await p.waitForSelector('[data-cell="7"]:focus');
    const doc = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
    assert.equal(doc[0], doc[1]);
  } finally {
    await p.close();
  }
});
