import { inRange, begin, saveForLater, JOBS } from './logic.mjs';
export const LOCAL = 'switchboard07.progress.1';
export function readProgress(motion = true) {
  let data = {},
    stored = true;
  try {
    data = JSON.parse(localStorage.getItem(LOCAL)) || {};
  } catch {
    stored = false;
  }
  const options = { quality: 'normal', motion, sound: true, contrast: false, hotkeys: true };
  for (const k of ['motion', 'sound', 'contrast', 'hotkeys'])
    if (typeof data.options?.[k] === 'boolean') options[k] = data.options[k];
  const quality = data.options?.quality;
  if (['eco', 'normal', 'fine', 'flat'].includes(quality)) options.quality = quality;
  const best = JOBS.map((_, i) => {
    const n = data.best?.[i];
    return Number.isInteger(n) && n >= 10 && n <= 100 ? n : 0;
  });
  const current = inRange(data.current) ? data.current : 1;
  const saved = {};
  for (let id = 1; id <= JOBS.length; id++)
    if (data.saved?.[id]?.hw) saved[id] = saveForLater(begin(id, data.saved[id]));
  return { options, current, saved, best, stored };
}
export function writeProgress(data) {
  try {
    const { options, current, saved, best } = data;
    localStorage.setItem(LOCAL, JSON.stringify({ options, current, saved, best }));
    data.stored = true;
  } catch {
    data.stored = false;
  }
}
