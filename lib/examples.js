// Miniatures that illustrate selected rules. They never write to the original projects.
export const events = ['visit', 'book', 'pass', 'claim'];
export function expedition(state, grade, island, action) {
  if (![7, 8, 9].includes(grade) || ![0, 1, 2].includes(island) || !events.includes(action))
    return state;
  const key = grade + '/' + island;
  const before = state[key] || 0;
  const flag = 1 << events.indexOf(action);
  if (before & flag) return state;
  if ((action === 'book' && !(before & 1)) || (action === 'claim' && before !== 7)) return state;
  return { ...state, [key]: before | flag };
}

const drives = {
  sata: { mount: [], data: ['mount'], power: ['mount'], boot: ['data', 'power'] },
  m2: { insert: [], lower: ['insert'], fix: ['lower'], boot: ['fix'] },
};
export function taskNames(kind) {
  return Object.hasOwn(drives, kind) ? Object.keys(drives[kind]) : [];
}
export function attach(kind, done, operation) {
  if (!taskNames(kind).includes(operation) || done.includes(operation)) return done;
  const missing = drives[kind][operation].filter((k) => !done.includes(k));
  return missing.length ? done : [...done, operation];
}

export const periods = [3, 7, 14];
export const items = ['calculator', 'book', 'charger'];
export function loanSnapshot(seed) {
  const match = /^([0-2])-(3|7|14)-(1|2|3)$/.exec(seed);
  return match
    ? { index: +match[1], days: +match[2], step: +match[3] }
    : { index: 0, days: 7, step: 0 };
}
export function loanLink({ index, days, step }, en) {
  const path = '/?p=loans' + (en ? '&lang=en' : '');
  if (step === 0) return path;
  return path + '&demo=' + index + '-' + days + '-' + step;
}
