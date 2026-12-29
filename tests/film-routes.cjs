const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

test('Switch between gameplay recordings with keyboard and touch, captions and seek', async () => {
  const { footage } = await import('../lib/films.js');
  const base = process.env.QA_BASE || process.env.BASE_URL || 'http://127.0.0.1:5173/';
  const b = await chromium.launch({ channel: 'msedge' });
  try {
    for (const [id, routes] of Object.entries(footage)) {
      for (const en of [false, true]) {
        const lang = en ? 'en' : 'sk';
        const page = await b.newPage({
          viewport: { width: en ? 375 : 1334, height: 805 },
          isMobile: en, hasTouch: en, reducedMotion: 'reduce',
        });
        page.setDefaultTimeout(75000);
        const trouble = [];
        page.on('pageerror', (err) => trouble.push(err.message));
        const response = await page.goto(new URL('/?p=' + id + '&lang=' + lang, base).href, { waitUntil: 'domcontentloaded' });
        assert.equal(response.status(), 200);
        await page.locator('[data-ready=yes]').waitFor();
        const section = page.locator('details.nativeClip:has(.playback)');
        if (await section.count()) await section.locator('summary').click();
        const buttons = page.locator('.routeFilms button');
        assert.equal(await buttons.count(), routes.length);
        for (let i=routes.length-1;i>=0;i--) {
          const btn = buttons.nth(i);
          const [name, sk, english] = routes[i];
          assert.equal(await btn.innerText().then(s=>s.trim().toLowerCase()), (en ? english : sk).toLowerCase());
          if(en) await btn.tap();
          else { await btn.focus(); await page.keyboard.press('Enter'); }
          assert.equal(await btn.getAttribute('aria-pressed'),'true');
          assert.equal(await page.locator('.routeFilms [aria-pressed=true]').count(),1);
          const film = page.locator('.playback video');
          const original = await page.locator('.playback a.sourceFilm').getAttribute('href');
          assert.equal(original, 'https://github.com/Ivan-Beneda/portfolio/raw/refs/heads/main/public/' + name + '.mp4');
          assert.equal(await film.getAttribute('poster'),'/' + name + '.webp');
          for(const tag of ['sk','en']) {
            const track=film.locator('[srclang='+tag+']');
            assert.equal(await track.getAttribute('src'),'/' + name + '.' + tag + '.vtt');
          }
          await film.evaluate(v=>{v.muted=true});
          await page.locator('.playback .filmStart').click();
          await page.waitForFunction(()=>document.querySelector('.playback video')?.currentTime > .03);
          assert.equal(await film.evaluate(v=>[...v.textTracks].find(k=>k.mode==='showing')?.language),lang,name);
          await film.evaluate(v=>{v.pause(); v.currentTime=v.duration*.77; v.textTracks[0].mode='showing';});
          await page.waitForFunction(()=>{
            const v=document.querySelector('.playback video');
            return v.readyState>=2 && v.currentTime>v.duration*.74 && v.textTracks[0].cues?.length>1;
          });
          assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,id);
        }
        assert.deepEqual(trouble,[]);
        await page.close();
      }
    }
  } finally { await b.close(); }
});
