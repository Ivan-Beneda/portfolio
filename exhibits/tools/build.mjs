import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { dependency, dist, models, modules, projects, root } from './paths.mjs';

const manifest = dependency(join(root, 'package.json'));
for (const [name, version] of Object.entries({ ...manifest.dependencies, ...manifest.devDependencies })) {
  assert.equal(dependency(join(modules, name, 'package.json')).version, version, name);
}

// Fail before writing anything if a rig or topology has been replaced.
const files = new Map();
for (const [id, [name, digest]] of Object.entries(models)) {
  const bytes = await readFile(join(projects, name));
  assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, name);
  const scene = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
  assert(!scene.images && scene.buffers.every(b => !b.uri), 'Self-contained GLB expected');
  files.set(id + '.glb', bytes);
}
for (const name of ['index.html', 'LICENSE.txt']) files.set(name, await readFile(join(root, name)));
for (const name of ['manrope-latin-ext-wght-normal.woff2', 'manrope-latin-wght-normal.woff2', 'manrope-OFL.txt']) {
  files.set(name, await readFile(join(root, '../public/fonts', name)));
}
files.set('three-license.txt', await readFile(join(modules, 'three/LICENSE')));
const { outputFiles } = await dependency('esbuild').build({
  absWorkingDir: root,
  entryPoints: ['src/main.js'],
  outfile: join(dist, 'exhibit.js'),
  nodePaths: [modules],
  bundle: true,
  minify: true,
  target: 'es2022',
  format: 'esm',
  legalComments: 'inline',
  external: ['*.woff2'],
  write: false,
});
for (const asset of outputFiles) files.set(basename(asset.path), Buffer.from(asset.contents));
await mkdir(dist, { recursive: true });
for (const [name, bytes] of files) {
  const path = join(dist, name);
  assert(bytes.length < 3_000_000, name);
  const old = await readFile(path).catch(e => e.code === 'ENOENT' ? null : Promise.reject(e));
  if (!old?.equals(bytes)) await writeFile(path, bytes);
  assert.deepEqual(await readFile(path), bytes, name);
  console.log(name, bytes.length);
}
