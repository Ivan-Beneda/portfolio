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
  if (/^(?:frametime|frame|ms|frametime_ms|frame_ms|frametime\s*\(ms\))$/i.test(lines[0].trim())) i++;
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
