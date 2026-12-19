// Produce only the small preview strip. The viewer always reads the original capture.
// Run with Node 24 and sharp in the portfolio checkout.
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const root = process.cwd();
const require = createRequire(path.join(root, 'package.json'));
const sharp = require('sharp');
const { screenshots, screenshotUrl, thumbnailUrl } = await import(
  pathToFileURL(path.join(root, 'lib/screens.js'))
);
let count = 0,
  bytes = 0;
for (const [id, frames] of Object.entries(screenshots)) {
  for (const [key] of frames) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.match(key, /^[a-zA-Z0-9-]+$/);
    const src = path.join(root, 'public', screenshotUrl(id, key));
    const dst = path.join(root, 'public', thumbnailUrl(id, key));
    // Keep portrait captures intact. The browser handles the crop in the strip.
    const data = await sharp(src)
      .resize({ width: frames.length < 3 ? 400 : 300, withoutEnlargement: true })
      .webp({ quality: 79, effort: 5 })
      .toBuffer();
    const previous = await fs.readFile(dst).catch((e) => {
      if (e.code !== 'ENOENT') throw e;
    });
    if (!previous?.equals(data)) {
      await fs.mkdir(path.dirname(dst), { recursive: true });
      await fs.writeFile(dst, data);
    }
    assert.ok((await fs.readFile(dst)).equals(data), dst);
    bytes += data.length;
    count++;
  }
}
console.log(count, 'previews,', bytes, 'bytes');
