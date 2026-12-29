import { runCell } from './stats.ts';

// The source has one aggregate per process run, not the underlying frames.
// f and g are the run's means. p already contains that run's P99.
type Measurement = { s: string; v: string; w: number; i: number; f: number; g: number; p: number };
type Metric = 'f' | 'g' | 'p';
const variants = ['N', 'L', 'R'] as const;

export function scenario(
  data: readonly Measurement[],
  scene: string,
  width: number,
  metric: Metric,
) {
  const runs = data.filter((r) => r.s === scene && r.w === width);
  const rows = variants.map((v) => {
    const group = runs.filter((r) => r.v === v).sort((a, b) => a.i - b.i);
    if (
      group.length !== 5 ||
      group.some((r, i) => r.i !== i + 1 || !Number.isFinite(r[metric]) || r[metric] <= 0)
    )
      throw Error('Missing or invalid benchmark repetition');
    const values = group.map((r) => r[metric]);
    // Keep chronological order for the ledger. For ties, identify only the third item.
    const central = [0, 1, 2, 3, 4].sort((a, b) => values[a] - values[b] || a - b)[2];
    return { ...runCell(values), v, values, central };
  });
  const diff = (rows[0].value / rows[1].value - 1) * 100;
  return { runs, rows, diff };
}

// Source values are supplied in ms to six decimal places. Round only for display.
export function milliseconds(n: number, separator: string) {
  const units = Math.round(Math.round(n * 1e6) / 1000);
  return (units / 1000).toFixed(3).replace('.', separator);
}
