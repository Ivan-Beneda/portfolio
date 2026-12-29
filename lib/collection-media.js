import { footage, originals } from './films.js';
import { galleryId, screenshotUrl } from './screens.js';
import { hasSurveyFootage } from './frame-links.js';

// Whole seconds rounded from the movie header (mvhd) of the actual recording.
// Alternate routes, the minitrnava film and the companion games have their own files.
export const duration = {
  kolobeh: 36,
  vetrisko: 40,
  'vetrisko-landing': 10,
  'vetrisko-light': 39,
  tune: 53,
  cabin: 33,
  kurzovna: 28,
  'kota-terrain': 33,
  'semester-fpv': 29,
  'island-lab': 33,
  'atlas-obci': 29,
  'atlas-years': 40,
  'atlas-years-en': 40,
  'mestsky-servis': 29,
  frame: 48,
  'frame-en': 48,
  'frame-pacing': 28,
  'frame-saving': 36,
  pathsmith: 39,
  'prestup-bk': 29,
  'rozpocet-trnavy': 29,
  'orbit-workshop': 36,
  'economy-lab': 36,
  'economy-limits': 36,
  'economy-limits-en': 36,
  'montio-reconcile': 40,
  'montio-reconcile-en': 40,
  'prestup-choice': 29,
  'prestup-choice-en': 29,
  editor: 34,
  dvorna: 36,
  'dvorna-change': 23,
  'dvorna-change-en': 22,
  dielna: 40,
  'ink-trail': 36,
  'kompas-ucm': 29,
  sachta: 29,
  medznik: 47,
  'medznik-en': 47,
  protisvit: 35,
  'protisvit-en': 35,
  'snowline-47': 59,
  'snowline-dawn': 24,
  'snowline-switch': 30,
  priehrada: 36,
  'priehrada-night': 30,
  'priehrada-mail': 38,
  copperwake: 39,
  'copperwake-all': 35,
  'copperwake-whale': 22,
  'copperwake-skies': 38,
  'solstice-drift': 24,
  'harbor-shift': 25,
  tideglass: 31,
  bellwood: 31,
  numerion: 36,
  skyweave: 18,
  'amber-circuit': 18,
  'amber-endurance': 42,
  Trnky: 60,
  'montio-workflow': 35,
  meshledger: 33,
  pixels: 28,
  vyjazd: 37,
  'vyjazd-plans': 44,
  'vyjazd-plans-en': 44,
  rezia: 18,
  vydajna: 29,
  'atlas-forge': 20,
  meadowline: 31,
  'echo-crossing': 35,
  ember: 26,
  luna: 24,
  clockwork: 36,
  crates: 21,
  flux: 22,
};

export function timecode(n) {
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
}
export function artwork(project, en = false) {
  if (project.id === 'vyjazd') return screenshotUrl(project.id, 'budget', en);
  if (project.id === 'vetrisko') return screenshotUrl(project.id, 'light-cover', en);
  if (galleryId(project.id, en) !== project.id) {
    if (project.id === 'amber-circuit') return screenshotUrl(project.id, 'cockpit', en);
    if (project.id === 'priehrada') return screenshotUrl(project.id, 'mail-drum', en);
    if (project.id === 'copperwake') return '/copperwake-en.webp';
    return screenshotUrl(project.id, 'cover', en);
  }
  if (project.id === 'amber-circuit') return '/amber-endurance.webp';
  if (project.id === 'priehrada') return '/priehrada-mail.webp';
  return (
    project.companion?.poster ||
    (['ember', 'luna'].includes(project.id)
      ? '/screens/' + project.id + '/play.webp'
      : '/' + project.id + '.webp')
  );
}
export function cardPath(p, en = false) {
  return '/cards/' + galleryId(p.id, en) + '.webp';
}
export const filmPath = (id, en) => '/?watch=' + encodeURIComponent(id) + (en ? '&lang=en' : '');
export function filmId(p) {
  if (p.id === 'minitrnava-lab') return 'Trnky';
  return p.video ? p.id : '';
}
// A language-specific still should not turn into another language on hover.
// Every full recording remains available with its own caption tracks.
export function previewClip(p, en) {
  if (['sachta', 'protisvit'].includes(p.id)) return '';
  if (p.id === 'minitrnava-lab') return '/minitrnava-lab-loop.mp4';
  if (!p.video) return '';
  if (en && galleryId(p.id, true) !== p.id) {
    if (
      [
        'priehrada',
        'copperwake',
        'medznik',
        'vetrisko',
        'solstice-drift',
        'economy-lab',
        'montio-workflow',
        'prestup-bk',
        'atlas-obci',
        'frame',
        'vyjazd',
      ].includes(p.id)
    )
      return '/' + p.id + '-en-loop.mp4';
    return '';
  }
  return p.clip || p.video;
}

export function preferredFilm(p, en) {
  if (p.id === 'frame') return en ? 'frame-en' : 'frame';
  if (p.id === 'atlas-obci') return en ? 'atlas-years-en' : 'atlas-years';
  if (p.id === 'vyjazd') return en ? 'vyjazd-plans-en' : 'vyjazd-plans';
  if (p.id === 'prestup-bk') return en ? 'prestup-choice-en' : 'prestup-choice';
  if (p.id === 'economy-lab') return en ? 'economy-limits-en' : 'economy-limits';
  if (p.id === 'montio-workflow') return en ? 'montio-reconcile-en' : 'montio-reconcile';
  if (p.id === 'dvorna') return en ? 'dvorna-change-en' : 'dvorna-change';
  if (en && p.id === 'copperwake') return 'copperwake-all';
  if (p.id === 'vetrisko') return 'vetrisko-light';
  if (p.id === 'amber-circuit') return 'amber-endurance';
  if (p.id === 'priehrada') return 'priehrada-mail';
  if (en && (p.id === 'protisvit' || p.id === 'medznik')) return p.id + '-en';
  return filmId(p);
}
export function filmTechnology(p, id) {
  if (id === 'atlas-years' || id === 'atlas-years-en') return 'Canvas · SVG';
  if (id === 'vyjazd-plans' || id === 'vyjazd-plans-en') return 'D1 · SVG';
  if (id === 'Trnky') return 'SVG';
  if (id === 'economy-limits' || id === 'economy-limits-en') return 'TypeScript · SVG';
  if (hasSurveyFootage(id)) return 'UE 5.9 · DX12';
  if (id === 'dvorna-change-en') return 'Java 21 · SQLite';
  return p.filmTech || p.companion?.tech || p.tech[0];
}
export function programme(projects, t) {
  return projects.flatMap((p) => {
    const main = filmId(p);
    if (!main) return [];
    const town = main === 'Trnky';
    const versions = footage[p.id] || [[main, '', '']];
    return versions.map(([id, sk, en], index) => {
      const title = p.companion?.title || p.title;
      const route = t(sk, en);
      return {
        id,
        p,
        title,
        route,
        titleLine: title + (route ? ' · ' + route : ''),
        primary: id === preferredFilm(p, t(false, true)),
        length: duration[id],
        web: town || p.webFilm,
        tech: filmTechnology(p, id),
        video: town || index ? '/' + id + '.mp4' : p.video,
        caption: '/' + id + (town ? '-' : '.'),
        poster: town ? '/Trnky-poster.webp' : p.companion?.poster || '/' + id + '.webp',
        master: index ? null : p.master,
        original: Object.hasOwn(originals, id) ? id : null,
      };
    });
  });
}
export function filmMeta(info, entry, en) {
  const title = entry.titleLine + ' · Video · Ivan Beneda';
  const description =
    (en ? 'Watch the recording' : 'Pozrieť záznam') +
    ' (' +
    timecode(entry.length) +
    '). ' +
    info.description;
  const url = new URL(filmPath(entry.id, en), info.openGraph.url).href;
  return {
    ...info,
    title,
    description,
    openGraph: { ...info.openGraph, title, description, url },
    twitter: { ...info.twitter, title, description },
  };
}
