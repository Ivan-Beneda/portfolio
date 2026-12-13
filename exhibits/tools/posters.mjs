import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { dist, models, root } from './paths.mjs';
import { session } from './edge.mjs';

const stills = resolve(process.env.EXHIBIT_QA || join(root, 'captures'), 'stills');
await mkdir(stills, { recursive: true });

async function save(file, url) {
  assert(url.startsWith('data:image/webp;base64,'), 'WebP support is required');
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  assert(bytes.length > 3000 && bytes.length < 400000, 'Unexpected image size');
  const previous = await readFile(file).catch(e => e.code === 'ENOENT' ? null : Promise.reject(e));
  if (!previous?.equals(bytes)) await writeFile(file, bytes);
  assert.deepEqual(await readFile(file), bytes);
  return bytes.length;
}

await session(async ({ page, open }) => {
  for (const id of Object.keys(models)) {
    await page.setViewportSize({ width: 720, height: 405 });
    await open(id);
    // Keep the live camera and colour palette, with 10% breathing room above and below.
    await page.addStyleTag({ content: `
      header, #viewbar, footer { display: none }
      #viewer { grid-template-areas: 'stage'; grid-template-rows: 1fr }
      #viewer::before { grid-row: 1 }
      #stage { margin: 32px 0 }
    ` });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const screenshot = await page.screenshot();
    const gallery = await page.evaluate(async png => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + png;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      if (canvas.width !== 720 || canvas.height !== 405) throw Error('Unexpected viewport');
      canvas.getContext('2d').drawImage(image, 0, 0);
      return canvas.toDataURL('image/webp', .94);
    }, screenshot.toString('base64'));
    const galleryBytes = await save(join(stills, id + '.webp'), gallery);
    // Each fallback uses a tighter transparent frame. This keeps the character
    // readable even in the narrowest embedded view without cropping the tram.
    await page.setViewportSize({ width: 720, height: { pip: 660, tram: 426, tug: 555, lark: 422 }[id] });
    await page.addStyleTag({ content: '#stage { margin: 0 }' });
    const transparent = await page.evaluate(async () => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      // Force one synchronous draw in the next frame before reading the transient buffer.
      window.dispatchEvent(new Event('resize'));
      return new Promise(resolve => requestAnimationFrame(() => {
        resolve(document.querySelector('canvas').toDataURL('image/webp', .94));
      }));
    });
    const bytes = await save(join(dist, id + '.webp'), transparent);
    console.log(id, 'fallback', bytes, 'gallery', galleryBytes);
  }
});
