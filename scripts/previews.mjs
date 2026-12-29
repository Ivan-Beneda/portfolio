import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import path from 'node:path';
import { galleryId, screenshotUrl } from '../lib/screens.js';
import { collection, collectionMeta } from '../lib/projects.js';
import { previewFile, previewViews } from '../lib/previews.js';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const dest = process.argv[2] ? path.resolve(process.argv[2]) : path.join(root, 'public', 'og');
const only = new Set(process.argv.slice(3));
const cache = new Map();
async function asset(file) {
  if (!cache.has(file)) {
    const data = await readFile(path.join(root, 'public', file));
    const format = file.endsWith('.woff2')
      ? 'font/woff2'
      : file.endsWith('.svg')
        ? 'image/svg+xml'
        : 'image/webp';
    cache.set(file, 'data:' + format + ';base64,' + data.toString('base64'));
  }
  return cache.get(file);
}

const styles = await readFile(path.join(root, 'app/globals.css'), 'utf8');
let fonts = styles.split(':root')[0];
for (const m of fonts.matchAll(/url\('\/(fonts\/[^']+)'\)/g)) {
  fonts = fonts.replace(m[0], 'url(' + (await asset(m[1])) + ')');
}
const logo = await asset('favicon.svg');
const grouped = {
  games: ['copperwake', 'snowline-47', 'bellwood'],
  gamedev: ['numerion', 'copperwake', 'snowline-47'],
  windows: ['harbor-shift', 'copperwake', 'tideglass'],
  all: ['snowline-47', 'copperwake', 'minitrnava-lab'],
};
const details = {
  '': ['Hry a aplikácie', 'Games and apps'],
  all: ['Hry, weby a nástroje', 'Games, websites and tools'],
  apps: ['Dáta, mapy a nástroje', 'Data, maps and tools'],
  games: ['V prehliadači aj vo Windows', 'In a browser or on Windows'],
  web: ['Rezervácie a mestské služby', 'Bookings and city services'],
  windows: ['Hry a programy', 'Games and tools'],
  trnava: ['Neoficiálne ukážky', 'Unofficial demos'],
  slovensko: ['Mapy a otvorené dáta', 'Maps and open data'],
  gamedev: ['Unity · Unreal Engine · Godot', 'Unity · Unreal Engine · Godot'],
  ucm: ['Rozvrh a mapa učební', 'Study planner and room finder'],
};
const scenes = new Set([
  'protisvit',
  'sachta',
  'vetrisko',
  'medznik',
  'priehrada',
  'harbor-shift',
  'tideglass',
  'skyweave',
  'echo-crossing',
  'amber-circuit',
  'meadowline',
  'solstice-drift',
  'bellwood',
  'copperwake',
  'snowline-47',
  'cabin',
  'numerion',
  'ember',
  'luna',
]);
const squares = new Set(['pixels', 'crates', 'flux']);
const bright = new Set([
  'kolobeh',
  'meshledger',
  'montio-workflow',
  'dielna',
  'dvorna',
  'island-lab',
  'pathsmith',
  'ink-trail',
  'economy-lab',
  'minitrnava-lab',
  'mestsky-servis',
  'rozpocet-trnavy',
  'atlas-obci',
  'semester-fpv',
  'kompas-ucm',
  'prestup-bk',
  'kota-terrain',
]);
const typography = {
  'minitrnava-lab': 'Trnky\nminiTrnava',
  'rozpocet-trnavy': 'Rozpočet\nTrnavy',
  'mestsky-servis': 'Mestský\nservis',
  'orbit-workshop': 'Orbit\nWorkshop',
  'economy-lab': 'Economy\nLab',
  'kompas-ucm': 'Kompas\nUCM',
  'semester-fpv': 'Semester\nFPV',
};
const sceneKeys = {
  vetrisko: 'light-cover',
  'amber-circuit': 'cockpit',
  priehrada: 'mail-drum',
};

function projectArt(id) {
  if (id === 'cabin') return ['screens/cabin/moon', 'cabin'];
  return [['ember', 'luna'].includes(id) ? `screens/${id}/play` : id];
}

function picture(id, job) {
  if (id.includes('/')) return id + '.webp';
  if (id === 'vyjazd' && job.mode === 'panel') return screenshotUrl(id, 'budget', job.en).slice(1);
  // Keep the crop-specific CSS keyed to the same project in either language.
  if (job.mode === 'scene' && sceneKeys[id]) {
    return screenshotUrl(id, sceneKeys[id], job.en).slice(1);
  }
  return galleryId(id, job.en, 'cover') + '.webp';
}

const jobs = new Map();
for (const en of [false, true]) {
  const translate = (a, b) => (en ? b : a);
  for (const p of collection(translate)) {
    const filename = previewFile(p, '', en);
    if (jobs.has(filename)) continue;
    const scene = scenes.has(p.id);
    jobs.set(filename, {
      title: typography[p.id] || p.title,
      caption: p.tech.slice(0, scene ? 4 : 3).join(' · '),
      art: projectArt(p.id),
      mode: scene ? 'scene' : squares.has(p.id) ? 'square' : 'panel',
      theme: bright.has(p.id) ? 'light' : 'dark',
      en,
      id: p.id,
    });
  }
  for (const key of previewViews) {
    const meta = collectionMeta(key, translate);
    let title = key ? meta.title.split(' · ')[0] : 'Ivan Beneda';
    if (key === 'web' && !en) title = 'Webové\nprojekty';
    const art = grouped[key] || [meta.image];
    jobs.set(previewFile(null, key, en), {
      title,
      caption: details[key][Number(en)],
      art,
      mode: !key ? 'home' : grouped[key] ? 'collection' : 'panel',
      theme: bright.has(art[0]) ? 'light' : 'dark',
      en,
      id: key || 'home',
    });
  }
}
const css = `
*{box-sizing:border-box}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#0c101c;color:#fffaf3;font-family:Manrope,sans-serif}
.content{position:absolute;inset:0;display:grid;align-content:center;padding:88px 0 0 58px;width:468px;z-index:3}
.brand{font-family:Jersey,monospace;font-size:44px;line-height:1;display:flex;align-items:center;gap:14px;position:absolute;left:58px;top:52px;z-index:4}
.brand img{width:50px;height:42px}
h1{font-family:Jersey,sans-serif;line-height:.9;white-space:pre-line;font-size:106px;letter-spacing:-.014em;margin:0;text-wrap:balance;font-weight:400}
p{font-size:28px;line-height:1.4;margin:25px 0 0;color:#cfdaee;font-weight:680;max-width:370px;text-wrap:balance}
.scene .art,.home .art{position:absolute;width:100%;height:100%;inset:0;object-fit:cover}
.scene .art{transform:scale(1.055)}
.scene .art[data-img="medznik"]{transform:scale(1.25) translate(9%,-5%)}
.scene .art[data-img="sachta"]{transform:scale(1.31) translate(10%,-5.5%)}
.scene .art[data-img="protisvit"]{transform:scale(1.19) translate(6.8%,-6%)}
.scene .art[data-img="solstice-drift"]{transform:scale(1.48) translate(9%,-14%)}
.scene .art[data-img="vetrisko"]{transform:scale(1.26) translate(6%,-2.5%);object-position:55% 43%}
.scene .art[data-img="amber-circuit"]{transform:scale(1.26) translate(8%,-5%);object-position:50% 65%}
.scene .art[data-img="copperwake"]{transform:scale(1.43) translate(11%,-4%)}
.scene .art[data-img="harbor-shift"]{transform:scale(1.27)}
.scene .art[data-img="priehrada"]{transform:scale(1.02);object-position:54% 60%}
.scene .art[data-img^="screens/"]{transform:scale(1.14)}
.scene .art[data-img="screens/cabin/moon"]{width:58%;object-position:62% 50%;transform:none}
.scene .art[data-img="cabin"]{left:46%;width:54%;object-position:10% 50%;transform:none;clip-path:polygon(17% 0,100% 0,100% 100%,0 100%)}
.scene .art:is([data-img="numerion"],[data-img="tideglass"],[data-img="skyweave"],[data-img="meadowline"]){transform:scale(1.22)}
.panel .content p,.square .content p,.collection .content p{white-space:pre-line}
.scene:after,.home:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,14,30,.83),transparent 30%,transparent 40%,rgba(7,14,28,.72) 68%,#070d1d 101%),linear-gradient(90deg,rgba(9,16,30,.56),transparent 70%)}
.scene .content{width:1140px;align-content:end;padding-bottom:58px}
.scene h1{font-size:126px;text-shadow:0 3px 16px #0e0a1e99}
.scene p{max-width:1050px;margin-top:16px;font-size:29px;color:#ffe0bd}
.home .art{object-position:43% center}
.home:after{background:linear-gradient(90deg,#080e1df5,#0b1224d9 26%,#0e182740 56%,transparent 75%)}
.home .brand{top:128px}
.home .brand span{display:none}
.home .brand img{width:78px;height:65px}
.home .content{padding-top:100px;width:830px}
.home h1{font-size:144px}
.home p{font-size:40px;margin-top:18px;max-width:670px;color:#ffcb90}
.panel,.square{background:linear-gradient(109deg,#0b1221 37%,#172439)}
.panel.light{background:#f1f3f5;color:#14243a}
.panel.light p{color:#3f5065}
.light .brand img{filter:brightness(.54) saturate(2)}
.panel .art,.square .art{position:absolute;top:50%;right:36px;width:657px;height:auto;max-height:522px;transform:translateY(-50%);border-radius:4px;box-shadow:0 13px 40px #03072426,0 0 0 1px #364d612e}
.square .content{width:566px}
.square h1{font-size:118px}
.square .art{width:492px;right:84px;image-rendering:pixelated}
.square p{max-width:513px}
.collection{background:#0d1523}
.collection .content{width:516px}
.collection .images{position:absolute;left:559px;top:0;bottom:0;right:0;display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;transform:skewX(-9deg)}
.collection .cell{overflow:hidden;position:relative;}
.collection .art{width:100%;height:100%;object-fit:cover;position:absolute;transform:skewX(9deg) scale(1.21)}
.collection .cell:last-child{margin-right:-60px}
.collection .art[data-img="snowline-47"]{object-position:32% center}
.collection .art[data-img="numerion"]{object-position:51% center;transform:skewX(9deg) scale(1.42)}
.collection .art[data-img="copperwake"]{object-position:50% center;transform:skewX(9deg) scale(1.53) translateY(-4%)}
.collection .art[data-img="tideglass"]{object-position:49% center;transform:skewX(9deg) scale(1.56)}
.collection .art[data-img="bellwood"]{object-position:50% center;transform:skewX(9deg) scale(1.56) translateY(4.5%)}
.collection .art[data-img="minitrnava-lab"]{object-position:38% center}
.collection .art[data-img="harbor-shift"]{object-position:36% center;transform:skewX(9deg) scale(1.66)}
.collection p{max-width:414px}
`;

await mkdir(dest, { recursive: true });
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {}),
});
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.context().setOffline(true);
  await page.setContent(
    '<!doctype html><meta charset="utf-8"><style>' +
      fonts +
      css +
      '</style><div class="brand"><img alt="" src="' +
      logo +
      '"><span>Ivan Beneda</span></div>' +
      '<div class="images"></div><div class="content"><h1></h1><p></p></div>',
  );
  let count = 0,
    total = 0;
  for (const [filename, job] of jobs) {
    if (only.size && !only.has(filename)) continue;
    const pictures = await Promise.all(job.art.map((id) => asset(picture(id, job))));
    const layout = await page.evaluate(
      async ({ job, pictures }) => {
        const $ = (s) => document.querySelector(s);
        document.body.className = job.mode + ' ' + job.theme;
        document.documentElement.lang = job.en ? 'en' : 'sk';
        const title = $('h1'),
          caption = $('p');
        title.removeAttribute('style');
        caption.removeAttribute('style');
        title.textContent = job.title;
        caption.textContent = job.caption;
        $('.images').replaceChildren(
          ...pictures.map((src, i) => {
            const cell = document.createElement('div'),
              image = new Image();
            cell.className = 'cell';
            image.src = src;
            image.className = 'art';
            image.dataset.img = job.art[i];
            cell.append(image);
            return cell;
          }),
        );
        await Promise.all([...document.images].map((img) => img.decode()));
        await document.fonts.ready;
        await new Promise((resolve) => requestAnimationFrame(resolve));
        function fit(el, min, lines) {
          let n = parseFloat(getComputedStyle(el).fontSize);
          const overflow = () =>
            el.scrollWidth > el.clientWidth + 1 ||
            el.clientHeight > Math.ceil(lines * parseFloat(getComputedStyle(el).lineHeight)) + 1;
          while (overflow() && n > min) el.style.fontSize = --n + 'px';
          if (overflow()) throw Error('Typesetting ' + job.title);
          return n;
        }
        const size = fit(title, 58, ['scene', 'home'].includes(job.mode) ? 1 : 2);
        if (['panel', 'square', 'collection'].includes(job.mode) && job.caption.includes(' · ')) {
          caption.style.whiteSpace = 'nowrap';
          if (caption.scrollWidth > caption.clientWidth) {
            const parts = job.caption.split(' · ');
            const split = parts.length < 3 || parts[0].length >= 14 ? 1 : 2;
            caption.textContent =
              parts.slice(0, split).join(' · ') + '\n' + parts.slice(split).join(' · ');
          }
          caption.style.whiteSpace = 'pre-line';
        }
        fit(caption, 23, 2);
        const top = title.getBoundingClientRect().top,
          left = title.getBoundingClientRect().left;
        const base = caption.getBoundingClientRect().bottom;
        if (top < 115 || left < 40 || base > 597) throw Error('Bounds ' + job.title);
        return size;
      },
      { job, pictures },
    );
    const bytes = await page.screenshot({ type: 'jpeg', quality: 93 });
    const out = path.join(dest, filename);
    const old = await readFile(out).catch((e) => {
      if (e.code !== 'ENOENT') throw e;
      return null;
    });
    if (!old?.equals(bytes)) await writeFile(out, bytes);
    if (!(await readFile(out)).equals(bytes)) throw Error(filename);
    if (layout < 75) console.log(filename, layout + 'px');
    count++;
    total += bytes.length;
  }
  if (count !== (only.size || jobs.size)) throw Error('Unknown preview name');
  console.log(count + ' share previews, ' + total + ' JPEG bytes');
} finally {
  await browser.close();
}
