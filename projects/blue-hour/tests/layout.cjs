const assert = require('node:assert/strict');
const { withServer, pageAt } = require('./session.cjs');
const widths = [
  [320, 568],
  [348, 523],
  [362, 750],
  [375, 812],
  [411, 884],
  [455, 636],
  [502, 320],
  [534, 321],
  [561, 680],
  [599, 900],
  [632, 342],
  [700, 1024],
  [775, 481],
  [791, 483],
  [821, 656],
  [871, 492],
  [963, 715],
  [973, 666],
  [1110, 630],
  [1179, 656],
  [1182, 896],
  [1291, 728],
  [1440, 892],
  [1920, 1080],
];
const audit = async (p) => {
  const results = await p.evaluate(async () => {
    const res = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return res.violations.map((v) => [v.id, v.nodes.slice(0, 5).map((n) => n.target.join(','))]);
  });
  return results;
};
function inspect() {
  const issues = [];
  const W = innerWidth,
    H = innerHeight;
  if (document.documentElement.scrollWidth > W || document.body.scrollWidth > W)
    issues.push('horizontal page');
  if (document.body.scrollHeight > H + 0.5) issues.push('vertical page');
  const buttons = [...document.querySelectorAll('button,input')].filter(
    (el) => el.getClientRects().length
  );
  const box = (e) => e.getBoundingClientRect();
  const name = (b) => b.id || b.textContent.trim();
  for (const button of buttons) {
    const b = box(button);
    if (b.left < -0.51 || b.right > W + 0.51) issues.push('outside ' + name(button));
    if (b.width < 24 || b.height < 24)
      issues.push('target ' + name(button) + ' ' + b.width.toFixed(1));
    if (button.scrollWidth > button.clientWidth + 1 && button.tagName === 'BUTTON')
      issues.push('button text ' + name(button));
    if (!button.getAttribute('aria-label') && !button.labels?.length && !button.innerText.trim())
      issues.push('label ' + name(button));
  }
  for (const item of [
    '#scroll',
    '#panelBar',
    '#panelFoot',
    '#dock',
    '#top',
    '.instructions',
    '#view',
    '#panelTitle',
  ]) {
    const element = document.querySelector(item);
    if (element.scrollWidth > element.clientWidth + 2 && element.clientWidth > 0)
      issues.push('overflow ' + item);
  }
  for (let i = 0; i < buttons.length; i++)
    for (let j = i + 1; j < buttons.length; j++) {
      const a = buttons[i],
        b = buttons[j];
      if (
        a.closest('dialog') !== b.closest('dialog') ||
        a.closest('#scroll') !== b.closest('#scroll')
      )
        continue;
      const x = box(a),
        y = box(b);
      if (
        Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1 &&
        Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1
      )
        issues.push('overlap ' + name(a) + ' ' + name(b));
    }
  if (!document.getElementById('photo').hidden && !document.getElementById('dock').hidden) {
    const timeline = box(document.querySelector('#hour'));
    if (timeline.width < 68) issues.push('short dial ' + timeline.width.toFixed());
    const title = box(document.getElementById('name')),
      language = box(document.getElementById('language'));
    if (title.right > language.left + 1) issues.push('name and language');
  }
  return issues;
}
async function matrix(env) {
  const { p, finish, visit, requests } = await pageAt(env);
  const warnings = [];
  let count = 0,
    audits = 0;
  for (const lang of ['sk', 'en']) {
    await visit('?quality=low&view=front&lang=' + lang);
    assert.equal(await p.getAttribute('body', 'data-render'), 'low');
    await p.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
    for (const [w, h] of widths) {
      await p.setViewportSize({ width: w, height: h });
      for (const action of ['base', 'controls', 'swap', 'panelHelp']) {
        if (action !== 'base') await p.locator('#' + action).click();
        const flags = await p.evaluate(inspect);
        count++;
        if (flags.length) warnings.push([lang, w, action, flags]);
        if ([320, 1291].includes(w)) {
          const failed = await audit(p);
          audits++;
          if (failed.length) warnings.push([lang, w, action, 'axe', failed]);
        }
      }
      await p.keyboard.press('Escape');
      await p.keyboard.press('Escape');
      await p.locator('#photo').waitFor({ state: 'visible' });
    }
  }
  console.log(
    'Inspected',
    count,
    'layouts and',
    audits,
    'axe passes at',
    widths.length,
    'sizes, SK + EN'
  );
  assert.ok(!requests.some((r) => r.includes('/still/')));
  await finish();
  if (warnings.length) throw Error(JSON.stringify(warnings));
}
withServer(matrix).catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
