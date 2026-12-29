// Real browser interaction with the shipped module, in clean contexts. No fixtures in storage.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const { arrange, example, amend, plus, seats } = require('../public/play/kolobeh/plan.mjs');
const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
const destination = process.env.KO_DIR;
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge' });
});
test.after(async () => browser?.close());

async function open(
  t,
  {
    width = 1280,
    height = 960,
    lang = 'sk',
    week = 'exam',
    host = false,
    zone = 'Europe/Bratislava',
  } = {},
) {
  const phone = width < 600,
    errors = [],
    writes = [],
    page = await browser.newPage({
      locale: lang === 'sk' ? 'sk-SK' : 'en-GB',
      timezoneId: zone,
      viewport: { width, height },
      reducedMotion: 'reduce',
      isMobile: phone,
      hasTouch: phone,
    });
  t.after(() => page.close());
  page.setDefaultTimeout(16000);
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 200)));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), new URL(r.url()).pathname]);
  });
  page.on('request', (req) => {
    const u = new URL(req.url());
    if (
      u.origin === base.origin &&
      req.method() !== 'GET' &&
      req.method() !== 'HEAD' &&
      !u.pathname.startsWith('/cdn-cgi/')
    )
      writes.push(u.pathname);
  });
  const url = new URL(
    host ? '?p=kolobeh&lang=' + lang : 'play/kolobeh/?lang=' + lang + '&week=' + week,
    base,
  );
  const res = await page.goto(url.href, { waitUntil: 'domcontentloaded' });
  assert.equal(res.status(), 200);
  const frame = host ? page.frameLocator('.labStage iframe') : page;
  const q = (sel) => frame.locator(sel);
  await q('body[data-ready=true]').waitFor();
  await q('body').evaluate(async (el) => {
    await el.ownerDocument.fonts.ready;
  });
  const press = async (id) => (phone ? q('#' + id).tap() : q('#' + id).press('Enter'));
  const check = async () => {
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
      false,
    );
    assert.equal(
      await q('html').evaluate((e) => e.scrollWidth > e.ownerDocument.defaultView.innerWidth + 1),
      false,
    );
    if (!host)
      assert.deepEqual(
        await page.evaluate(() => [localStorage.length, sessionStorage.length]),
        [0, 0],
      );
  };
  return { page, q, press, check };
}

async function keep(name, data) {
  if (!destination) return;
  const file = path.join(destination, name);
  await fs.writeFile(file, data, { flag: 'wx' });
  assert.deepEqual(await fs.readFile(file), data);
}
async function inspectICS(page, q, press, s, en, name) {
  const [file] = await Promise.all([page.waitForEvent('download'), press('ics')]);
  assert.equal(file.suggestedFilename(), 'Kolobeh-' + s.first + '-' + (en ? 'EN' : 'SK') + '.ics');
  const raw = await fs.readFile(await file.path());
  const content = raw.toString('utf8');
  assert.equal(Buffer.compare(raw, Buffer.from(content)), 0);
  assert.ok(content.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
  const lines = content.replaceAll('\r\n ', '');
  assert.ok(lines.startsWith('BEGIN:VCALENDAR\r\n') && lines.endsWith('\r\nEND:VCALENDAR\r\n'));
  const events = lines.split('BEGIN:VEVENT\r\n').slice(1);
  const expected = arrange(s).loans;
  assert.equal(events.length, expected.length);
  assert.equal(new Set(events.map((row) => row.match(/^UID:(.*)$/m)[1])).size, events.length);
  for (const [k, e] of events.entries()) {
    const { start, end, i } = expected[k];
    assert.ok(
      e.includes('DTSTART;VALUE=DATE:' + plus(s.first, start).replaceAll('-', '') + '\r\n'),
    );
    assert.ok(e.includes('DTEND;VALUE=DATE:' + plus(s.first, end).replaceAll('-', '') + '\r\n'));
    assert.ok(e.includes(' · ' + seats[i]));
    assert.match(e, en ? /DESCRIPTION:Hand over/ : /DESCRIPTION:Odovzdať/);
    assert.doesNotMatch(e, /ATTENDEE|ORGANIZER|TRIGGER|LOCATION|https?:|@gmail/);
  }
  assert.equal(await q('.paper tbody tr').count(), events.length);
  await keep(name + '.ics', raw);
  return raw;
}
async function sheet(page, name) {
  const b = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  assert.equal(b.toString('ascii', 0, 4), '%PDF');
  assert.equal((b.toString('binary').match(/\/Type\s*\/Page\b/g) || []).length, 1);
  await keep(name + '.pdf', b);
}

for (const en of [false, true]) {
  const lang = en ? 'en' : 'sk';
  test('Kolobeh · compare changes without moving a promise early · ' + lang, async (t) => {
    const { page, q, press, check } = await open(t, {
      lang,
      width: en ? 375 : 1240,
      height: en ? 812 : 930,
    });
    const sample = example('exam');
    if (en) await press('r-view');
    assert.equal(await q('.ratio').innerText(), '5 / 6');
    const first = await inspectICS(page, q, press, sample, en, lang + '-exam');
    await press('resolve-1');
    assert.equal(await q('#variants button').count(), 3);
    assert.equal(await q('tr.changed').count(), 6);
    assert.equal(await q('#ics').count(), 0);
    assert.equal(await q('#fixed').inputValue(), '0');
    await press('choice-1');
    assert.equal(await q('tr.changed').count(), 1);
    await press('choice-2');
    assert.equal(await q('#copies').inputValue(), '1');
    await press('cancel');
    assert.equal(await q('.ratio').innerText(), '5 / 6');
    await press('resolve-1');
    await press('apply');
    assert.equal(await q('.ratio').innerText(), '6 / 6');
    assert.ok((await q('.chain tbody tr').first().innerText()).includes('B'));
    const all = await inspectICS(page, q, press, amend(sample, 0, { pin: -1 }), en, lang + '-six');
    await sheet(page, lang + '-six');
    await press('undo');
    assert.deepEqual(await inspectICS(page, q, press, sample, en, lang + '-undo'), first);
    await press('redo');
    assert.deepEqual(
      await inspectICS(page, q, press, amend(sample, 0, { pin: -1 }), en, lang + '-redo'),
      all,
    );
    await press('undo');
    await press('resolve-1');
    await press('choice-2');
    await press('apply');
    assert.equal(await q('#copies').inputValue(), '2');
    assert.equal(await q('td.promised').count(), 1);
    assert.equal(await q('.chain tbody tr:first-child .owner').count(), 2);
    assert.ok(await q('#redo').isDisabled());
    await press('seminar');
    if (en) await press('r-view');
    assert.equal(await q('.ratio').innerText(), '8 / 8');
    await inspectICS(page, q, press, example('seminar'), en, lang + '-seminar');
    await sheet(page, lang + '-seminar');
    await press('loan-4');
    assert.equal(await q('#span').inputValue(), '2');
    assert.equal(await q('#who-4').getAttribute('aria-pressed'), 'true');
    await press('lang');
    assert.equal(await q('html').getAttribute('lang'), en ? 'sk' : 'en');
    assert.equal(await q('#span').inputValue(), '2');
    await check();
  });
}

test('Kolobeh · real year entry, undo and civil dates in a negative UTC offset', async (t) => {
  const { page, q, press, check } = await open(t, { lang: 'en', zone: 'America/Los_Angeles' });
  await q('#first').focus();
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  for (const k of '2028') await page.keyboard.press(k);
  assert.equal(await q('#first').inputValue(), '2028-03-08');
  assert.equal(await q('#date-review').isVisible(), true);
  assert.match(await q('#date-message').innerText(), /2028.*fixed dates/);
  await page.keyboard.press('Escape');
  assert.equal(await q('#first').inputValue(), '2027-03-08');
  await q('#first').fill('2100-01-01');
  assert.ok(await q('#date-apply').isDisabled());
  await press('date-cancel');
  for (const val of ['2028-02-26', '2027-03-12', '2027-11-05', '2099-12-31']) {
    await q('#first').fill(val);
    await press('date-apply');
    const ex = amend({ ...example('exam'), first: val }, 0, { pin: -1 });
    await inspectICS(page, q, press, ex, true, 'edge-' + val);
    assert.equal(await q('#first').inputValue(), val);
    await sheet(page, 'edge-' + val);
    await press('undo');
    assert.equal(await q('#first').inputValue(), '2027-03-08');
    assert.equal(await q('.ratio').innerText(), '5 / 6');
  }
  await check();
});

for (const [lang, width, height] of [
  ['sk', 1366, 960],
  ['en', 390, 844],
  ['sk', 320, 640],
]) {
  test(
    'Kolobeh · portfolio download, independent seminar and rotation · ' + lang + ' ' + width,
    async (t) => {
      const { q, press, check, page } = await open(t, { width, height, lang, host: true });
      await page.locator('[data-ready=yes]').waitFor();
      assert.equal(await page.locator('#detail-main h1').innerText(), 'Kolobeh');
      const shortcut = page.locator('.labShortcut[href*="week=seminar"]');
      assert.equal(
        await shortcut.getAttribute('href'),
        '/play/kolobeh/?lang=' + lang + '&week=seminar',
      );
      assert.equal(await page.locator('a[href$="/tree/main/public/play/kolobeh"]').count(), 1);
      const fit = async () => {
        await page.waitForFunction(() => {
          const f = document.querySelector('.labStage iframe');
          const app = f?.contentDocument?.querySelector('#app');
          return (
            app && Math.abs(f.contentWindow.innerHeight - app.getBoundingClientRect().height) < 3
          );
        });
        await check();
      };
      await fit();
      if (width < 600) await press('r-view');
      await press('resolve-1');
      await press('choice-1');
      await fit();
      assert.equal(await q('.changed').count(), 1);
      await press('apply');
      await fit();
      await press('loan-1');
      await press('pin');
      assert.equal(await q('#fixed').inputValue(), '6');
      if (width < 600) await press('r-view');
      const sample = example('exam');
      sample.rows[1].marks[6] = 1;
      sample.rows[1].pin = 6;
      await inspectICS(page, q, press, sample, lang === 'en', 'portfolio-' + lang + '-' + width);
      const other = await Promise.all([
        page.waitForEvent('popup'),
        width < 600 ? shortcut.tap() : shortcut.press('Enter'),
      ]).then((x) => x[0]);
      try {
        await other.locator('body[data-ready=true]').waitFor();
        assert.equal(await other.locator('html').getAttribute('lang'), lang);
        assert.equal(await other.locator('#count').inputValue(), '8');
        assert.equal(await other.locator('#copies').inputValue(), '2');
        assert.equal(await other.evaluate(() => !!window.opener), false);
      } finally {
        await other.close();
      }
      assert.equal(await q('.ratio').innerText(), '6 / 6');
      if (width < 600) {
        for (const [w, h] of [
          [844, 390],
          [1030, 720],
          [320, 572],
          [width, height],
        ]) {
          await page.setViewportSize({ width: w, height: h });
          await fit();
          assert.equal(await q('.ratio').innerText(), '6 / 6');
          assert.equal(await q('#fixed').inputValue(), '6');
        }
      }
      await press('help');
      await fit();
      await press('close-guide');
      await fit();
      assert.equal(await q('#guide').isVisible(), false);
      await check();
    },
  );
}

test('Kolobeh · restore focus after a warning, undo shortcuts and switch at the tablet breakpoint', async (t) => {
  const { q, press, check, page } = await open(t, { width: 840, height: 600 });
  const key = (k) => page.keyboard.press(k);
  const focus = () => page.evaluate(() => document.activeElement?.id);
  await q('#dot-0-0').focus();
  await key('0');
  assert.equal(await focus(), 'dismiss');
  await key('Escape');
  assert.equal(await focus(), 'dot-0-0');
  await key('ArrowRight');
  await key('2');
  assert.equal(await q('#dot-0-1').getAttribute('data-mark'), '2');
  await key('Control+z');
  assert.equal(await q('#dot-0-1').getAttribute('data-mark'), '1');
  await key('Control+y');
  assert.equal(await q('#dot-0-1').getAttribute('data-mark'), '2');
  await key('Control+z');
  await key('Control+Shift+z');
  assert.equal(await q('#dot-0-1').getAttribute('data-mark'), '2');
  await press('resolve-1');
  await page.setViewportSize({ width: 839, height: 620 });
  assert.ok(await q('#apply').isVisible());
  assert.ok(!(await q('#availability').isVisible()));
  await press('cancel');
  await press('a-view');
  await press('fresh');
  await q('#copies').selectOption('3');
  await q('#count').selectOption('8');
  for (let i = 0; i < 8; i++) {
    await press('who-' + i);
    await q('#span').selectOption('3');
  }
  await page.setViewportSize({ width: 288, height: 620 });
  await press('r-view');
  assert.equal(await q('.ratio').innerText(), '6 / 8');
  await q('.queue button').first().press('Enter');
  assert.equal(await q('#variants').count(), 0);
  await q('.compare button[id^="edit-"]').press('Enter');
  assert.ok(await q('.availability').isVisible());
  assert.equal(await q('#span').inputValue(), '3');
  await check();
});

test('Kolobeh · one grid tab stop, keyboard changes, multiple copies and guarded edits', async (t) => {
  const { page, q, press, check } = await open(t);
  const key = async (k) => page.keyboard.press(k);
  const focus = () => page.evaluate(() => document.activeElement?.id);
  await q('#who-0').focus();
  await key('ArrowRight');
  assert.equal(await focus(), 'dot-0-0');
  await key('0');
  await q('#warning').waitFor();
  assert.equal(await q('#dot-0-0').getAttribute('data-mark'), '2');
  await press('dismiss');
  await q('#who-0').focus();
  await key('Control+End');
  assert.equal(await focus(), 'dot-5-6');
  await key('0');
  await key('1');
  await key('2');
  assert.equal(await q('#dot-5-6').getAttribute('data-mark'), '2');
  await key('Home');
  assert.equal(await focus(), 'who-5');
  await key('ArrowUp');
  assert.equal(await focus(), 'who-4');
  await key('Tab');
  assert.equal(await focus(), 'span');
  await q('#fixed').selectOption('4');
  await q('#count').selectOption('3');
  assert.equal(await q('#count').inputValue(), '6');
  await q('#warning').waitFor();
  await press('dismiss');
  await q('#item').selectOption('2');
  await press('keep');
  assert.equal(await q('#item').inputValue(), '0');
  await q('#item').selectOption('2');
  await press('release');
  assert.equal(await q('#item').inputValue(), '2');
  assert.equal(await q('.grid .fixed').count(), 0);
  await press('fresh');
  await q('#count').selectOption('8');
  assert.equal(await q('.ratio').innerText(), '7 / 8');
  await q('#lead').selectOption('7');
  assert.equal(await q('.waiting .seat').getAttribute('id'), 'who-6');
  await q('#copies').selectOption('2');
  await press('who-0');
  await q('#fixed').selectOption('1');
  await press('who-1');
  await q('#fixed').selectOption('1');
  await q('#copies').selectOption('1');
  assert.equal(await q('#copies').inputValue(), '2');
  await q('#warning').waitFor();
  await press('dismiss');
  await press('who-1');
  await press('unpin');
  await q('#span').selectOption('3');
  assert.equal(await q('#span').inputValue(), '3');
  await press('pin');
  assert.ok(await q('#span').isDisabled());
  await q('#fixed').selectOption('-1');
  assert.ok(await q('#span').isEnabled());
  assert.equal(await q('.grid [tabindex="0"]').count(), 1);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await q('[data-ready=true]').waitFor();
  assert.equal(await q('.ratio').innerText(), '5 / 6');
  await check();
});
