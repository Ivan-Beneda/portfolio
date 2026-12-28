// From a fresh Blender export and a texture output folder, stage only reviewed game assets.
const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const { gzipSync, gunzipSync } = require('node:zlib');
const { createHash } = require('node:crypto');
const sha = (b) => createHash('sha256').update(b).digest('hex');
const [model, woodland, surfaces, out] = process.argv.slice(2);
if (!out) throw Error('Use MODEL-STEM NEEDLE-DIR MATERIAL-DIR NEW-OUTPUT-DIR');
(async () => {
  const glb = await fs.readFile(model + '.glb');
  const doc = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString());
  assert.equal(doc.asset.version, '2.0');
  assert.equal(doc.scenes.length, 1);
  assert.ok(!doc.images && !doc.cameras && doc.nodes.every((n) => n.mesh !== undefined));
  assert.equal(doc.meshes.length, 39);
  assert.ok(
    doc.meshes.every((m) =>
      m.primitives.every((p) =>
        ['NORMAL', 'TEXCOORD_0', 'TEXCOORD_1', 'COLOR_0'].every(
          (a) => p.attributes[a] !== undefined
        )
      )
    )
  );
  assert.doesNotMatch(JSON.stringify(doc), /[A-Z]:[\\/]|\/Users\/|\.blend|@gmail|@ucm/i);
  const zip = gzipSync(glb, { level: 9 });
  assert.deepEqual(gunzipSync(zip), glb);
  const textures = { 'lodge.glb.gz': zip, 'visibility.png': await fs.readFile(model + '.png') };
  for (const key of ['spruce', 'limbs', 'granite', 'powder', 'sprucewood', 'clouds']) {
    const dir = ['spruce', 'limbs'].includes(key) ? woodland : surfaces;
    textures[key + '.webp'] = await fs.readFile(path.join(dir, key + '.webp'));
  }
  await fs.mkdir(out);
  for (const [name, bytes] of Object.entries(textures)) {
    const file = path.join(out, name);
    await fs.writeFile(file, bytes, { flag: 'wx' });
    assert.deepEqual(await fs.readFile(file), bytes);
    console.log(name, bytes.length, sha(bytes));
  }
})().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
