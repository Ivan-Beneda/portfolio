// From a real catalogue page to a downloaded Godot source project and a playable URL.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs/promises');
const path = require('node:path');
const { decode } = require('../lib/crates.ts');
const { trace } = require('../lib/trails.ts');
const { alternatives, exercises } = require('../lib/level-options.ts');
const { crc32 } = require('node:zlib');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => {
  await browser?.close();
});
async function open(t, id, lang, phone) {
  const p = await browser.newPage({
    viewport: phone ? { width: 360, height: 800 } : { width: 1400, height: 915 },
    hasTouch: phone,
    isMobile: phone,
    reducedMotion: 'reduce',
  });
  p.setDefaultTimeout(18000);
  const errors = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.on('request', (req) => {
    if (new URL(req.url()).pathname.startsWith('/api/') && req.method() !== 'GET') {
      const v = req.postDataJSON();
      if (req.method() !== 'POST' || v?.action !== 'solve' || !decode(v.level))
        errors.push('unexpected API mutation');
    }
  });
  t.after(async () => {
    await p.context().close();
    assert.deepEqual(errors, []);
  });
  await p.goto(new URL('/?p=' + id + '&lang=' + lang, base).href, {
    waitUntil: 'domcontentloaded',
  });
  await p.locator('[data-ready=yes]').waitFor();
  return p;
}
async function download(p, selector, phone) {
  const [event] = await Promise.all([
    p.waitForEvent('download'),
    phone ? p.tap(selector) : p.locator(selector).press('Enter'),
  ]);
  return { name: event.suggestedFilename(), data: await fs.readFile(await event.path()) };
}
function unpack(bytes) {
  const members = new Map();
  let i = 0;
  while (bytes.readUInt32LE(i) === 0x04034b50) {
    const n = bytes.readUInt16LE(i + 26),
      size = bytes.readUInt32LE(i + 18);
    const name = bytes.toString('utf8', i + 30, i + 30 + n);
    const data = bytes.subarray(i + 30 + n, i + 30 + n + size);
    assert.equal(bytes.readUInt32LE(i + 14), crc32(data));
    members.set(name, data);
    i += 30 + n + size;
  }
  return members;
}
for (const lang of ['sk', 'en'])
  test(
    'Level Kit ' + lang + ' compares four costs, exports, and wins through the playable link',
    async (t) => {
      const phone = lang === 'en',
        p = await open(t, 'editor', lang, phone);
      const act = (sel) => (phone ? p.tap(sel) : p.locator(sel).press('Enter'));
      await act('.kitExample');
      const board = decode(exercises[0].map),
        plans = alternatives(board).routes;
      const selector = '.kitLegend select';
      assert.equal(await p.locator('.kitChoiceList button').count(), 4);
      const buttons = p.locator('.kitChoiceList button');
      for (let i = 0; i < 4; i++) {
        await p.selectOption(selector, '' + i);
        assert.equal(await buttons.nth(i).getAttribute('aria-pressed'), 'true');
        assert.equal(
          await p.locator('.kitCode').textContent(),
          trace(board, plans[i].path).solution,
        );
      }
      const moves = trace(board, plans[3].path).solution;
      await p.locator('.kitPlayer input').press('End');
      assert.equal(await p.locator('.tiles .tile-B').count(), 3);
      assert.equal(await p.locator('.tiles button:enabled').count(), 0);
      await act('.kitReturn');
      await act('.kitPlateHeader > div:first-child button:nth-child(2)');
      await p.locator('.kitModel .tile-b .kitSprite').first().waitFor({ state: 'attached' });
      assert.equal(await p.locator('.kitModel .tile-b .kitSprite').count(), 3);
      const zip = await download(p, '.kitPack', phone);
      assert.equal(zip.name, 'Crate-Trail-Godot.zip');
      const entries = unpack(zip.data);
      assert.equal(entries.size, 13);
      assert.equal(entries.get('selected.lurd').toString(), moves + '\n');
      assert.equal(entries.get('level.xsb').toString().trim().split('\n').length, 7);
      assert.match(
        entries.get('Main.tscn').toString(),
        new RegExp('selected = 3\\nenglish = ' + phone),
      );
      for (const k of ['Depot.gd', 'Freight.gd', 'pieces.webp', 'classic.webp']) {
        const expected = await fs.readFile(
          'public/' + (k.endsWith('.gd') ? 'level-kit/' : 'freight/') + k,
        );
        if (k.endsWith('.gd'))
          assert.equal(entries.get(k).toString(), expected.toString().replace(/\r\n/g, '\n'));
        else assert.deepEqual(entries.get(k), expected);
      }
      if (process.env.LEVEL_OUTPUT) {
        const dest = path.join(process.env.LEVEL_OUTPUT, 'Crate-Trail-Godot-' + lang + '.zip');
        await fs.writeFile(dest, zip.data, { flag: 'wx' });
        assert.deepEqual(await fs.readFile(dest), zip.data);
      }
      await act('.kitSends a');
      await p.waitForSelector('[data-ready=yes] .dpad');
      assert.equal(await p.locator('select').inputValue(), '-1');
      for (const c of moves)
        await p.keyboard.press(
          { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight' }[c.toLowerCase()],
        );
      await p.getByText(phone ? 'Solved!' : 'Hotovo!', { exact: true }).waitFor();
      assert.equal(await p.locator('.records').count(), 0);
    },
  );
test('A conflicting goal, blocked pair and dead square can be distinguished and repaired', async (t) => {
  const p = await open(t, 'editor', 'en', false);
  await p.selectOption('.kitExamples select', 'tie');
  await p.locator('.kitDistance').waitFor();
  assert.match(await p.innerText('.notice'), /same target/);
  await p.locator('.kitDistance button').last().click();
  assert.ok((await p.locator('.kitIndex').count()) >= 3);
  assert.ok((await p.locator('.kitCross').count()) >= 1);
  await p.selectOption('.kitExamples select', 'jam');
  assert.match(await p.innerText('.notice'), /block each other/);
  await p.selectOption('.kitExamples select', 'corner');
  assert.match(await p.innerText('.notice'), /dead square/);
  await p.selectOption('.kitExamples select', 'lifts');
  const before = await p.innerText('.kitCode');
  await p.locator('.kitFold summary').last().click();
  await p.fill('.kitPaste input', before.toLowerCase());
  await p.click('.kitPaste button');
  assert.match(await p.innerText('.kitFeedback'), /uppercase/);
  assert.equal(await p.locator('.kitCode').textContent(), before);
  await p.fill('.kitPaste input', 'ud' + before);
  await p.click('.kitPaste button');
  assert.match(await p.innerText('.kitFeedback'), /Valid route/);
  assert.equal(await p.locator('.kitCode').textContent(), 'ud' + before);
  assert.equal(await p.inputValue('.kitLegend select'), '4');
  await p.locator('.kitRun').press('Enter');
  await p.locator('.kitChoiceList button').first().waitFor();
  assert.equal(await p.locator('.kitChoiceList button').count(), 4);
  await p.getByRole('button', { name: 'Blank map', exact: true }).click();
  await p.locator('.kitRun').press('Enter');
  assert.match(await p.innerText('.notice'), /Place one player/);
  assert.equal(await p.locator('.kitPack').count(), 0);
  await p.locator('.kitRun').press('Control+z');
  assert.equal(await p.locator('.tiles .tile-b').count(), 3);
});
test('The plan remains editable when model art fails and retry restores the sprites', async (t) => {
  const p = await open(t, 'editor', 'en', true);
  const match = '**/freight/pieces.webp';
  await p.route(match, (r) => r.abort());
  await p.getByRole('button', { name: 'Model', exact: true }).tap();
  await p.locator('.notice').filter({ hasText: 'did not load' }).waitFor();
  assert.equal(await p.locator('.kitModel').count(), 0);
  assert.equal(await p.locator('.tiles button:enabled').count(), 25);
  await p.unroute(match);
  await p.getByRole('button', { name: 'Model', exact: true }).tap();
  await p.locator('.kitModel .tile-b .kitSprite').first().waitFor();
});
test('A damaged Godot template never starts a download', async (t) => {
  const p = await open(t, 'editor', 'sk', true);
  await p.tap('.kitExample');
  await p.route('**/level-kit/Depot.gd', (r) => r.fulfill({ status: 200, body: 'invalid' }));
  let count = 0;
  p.on('download', () => count++);
  await p.tap('.kitPack');
  await p.locator('.kitFeedback').filter({ hasText: 'Nepodarilo' }).waitFor();
  assert.equal(count, 0);
  assert.equal(await p.locator('.kitChoiceList button').count(), 4);
});
