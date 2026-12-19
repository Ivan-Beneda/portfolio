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
test('Drag builds a wall in one undoable stroke, then keyboard paints and transforms preserve valid control', async () => {
  const p = await pageFor('editor');
  try {
    const c = p.locator('.tiles');
    const r = await c.boundingBox();
    const point = (x, y) => [r.x + ((x + 0.5) * r.width) / 7, r.y + ((y + 0.5) * r.height) / 7];
    await p.mouse.move(...point(1, 2));
    await p.mouse.down();
    await p.mouse.move(...point(5, 2));
    await p.mouse.up();
    assert.equal(await c.locator('.tile-X').count(), 29);
    await by(p, 'Späť').click();
    assert.equal(await c.locator('.tile-X').count(), 24);
    await by(p, 'Obnoviť').click();
    assert.equal(await c.locator('.tile-X').count(), 29);
    await by(p, 'Podlaha').click();
    await by(p, 'Stena 2, 3').focus();
    await p.keyboard.press('ArrowRight');
    await p.keyboard.press('Space');
    await by(p, 'Podlaha 3, 3').waitFor();
    await by(p, 'Otočiť mapu').click();
    await by(p, 'Preklopiť mapu').click();
    assert.equal(await c.locator('.tile-X').count(), 28);
  } finally {
    await p.close();
  }
});
test('Solve, examine final move, round-trip XSB, handle invalid files and play a shared map', async () => {
  const p = await pageFor('editor', 390);
  try {
    await by(p, 'Overiť riešenie').click();
    await p.locator('.notice').filter({ hasText: '8' }).waitFor();
    await by(p, 'Prehrať riešenie').click();
    await p.locator('.tiles .tile-B').waitFor();
    assert.equal(await p.locator('.tiles button:enabled').count(), 0);
    const xsb = await fileFor(p, 'Export mapy XSB');
    assert.equal(xsb.toString().trim().split('\n').length, 7);
    const moves = await fileFor(p, 'LURD');
    assert.equal(moves.toString().trim().length, 8);
    await by(p, 'Prázdna mapa').click();
    const input = p.locator('input[type=file]');
    await input.setInputFiles({
      name: 'invalid.xsb',
      mimeType: 'text/plain',
      buffer: Buffer.from('bad'),
    });
    await p.locator('.notice').filter({ hasText: 'Vyber jednu' }).waitFor();
    await input.setInputFiles({ name: 'test.xsb', mimeType: 'text/plain', buffer: xsb });
    await p.locator('.notice').filter({ hasText: 'načítaná' }).waitFor();
    await by(p, 'Overiť riešenie').click();
    await p.getByRole('link', { name: 'Hrať', exact: true }).click();
    await p.waitForSelector('[data-ready=yes] .dpad');
    assert.equal(await p.getByRole('combobox').inputValue(), '-1');
    for (const key of moves.toString().trim())
      await p.keyboard.press(
        { u: 'ArrowUp', d: 'ArrowDown', r: 'ArrowRight', l: 'ArrowLeft' }[key.toLowerCase()],
      );
    await p.getByText('Hotovo!', { exact: true }).waitFor();
    assert.equal(await p.locator('.records').count(), 0);
  } finally {
    await p.close();
  }
});
test('Tile selection walks around the crate, dead cells are indicated, stage 16 is playable', async () => {
  const p = await pageFor('crates', 320);
  try {
    await by(p, 'Podlaha 5, 4').click();
    assert.equal(await p.locator('.yardCounts b').first().innerText(), '4');
    await by(p, 'Späť').click();
    await by(p, 'Obnoviť ťah').click();
    await by(p, 'Slepé polia').click();
    assert.ok((await p.locator('.tiles [data-dead=yes]').count()) > 0);
    await p.locator('.corridors button').last().click();
    assert.equal(await p.getByRole('combobox').inputValue(), '15');
    assert.equal(await p.locator('.yardCounts b').last().innerText(), '46');
    await by(p, 'Nápoveda').click();
    await p.locator('.notice').filter({ hasText: '46' }).waitFor();
  } finally {
    await p.close();
  }
});
test('Flux hard mode win, review and undo preserve the submitted human inputs', async () => {
  const p = await pageFor('flux');
  const submitted = [];
  p.on('request', (r) => {
    if (r.url().includes('api/arcade') && r.method() === 'POST') submitted.push(r.postDataJSON());
  });
  try {
    await p.getByRole('combobox').selectOption('3');
    for (const c of '033264223011') await by(p, 'Stĺpec ' + (+c + 1)).click();
    await p.locator('.records small', { hasText: 'Overené' }).waitFor();
    assert.equal(submitted.length, 1);
    assert.equal(submitted[0].inputs, '033264223011');
    assert.equal(submitted[0].stage, 2);
    await by(p, 'Rozobrať').click();
    await by(p, 'Začiatok').click();
    assert.equal(await p.locator('.flux .disc.d0').count(), 42);
    await by(p, 'Ďalší ťah').click();
    assert.equal(await p.locator('.flux .disc.d1').count(), 1);
    await by(p, 'Späť do hry').click();
    assert.equal(await p.locator('.glowing').count(), 4);
    await by(p, 'Späť').click();
    assert.equal(await p.locator('.glowing').count(), 0);
    assert.equal(submitted.length, 1);
  } finally {
    await p.close();
  }
});
test('Every exercise is solvable with touch-sized controls and never posts to the scoreboard', async () => {
  const p = await pageFor('flux', 320);
  const posts = [];
  p.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/arcade')) posts.push(1);
  });
  try {
    await p.getByRole('combobox').selectOption('4');
    await by(p, 'Stĺpec 1').click();
    await by(p, 'Nápoveda').click();
    assert.equal(await p.locator('.flux [data-tip=true]').count(), 1);
    for (let i = 0; i < 12; i++) {
      await by(p, 'Úloha ' + (i + 1)).click();
      await p.keyboard.press('454534533455'[i]);
      await p.locator('.problemResult[data-win=true]').waitFor();
    }
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320);
    assert.equal(posts.length, 0);
  } finally {
    await p.close();
  }
});
test('Flux in a local two player game marks a winning column before the last move', async () => {
  const p = await pageFor('flux', 390);
  try {
    await p.getByRole('combobox').selectOption('2');
    for (const col of [1, 2, 1, 2, 1, 2]) await by(p, 'Stĺpec ' + col).click();
    await by(p, 'Víťazné stĺpce').click();
    assert.equal(await p.locator('.flux [data-mark=one]').count(), 1);
    assert.equal(await p.locator('.flux [data-mark=two]').count(), 1);
    await by(p, 'Stĺpec 1').click();
    assert.equal(await p.locator('.glowing').count(), 4);
  } finally {
    await p.close();
  }
});
