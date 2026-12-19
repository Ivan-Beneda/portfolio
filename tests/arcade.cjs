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
const by = (p, name) => p.getByRole('button', { name, exact: true });

function guard(p) {
  const errors = [],
    posts = [];
  p.on('pageerror', (err) => errors.push(err.message));
  p.on('request', (r) => {
    if (r.url().includes('/api/arcade') && r.method() === 'POST') posts.push(r.postDataJSON());
  });
  return { errors, posts };
}
test('An Ember challenge submits once, a scrubbed replay never submits and reset returns to the start', async () => {
  const p = await pageFor('ember');
  const { errors, posts } = guard(p);
  try {
    await by(p, 'Štart').click();
    await p.keyboard.press('Space');
    await p.keyboard.press('p');
    await by(p, 'Pokračovať').click();
    await p.locator('.records small', { hasText: 'Overené' }).waitFor();
    assert.equal(posts.length, 1);
    assert.match(posts[0].inputs, /^0*10+$/);
    await by(p, 'Prehrať pokus').click();
    await by(p, 'Pauza').click();
    const scrub = p.locator('.tapeControl input');
    await scrub.focus();
    await scrub.press('Home');
    assert.equal(await scrub.inputValue(), '0');
    await scrub.press('End');
    await by(p, 'Zavrieť záznam').click();
    await by(p, 'Znova').click();
    await by(p, 'Reštart').click();
    await by(p, 'Štart').waitFor();
    assert.equal(posts.length, 1);
    assert.deepEqual(errors, []);
  } finally {
    await p.close();
  }
});
test('Practice on the fourth section, exercise rewind and check the local-only path', async () => {
  const p = await pageFor('ember', 390);
  const { errors, posts } = guard(p);
  try {
    await by(p, 'Tréning').click();
    await p.getByRole('combobox').selectOption('3');
    await by(p, '0.6×').click();
    await by(p, 'Dráha').click();
    await by(p, 'Štart').click();
    await by(p, 'Prehrať pokus').waitFor();
    await by(p, 'Vrátiť dve sekundy').click();
    await by(p, 'Pokračovať').click();
    await by(p, 'Prehrať pokus').waitFor();
    assert.equal(await p.locator('.records').count(), 0);
    assert.equal(posts.length, 0);
    assert.deepEqual(errors, []);
  } finally {
    await p.close();
  }
});
test('Luna flight input, pause, failure reason, playback, practice and landing selection', async () => {
  const p = await pageFor('luna', 320);
  const { errors, posts } = guard(p);
  try {
    await by(p, 'Štart').click();
    await p.keyboard.down('ArrowUp');
    await p.waitForTimeout(180);
    await p.keyboard.up('ArrowUp');
    await p.keyboard.press('Escape');
    await by(p, 'Pokračovať').click();
    await p.getByText('Tvrdé pristátie', { exact: true }).waitFor();
    assert.match(await p.locator('.runReport').innerText(), /rýchlosť klesania/i);
    await by(p, 'Prehrať pokus').click();
    await by(p, 'Pauza').click();
    assert.equal(await p.evaluate(() => document.documentElement.scrollWidth), 320);
    await by(p, 'Zavrieť záznam').click();
    await p.getByRole('combobox').selectOption('4');
    assert.match(await p.locator('.instructions').innerText(), /1,55/);
    await by(p, 'Tréning').click();
    await by(p, 'Štart').click();
    // The rewind action becomes available once the simulation has recorded a frame.
    await p.locator('.touch button[aria-label="Vrátiť dve sekundy"]:enabled').waitFor();
    await p.keyboard.press('z');
    await by(p, 'Pokračovať').waitFor();
    assert.equal(posts.length, 0);
    assert.deepEqual(errors, []);
  } finally {
    await p.close();
  }
});
test('Saved instruments and character travel between local tools and gameplay', async () => {
  const p = await pageFor('tune', 960);
  const { errors, posts } = guard(p);
  try {
    await by(p, 'Ostrovy · 92 BPM').click();
    await by(p, 'Uložiť').click();
    await p.locator('.studioFoot a[href*="ember"]').click();
    await p.waitForSelector('[data-ready=yes]');
    await p.locator('.workshop a[href*="pixels"]').click();
    await p.waitForSelector('[data-ready=yes]');
    await by(p, 'Vyskúšať ukážku pohybu').click();
    await by(p, 'Uložiť').click();
    await p.locator('.studioFoot a[href*="ember"]').click();
    await p.waitForSelector('[data-ready=yes]');
    await by(p, 'Vlastná postava').click();
    await by(p, 'Vlastná hudba · 92 BPM').click();
    assert.equal(await by(p, 'Vlastná postava').getAttribute('aria-pressed'), 'true');
    await by(p, 'Štart').click();
    await p.keyboard.press('p');
    await by(p, 'Pokračovať').waitFor();
    assert.equal(posts.length, 0);
    assert.deepEqual(errors, []);
  } finally {
    await p.close();
  }
});
test('Full screen keeps the play surface and gauges visible and exits cleanly where supported', async (t) => {
  const p = await pageFor('luna', 1280);
  try {
    if (!(await p.evaluate(() => document.fullscreenEnabled)))
      return t.skip('No fullscreen support');
    await by(p, 'Celá obrazovka').click();
    await by(p, 'Zmenšiť hru').waitFor();
    const ok = await p.evaluate(() => {
      const screen = document.querySelector('.screen'),
        hud = document.querySelector('.instruments');
      return (
        !!document.fullscreenElement &&
        screen.getBoundingClientRect().top >= 0 &&
        hud.getBoundingClientRect().bottom <= innerHeight
      );
    });
    assert.ok(ok);
    await by(p, 'Zmenšiť hru').click();
    await by(p, 'Celá obrazovka').waitFor();
    assert.ok(await p.evaluate(() => !document.fullscreenElement));
  } finally {
    await p.close();
  }
});
