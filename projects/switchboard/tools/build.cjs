'use strict';
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist');
const read = (f) => fs.readFileSync(path.resolve(root, f));
const tree = path.dirname(require.resolve('three'));
function emit(filename, contents) {
  const dst = path.join(out, filename);
  const bytes = Buffer.from(contents);
  if (!fs.existsSync(dst) || !bytes.equals(fs.readFileSync(dst))) fs.writeFileSync(dst, bytes);
  if (!bytes.equals(fs.readFileSync(dst))) throw Error('Read-back failed for ' + filename);
  console.log(filename, bytes.length);
  return bytes.length;
}
const { outputFiles } = esbuild.buildSync({
  absWorkingDir: root,
  entryPoints: ['src/service.js', 'src/panel.css'],
  bundle: true,
  nodePaths: (process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean),
  target: ['es2022'],
  minify: true,
  legalComments: 'none',
  write: false,
  outdir: out,
  loader: { '.sbz': 'binary' },
  charset: 'utf8',
});
fs.mkdirSync(out, { recursive: true });
let size =
  emit('index.html', read('src/index.html')) +
  emit('three-license.txt', fs.readFileSync(path.join(tree, '..', 'LICENSE')));
for (const file of outputFiles) size += emit(path.basename(file.path), file.contents);
if (size > 2800000) throw Error('Distribution budget exceeded: ' + size);
console.log('Total', size);
