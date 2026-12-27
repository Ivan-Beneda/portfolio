// Convert the original renders from luna.py to runtime textures.
// node scripts/luna-art.mjs path/to/Blender-output output-directory
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const [folder,out] = process.argv.slice(2);
if(!folder||!out)throw Error('Provide input and output directories.');
await fs.mkdir(out,{recursive:true});
for (const name of ['Ornis','Ridge','Basin','Eclipse','Outpost','Glacier']){
  const src=path.join(folder,name+'.png');
  const target=path.join(out,name.toLowerCase()+'.webp');
  const craft=name==='Ornis';
  const w=craft?768:1920;
  const h=craft?w:w/2;
  const file=await sharp(src).resize(w,h).webp({quality:craft?95:90,alphaQuality:96,effort:6}).toBuffer();
  const test=await sharp(file).metadata();
  if (test.width!==w||test.height!==h||!test.hasAlpha)throw Error('Unexpected image '+name);
  await fs.writeFile(target,file,{flag:'wx'});
  if(!file.equals(await fs.readFile(target)))throw Error('Texture write failed');
  console.log(name,w,h,file.length);
}
