// Resize actual project captures for the listings. Original gallery files are always read-only.
// node scripts/catalogue-cards.cjs --write     or    node scripts/catalogue-cards.cjs
// --english restricts both verification and writes to the extra English covers.
// Run with Node 24 and sharp. Pass a root path as CATALOGUE_ROOT for an isolated release check.
const path = require('node:path');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const sharp = require('sharp');
const { pathToFileURL } = require('node:url');
const root = path.resolve(process.env.CATALOGUE_ROOT || path.join(__dirname, '..'));
const base = path.join(root, 'public');
const build = process.argv.includes('--write');
const read = (file) =>
  fs.readFile(file).catch((e) => {
    if (e.code !== 'ENOENT') throw e;
    return null;
  });
async function main() {
  const local = (f) => import(pathToFileURL(path.join(root, 'lib', f)).href);
  const { collection } = await local('projects.js');
  const { artwork, cardPath } = await local('collection-media.js');
  const catalogue = collection((sk) => sk);
  const ids = new Set();
  let original = 0,
    optimized = 0,
    changed = 0;
  if (build) await fs.mkdir(path.join(base, 'cards'), { recursive: true });
  const jobs = [];
  for (const project of catalogue) {
    if (!process.argv.includes('--english')) jobs.push([project, false]);
    if (cardPath(project, true) !== cardPath(project)) jobs.push([project, true]);
  }
  for (const [project, en] of jobs) {
    const id = project.id + (en ? '-en' : '');
    assert(/^[a-z0-9-]+$/.test(id) && !ids.has(id));
    ids.add(id);
    const file = artwork(project, en);
    assert(/^\/(?:screens\/[a-z0-9-]+\/)?[a-z0-9-]+\.webp$/.test(file));
    const input = await fs.readFile(path.join(base, file));
    original += input.length;
    const target = cardPath(project, en);
    if (target === file) {
      optimized += input.length;
      continue;
    }
    assert.equal(target, '/cards/' + id + '.webp');
    const dest = path.join(base, target);
    const prev = await read(dest);
    const first = ['vetrisko', 'sachta', 'medznik'].includes(project.id);
    const width = first ? 768 : 600;
    const pic = sharp(input);
    const meta = await pic.metadata();
    const out = await pic
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: first ? 88 : en ? 85 : 82, effort: 6, smartSubsample: true })
      .toBuffer();
    if (!prev?.equals(out)) {
      if (!build) throw Error('Refresh ' + target);
      assert((await read(dest))?.equals(prev) ?? !prev, 'changed during encode');
      await fs.writeFile(dest, out, { flag: prev ? 'w' : 'wx' });
      changed++;
    }
    const test = await fs.readFile(dest);
    assert(test.equals(out));
    const probe = await sharp(test).metadata();
    assert.equal(probe.width, Math.min(width, meta.width));
    assert(Math.abs(probe.height - (meta.height * probe.width) / meta.width) < 1);
    optimized += test.length;
  }
  console.log({ covers: ids.size, changed, original, optimized, sharp: sharp.versions.sharp });
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
