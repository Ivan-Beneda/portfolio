// Compare like administrative levels and a fixed population band in the first
// selected year. Nothing in later years can add or remove a member.
import { capital, east, cities, compareNames, facts, validPeriod, metrics } from './model.js';

export const bands = [10, 25, 50];
export const boundaries = ['national', 'region', 'district'];
export const pageSize = 5;
const boroughs = new Set([...cities[capital], ...cities[east]]);
const military = new Set(['SK0106500267', 'SK032B518581', 'SK0412518638']);

export function family(area) {
  if (area.kind === 'city') return 'town';
  if (area.kind !== 'local') return area.kind;
  if (military.has(area.id)) return 'military';
  return boroughs.has(area.parent) ? 'borough' : 'town';
}
function region(area) {
  return area.kind === 'city' ? area.parent : area.id.slice(0, 5);
}
export function scopes(area) {
  const level = family(area);
  if (level === 'district' || area.kind === 'city') return boundaries.slice(0, 2);
  if (level === 'town' || level === 'borough') return boundaries;
  return boundaries.slice(0, 1);
}

export function selection(index, input) {
  const params = new URLSearchParams(input);
  const once = (k) => (params.getAll(k).length === 1 ? params.get(k) : '');
  const band = once('band'),
    scope = once('within'),
    peer = once('peer');
  const ar = index.byId.get(once('id'));
  return {
    band: bands.map(String).includes(band) ? Number(band) : 25,
    scope: (ar ? scopes(ar) : boundaries).includes(scope) ? scope : 'national',
    peer: index.byId.has(peer) ? peer : null,
  };
}

// A type-7 sample quantile, matching R's default. Input is already sorted.
// We withhold the middle band when fewer than four reference values exist.
export function quantile(sorted, p) {
  if (!sorted.length || !Number.isFinite(p) || p < 0 || p > 1) return null;
  const h = (sorted.length - 1) * p,
    lo = Math.floor(h),
    a = sorted[lo];
  return a + (sorted[Math.ceil(h)] - a) * (h - lo);
}
export function distribution(values) {
  const valid = values.filter(Number.isFinite).sort((a, b) => a - b);
  return {
    n: valid.length,
    median: quantile(valid, 0.5),
    low: valid.length >= 4 ? quantile(valid, 0.25) : null,
    high: valid.length >= 4 ? quantile(valid, 0.75) : null,
  };
}

export function cohort(index, { id, from, to, metric }, settings = {}) {
  const anchor = index.byId.get(id);
  if (!anchor || !validPeriod(index.years, from, to) || !Object.hasOwn(metrics, metric))
    throw RangeError('period or area');
  const first = index.years[0],
    base = anchor.values[from - first][0];
  const type = family(anchor);
  const band = bands.includes(settings.band) ? settings.band : 25;
  const scope = scopes(anchor).includes(settings.scope) ? settings.scope : 'national';
  const min = Math.ceil((base * (100 - band)) / 100);
  const max = Math.floor((base * (100 + band)) / 100);
  const usable = base > 0 && !['country', 'military'].includes(type);
  function qualifies(a) {
    if (a.id === id || family(a) !== type) return false;
    if (scope === 'region' && region(a) !== region(anchor)) return false;
    if (scope === 'district' && (a.kind !== 'local' || a.parent !== anchor.parent)) return false;
    const people = a.values[from - first][0];
    return people > 0 && people >= min && people <= max;
  }
  const years = index.years.filter((y) => y >= from && y <= to);
  const row = (area) => {
    const values = years.map((y) => facts(area, from, y, first));
    return {
      area,
      start: values[0].count,
      end: values.at(-1),
      values,
      distance: Math.abs(values[0].count - base),
    };
  };
  const focus = row(anchor);
  const rows = usable
    ? index.all
        .filter(qualifies)
        .map(row)
        .sort((a, b) => a.distance - b.distance || compareNames(a.area, b.area))
    : [];
  const peer = rows.find((r) => r.area.id === settings.peer) ?? rows[0] ?? null;
  const series = years.map((year, i) => ({
    year,
    focus: focus.values[i][metric],
    other: peer?.values[i][metric] ?? null,
    ...distribution(rows.map((r) => r.values[i][metric])),
  }));
  return {
    focus,
    peer,
    rows,
    series,
    from,
    to,
    years,
    base,
    metric,
    type,
    scope,
    band,
    min,
    max,
    usable,
  };
}

export function ageShift(row, key) {
  const a = row.values[0][key],
    b = row.end[key];
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) * 100) / 100 : null;
}

const csvCell = (v) => {
  if (v == null) return '';
  if (typeof v === 'number')
    return Number.isFinite(v) ? String(Math.round(v * 1000000) / 1000000).replace('.', ',') : '';
  return '"' + String(v).replaceAll('"', '""') + '"';
};

// Each series includes the baseline. Group statistics use all reference areas,
// with one equally weighted observation per area and no anchor.
export function peerCSV(c, en = false) {
  const t = (sk, eng) => (en ? eng : sk);
  const headings = t(
    [
      'Rola',
      'Kód',
      'Územie',
      'Začiatok',
      'Rok',
      'Rozpätie ± (%)',
      'Výber',
      'Od',
      'Do',
      'Obyvatelia',
      'Zmena (%)',
      '0–14 (%)',
      '15–64 (%)',
      '65+ (%)',
      'Medián veku',
      '0–14 (p. b.)',
      '15–64 (p. b.)',
      '65+ (p. b.)',
      'Ukazovateľ',
      'Počet porovnaní',
      'Q1',
      'Medián skupiny',
      'Q3',
      'Zdroj',
    ],
    [
      'Role',
      'Code',
      'Area',
      'Base year',
      'Year',
      'Band ± (%)',
      'Scope',
      'Min',
      'Max',
      'Residents',
      'Change (%)',
      '0–14 (%)',
      '15–64 (%)',
      '65+ (%)',
      'Median age',
      '0–14 (pp)',
      '15–64 (pp)',
      '65+ (pp)',
      'Measure',
      'Peer count',
      'Q1',
      'Peer median',
      'Q3',
      'Source',
    ]
  );
  const lines = [headings];
  for (const row of [c.focus, ...c.rows]) {
    const role =
      row === c.focus
        ? t('Výber', 'Anchor')
        : row === c.peer
          ? t('Zvýraznené', 'Highlighted')
          : t('Skupina', 'Peer');
    for (const [i, v] of row.values.entries()) {
      const stat = c.series[i];
      lines.push([
        role,
        row.area.id,
        row.area.name,
        c.from,
        stat.year,
        c.usable ? c.band : null,
        c.usable ? c.scope : null,
        c.usable ? c.min : null,
        c.usable ? c.max : null,
        v.count,
        v.change,
        v.child,
        v.working,
        v.senior,
        v.median,
        ...['child', 'working', 'senior'].map((k) => ageShift({ values: row.values, end: v }, k)),
        c.metric,
        stat.n,
        stat.low,
        stat.median,
        stat.high,
        'ŠÚ SR · om7101rr / om7052rr · CC BY 4.0 · Atlas obcí · 12.12.2026',
      ]);
    }
  }
  return '\ufeff' + lines.map((r) => r.map(csvCell).join(';')).join('\r\n') + '\r\n';
}
