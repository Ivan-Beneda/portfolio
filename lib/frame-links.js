// The detail page, language switcher and recording all use the same study name.
export const surveyViews = [
  ['medznik', 'Grafika', 'Graphics'],
  ['checkpoint', 'Ukladanie', 'Saving'],
  ['pipeline', 'Menu', 'Menu'],
];
export function isSurvey(name) {
  return surveyViews.some(([id]) => id === name);
}
export function studySuffix(name, point) {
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
