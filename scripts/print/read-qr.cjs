// PNG on stdin, decoded text on stdout. Reading the QR never opens the destination.
const { readFileSync } = require('node:fs');
const sharp = require('sharp');
const jsQR = require('jsqr');

async function decode() {
  const { data, info } = await sharp(readFileSync(0), { limitInputPixels: 4000000 })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const image = new Uint8ClampedArray(data.buffer, data.byteOffset, data.byteLength);
  const mark = jsQR(image, info.width, info.height, { inversionAttempts: 'dontInvert' });
  if (!mark?.data) throw new Error('No QR on rendered sheet');
  process.stdout.write(mark.data);
}

decode().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
