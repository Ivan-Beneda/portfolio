export function median(list: number[]) {
  const values = list.slice().sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  return values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2;
}
export function readFrames(text: string) {
  const lines = text
    .replace(/^\uFEFF/, '')
    .trim()
    .split(/\r?\n/);
  if (!lines.length || lines.length > 100001) return null;
  let i = 0;
  if (/^(?:frametime|frame|ms|frametime_ms|frame_ms|frametime\s*\(ms\))$/i.test(lines[0].trim()))
    i++;
  const values = [];
  for (; i < lines.length; i++) {
    const s = lines[i].trim().replace(',', '.');
    if (!/^\d+(?:\.\d+)?$/.test(s) || !(+s > 0) || +s > 60000) return null;
    values.push(+s);
  }
  if (values.length < 2 || values.length > 100000) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return {
    values,
    mean,
    p99: sorted[Math.ceil(0.99 * values.length) - 1],
    median: median(values),
    fps: 1000 / mean,
  };
}
// Keep the frame number when reducing a long capture to a chart. Averaging a
// bucket would hide the very hitch a reviewer is trying to find.
export function scanFrames(values: number[], fps = 60, columns = 480) {
  if (
    !values.length ||
    !Number.isFinite(fps) ||
    fps <= 0 ||
    !Number.isInteger(columns) ||
    columns < 1
  )
    throw new RangeError('Invalid trace dimensions');
  const budget = 1000 / fps;
  let over = 0,
    excess = 0,
    streak = 0,
    longest = 0,
    peak = 0,
    worstStart = -1;
  const bins: { first: number; last: number; peak: number }[] = [];
  const stride = Math.ceil(values.length / columns);
  for (let i = 0; i < values.length; i++) {
    const ms = values[i];
    if (!Number.isFinite(ms) || ms <= 0) throw new RangeError('Invalid frame duration');
    if (ms > values[peak]) peak = i;
    if (ms > budget) {
      over++;
      excess += ms - budget;
      streak++;
      if (streak > longest) {
        longest = streak;
        worstStart = i - streak + 1;
      }
    } else streak = 0;
    if (i % stride === 0) bins.push({ first: i, last: i, peak: i });
    const bin = bins[bins.length - 1];
    if (ms > values[bin.peak]) bin.peak = i;
    bin.last = i;
  }
  return {
    budget,
    over,
    excess,
    longest,
    worstStart,
    peak,
    bins,
    rate: (over / values.length) * 100,
  };
}

export function budgetCSV(values: number[], fps: number) {
  const { budget } = scanFrames(values, fps);
  return [
    'frame,ms,target_fps,over_budget,excess_ms',
    ...values.map((ms, i) =>
      [i + 1, ms, fps, ms > budget ? 1 : 0, Math.max(0, ms - budget).toFixed(6)].join(','),
    ),
  ].join('\n');
}

export function runCell(values: number[]) {
  const value = median(values),
    low = Math.min(...values),
    high = Math.max(...values);
  return { value, low, high };
}
