// The detail page, language switcher and recording all use the same study name.
export const surveyViews = [
  ['medznik', 'Grafika', 'Graphics'],
  ['checkpoint', 'Ukladanie', 'Saving'],
  ['pipeline', 'Menu', 'Menu'],
];
export function isSurvey(name) {
  return surveyViews.some(([id]) => id === name);
}
// Public addresses contain only a configuration of the 120 bundled runs.
// A run number highlights a dot in each series. It never replaces the medians.
const metricNames = { f: 'frame', g: 'gpu', p: 'p99' };
export const defaultBench = { scene: 'S1', res: 1920, metric: 'f', run: null };
export function readBench(id) {
  if (typeof id !== 'string' || id.length > 15) return defaultBench;
  const match = /^(S[1-4])\.(1080|1440)\.(frame|gpu|p99)(?:\.([1-5]))?$/.exec(id);
  if (!match) return defaultBench;
  return {
    scene: match[1],
    res: match[2] === '1080' ? 1920 : 2560,
    metric: match[3][0],
    run: match[4] ? Number(match[4]) - 1 : null,
  };
}
export function benchId({ scene, res, metric, run }) {
  const id =
    [scene, res === 1920 ? 1080 : 1440, metricNames[metric]].join('.') +
    (run === null ? '' : '.' + (run + 1));
  return id === 'S1.1080.frame' ? '' : id;
}

export function studySuffix(name, point) {
  if (name === 'nanite') {
    const id = benchId(readBench(point));
    return id ? '&study=nanite&point=' + id : '';
  }
  if (!isSurvey(name) && name !== 'protisvit') return '';
  const position =
    (name === 'checkpoint' || name === 'pipeline') && point
      ? '&point=' + encodeURIComponent(point)
      : '';
  return '&study=' + name + position;
}

// The new cut opens with the two releases. Its second half is the menu test.
const studies = [
  ['medznik', 'frame-pacing'],
  ['checkpoint', 'frame-saving'],
  ['pipeline', 'frame-saving'],
];
export function studyFilm(name) {
  return studies.find(([id]) => id === name)?.[1];
}
export function activityForFilm(id) {
  const match = studies.find(([, movie]) => movie === id);
  return match ? studySuffix(match[0]) : '';
}
export function hasSurveyFootage(id) {
  return studies.some(([, movie]) => movie === id);
}
