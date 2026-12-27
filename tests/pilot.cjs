// Real browser, virtual time. Choreograph key transitions before each game frame.
// The driver never reads or mutates a runner, lander, progress entry or score.
async function drive(page, tape, options = {}) {
  const fly = options.fly || false;
  const scale = options.scale || (fly ? 0.54 : 1);
  const selector = options.from || (fly ? '.moduleStart' : '.trailStart');
  await page.evaluate(
    ({ fly, scale, tape, selector }) => {
      const button = document.querySelector(selector);
      if (!button || button.disabled) throw Error('Missing start ' + selector);
      const target = document.querySelector('.dispatch canvas');
      const codes = fly ? ['ArrowUp', 'ArrowLeft', 'ArrowRight'] : ['Space', 'ArrowDown'];
      let last = performance.now(),
        lag = 0,
        i = 0,
        held = 0;
      function keys(mask) {
        codes.forEach((code, b) => {
          const bit = 1 << b;
          if ((held ^ mask) & bit)
            target.dispatchEvent(
              new KeyboardEvent(mask & bit ? 'keydown' : 'keyup', {
                code,
                key: code === 'Space' ? ' ' : code,
                bubbles: true,
                cancelable: true,
              }),
            );
        });
        held = mask;
      }
      const step = 1000 / 60;
      function sample(now) {
        lag += (now - last) * scale;
        last = now;
        if (lag >= step) {
          if (i >= tape.length) {
            keys(0);
            return;
          }
          keys(tape[i++]);
          lag -= step;
          if (lag >= step) throw Error('A browser frame spanned two simulation steps');
        }
        requestAnimationFrame(sample);
      }
      requestAnimationFrame(sample);
      button.click();
    },
    { fly, scale, tape: Array.from(tape), selector },
  );
}
async function advance(page, n, options = {}) {
  const rate = options.scale || (options.fly ? 0.54 : 1);
  await page.clock.runFor(Math.ceil(((1000 / 60) * n) / rate));
}
module.exports = { drive, advance };
