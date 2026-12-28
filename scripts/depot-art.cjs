// Run from the portfolio checkout. Render scripts/depot.py first.
// node scripts/depot-art.cjs path/to/render path/to/fresh/output
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const sharp=require('sharp');
const [source,output]=process.argv.slice(2);
(async()=>{
 fs.mkdirSync(output,{recursive:true});
 for(const name of ['classic','lift','pieces']){
  const from=path.join(source,name+'.png');
  const to=path.join(output,name+'.webp');
  const atlas=name==='pieces';
  const picture=sharp(from),meta=await picture.metadata();
  assert.equal(8*meta.height,7*meta.width);
  if(atlas){
   assert.equal(meta.width,2304);
   const p=await picture.clone().ensureAlpha().raw().toBuffer();
   for(let j=0;j<2016;j++)for(let i=0;i<2304;i++){
    const dx=Math.min(i%384,383-i%384),dy=Math.min(j%336,335-j%336);
    if(dx<8||dy<8)assert.equal(p[4*(2304*j+i)+3],0,'sprite clips a cell');
   }
  }
  const bytes=await picture.resize(atlas?1728:1248).webp({quality:atlas?94:87,alphaQuality:96,effort:6}).toBuffer();
  fs.writeFileSync(to,bytes,{flag:'wx'});
  assert.ok(fs.readFileSync(to).equals(bytes));
  const result=await sharp(to).metadata();
  assert.ok(!result.exif&&!result.xmp&&result.hasAlpha===atlas);
  console.log(name,result.width,result.height,bytes.length);
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
