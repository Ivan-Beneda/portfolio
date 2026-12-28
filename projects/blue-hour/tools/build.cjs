// Explicit input list. Unrelated files in a checkout never reach the public build.
const path = require('node:path');
const fs = require('node:fs/promises');
const assert = require('node:assert/strict');
const { build, transform } = require('esbuild');
const { collect, sha } = require('./verify-art.cjs');
const root = path.resolve(__dirname, '..');
const output = path.resolve(process.argv[2] || path.join(root, 'dist'));
const text = async (file) =>
  (await fs.readFile(path.join(root, file), 'utf8')).replace(/\r\n/g, '\n');
const resolvePackage = (name) => path.resolve(path.dirname(require.resolve(name)), '..');
async function packageScene() {
  const files = await collect();
  const js = await build({
    absWorkingDir: root,
    outdir: output,
    write: false,
    entryPoints: { blue: 'src/main.mjs' },
    // A package version keeps names identical across dependency installation roots.
    chunkNames: 'part-[name]-' + require('../package.json').version.replaceAll('.', '-'),
    bundle: true,
    minify: true,
    legalComments: 'external',
    splitting: true,
    format: 'esm',
    target: 'es2022',
    nodePaths: (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean),
    loader: { '.glsl': 'text', '.vert': 'text', '.frag': 'text' },
  });
  const three = resolvePackage('three');
  const version = JSON.parse(await fs.readFile(path.join(three, 'package.json'), 'utf8')).version;
  assert.equal(version, require('../package.json').dependencies.three);
  const license = (await fs.readFile(path.join(three, 'LICENSE'), 'utf8')).replace(/\r\n/g, '\n');
  let notices = (await text('NOTICE.txt')) + '\n' + license;
  for (const entry of js.outputFiles) {
    const name = path.basename(entry.path);
    if (name.endsWith('LEGAL.txt')) {
      notices += '\n' + entry.text;
      continue;
    }
    assert.match(name, /^(?:blue|part-[A-Za-z0-9-]+)\.js$/);
    files[name] = Buffer.from(entry.contents);
  }
  const css = await transform(await text('src/ui.css'), { loader: 'css', minify: true });
  files['ui.css'] = Buffer.from(css.code);
  files['index.html'] = Buffer.from(await text('src/index.html'));
  files['notices.txt'] = Buffer.from(notices);
  const total = Object.values(files).reduce((sum, b) => sum + b.length, 0);
  assert.ok(total <= 8000000, 'Build exceeds the 8 MB distribution budget');
  await fs.mkdir(output);
  for (const dir of ['art', 'still', 'type']) await fs.mkdir(path.join(output, dir));
  for (const [name, bytes] of Object.entries(files).sort(([a], [b]) => a.localeCompare(b))) {
    const file = path.join(output, name);
    await fs.writeFile(file, bytes, { flag: 'wx' });
    assert.deepEqual(await fs.readFile(file), bytes);
    console.log(sha(bytes), bytes.length, name);
  }
  console.log('Verified', Object.keys(files).length, 'files totalling', total, 'bytes');
}
packageScene().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
