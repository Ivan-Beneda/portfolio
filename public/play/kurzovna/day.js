import { checked, coins, currencies, change } from './model.js';

export const symbols = Object.keys(coins);
export const hour = 3600;
const day = 24 * hour;
const iso = (t) => new Date(t * 1000).toISOString().replace('.000Z', 'Z');
export const dateKey = (t) => iso(t).slice(0, 10);

// Revalidate the same public responses used by the chart. The final hour can
// differ across feeds when a refresh straddles the UTC hour boundary.
export function hourly(doc, currency, symbol) {
  checked(doc, currency, symbol, 60);
  if (
    !currencies.includes(currency) ||
    !symbols.includes(symbol) ||
    doc.fetched < 946684800 ||
    doc.fetched >= 253402300800 ||
    doc.candles.at(-1)[0] > doc.fetched + 60 ||
    doc.fetched - doc.candles.at(-1)[0] > hour + 300 ||
    doc.candles.some(
      (r) => r[6] > 1e10 || r.slice(1, 6).some((v, i) => v > 1e16 || (i !== 4 && v < 1e-12)),
    )
  )
    throw Error('hourly');
  return doc;
}

export function periods(fetched) {
  // 29 complete UTC days fit in the requested history even at 23:59 UTC.
  const midnight = Math.floor(fetched / day) * day;
  return Array.from({ length: 29 }, (_, i) => dateKey(midnight - (i + 1) * day));
}

export function makeDay(docs, currency, date = '') {
  const sources = new Map();
  for (const doc of docs) {
    if (sources.has(doc.asset)) throw Error('duplicate');
    sources.set(doc.asset, hourly(doc, currency, doc.asset));
  }
  if (!sources.size) throw Error('empty');
  const fetched = Math.max(...docs.map((d) => d.fetched));
  const dates = periods(fetched);
  if (date && !dates.includes(date)) throw Error('day');
  const start = date
    ? Date.parse(date + 'T00:00:00Z') / 1000
    : Math.floor(fetched / hour) * hour - day;
  const times = Array.from({ length: 24 }, (_, i) => start + i * hour);
  const rows = symbols.map((asset) => {
    const source = sources.get(asset);
    const candles = new Map(source?.candles.slice(0, -1).map((r) => [r[0], r]));
    const cells = times.map((ts) => {
      const row = candles.get(ts);
      if (!row) return null;
      const [, open, high, low, close, volume, trades] = row;
      return {
        open,
        high,
        low,
        close,
        volume,
        trades,
        change: change(close, open),
        range: ((high - low) / open) * 100,
      };
    });
    const covered = cells.filter(Boolean).length;
    const delta = covered === 24 ? change(cells[23].close, cells[0].open) : null;
    return { asset, source, cells, covered, delta };
  });
  return { currency, fetched, dates, date, start, end: start + day, times, rows };
}

// Match Go's shortest non-exponential representation for quantities and
// prices. Keep small volumes as decimal amounts rather than rounding to zero.
function decimal(x) {
  const [digits, exponent] = String(x).split('e');
  if (!exponent) return digits;
  const compact = digits.replace('.', '');
  const point = 1 + Number(exponent);
  return point <= 0
    ? '0.' + '0'.repeat(-point) + compact
    : point >= compact.length
      ? compact.padEnd(point, '0')
      : compact.slice(0, point) + '.' + compact.slice(point);
}

function rate(value) {
  return Math.abs(value) < 1e21 ? value.toFixed(6) : decimal(value) + '.000000';
}

export function dayCsv(matrix) {
  const header =
    'start_utc,asset,currency,status,open,high,low,close,volume,trades,change_pct,range_pct,window_change_pct,fetched_utc,fallback,source';
  const lines = [header];
  for (const { asset, source, cells, delta } of matrix.rows) {
    cells.forEach((v, i) => {
      const status = v ? 'closed' : source ? 'missing' : 'unavailable';
      lines.push(
        [
          iso(matrix.times[i]),
          asset,
          matrix.currency,
          status,
          ...(v
            ? [
                decimal(v.open),
                decimal(v.high),
                decimal(v.low),
                decimal(v.close),
                decimal(v.volume),
                v.trades,
                rate(v.change),
                rate(v.range),
              ]
            : Array(8).fill('')),
          delta === null ? '' : rate(delta),
          source ? iso(source.fetched) : '',
          source ? source.stale : '',
          'Kraken',
        ].join(','),
      );
    });
  }
  return lines.join('\r\n') + '\r\n';
}
