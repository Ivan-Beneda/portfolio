export const coins = {
  BTC: ['Bitcoin', '#f4ac52'],
  ETH: ['Ethereum', '#a3acff'],
  SOL: ['Solana', '#54d3d5'],
  XRP: ['XRP', '#d4e4ef'],
  ADA: ['Cardano', '#56aaff'],
  DOGE: ['Dogecoin', '#d1b75c'],
  DOT: ['Polkadot', '#f17da9'],
  LTC: ['Litecoin', '#98b3db'],
};
export const currencies = ['EUR', 'USD'];
export const ranges = { '1D': [5, 288], '7D': [60, 168], '30D': [60, 720], '1Y': [1440, 365] };
export const change = (x, ref) => (ref > 0 ? (x / ref - 1) * 100 : null);
export function moving(rows, n = 20) {
  let sum = 0;
  return rows.map((r, i) => {
    sum += r[4];
    if (i >= n) sum -= rows[i - n][4];
    return i < n - 1 ? null : sum / n;
  });
}
export function chartWindow(rows, range, last = rows.length, count = ranges[range][1]) {
  if (!rows.length) return { rows: [], sma: [], start: 0, last: 0 };
  const length = Math.min(Math.max(8, Math.round(count)), rows.length);
  const stop = Math.min(Math.max(length, Math.round(last)), rows.length);
  const start = stop - length,
    visible = rows.slice(start, stop),
    sma = moving(rows).slice(start, stop);
  return {
    rows: visible,
    sma,
    start,
    last: stop,
    provisional: stop === rows.length,
    high: Math.max(...visible.map((r) => r[2])),
    low: Math.min(...visible.map((r) => r[3])),
    delta: change(visible.at(-1)[4], visible[0][1]),
    volume: visible.reduce((sum, r) => sum + r[5], 0),
  };
}
export function checked(raw, unit, asset = '', interval = 0) {
  if (
    !raw ||
    raw.provider !== 'Kraken' ||
    raw.currency !== unit ||
    !Number.isSafeInteger(raw.fetched) ||
    typeof raw.stale !== 'boolean'
  )
    throw Error('feed');
  if (!asset) {
    if (
      raw.quotes?.length !== Object.keys(coins).length ||
      !Object.keys(coins).every((a) => raw.quotes.some((q) => q.asset === a))
    )
      throw Error('quotes');
    for (const q of raw.quotes) {
      if (
        ![q.price, q.open, q.ask, q.bid, q.high24, q.low24].every(
          (n) => Number.isFinite(n) && n > 0
        ) ||
        !Number.isFinite(q.volume24) ||
        q.volume24 < 0 ||
        q.ask < q.bid ||
        q.high24 < q.low24
      )
        throw Error('quote');
    }
  } else {
    if (
      raw.asset !== asset ||
      raw.interval !== interval ||
      !Array.isArray(raw.candles) ||
      raw.candles.length < 2 ||
      raw.candles.length > 721
    )
      throw Error('chart');
    let previous = 0;
    for (const r of raw.candles) {
      if (
        !Array.isArray(r) ||
        r.length !== 7 ||
        !r.every(Number.isFinite) ||
        r[0] <= previous ||
        r[0] % (interval * 60) !== 0 ||
        r[2] < Math.max(r[1], r[4]) ||
        r[3] > Math.min(r[1], r[4]) ||
        r[3] <= 0 ||
        r[5] < 0 ||
        !Number.isSafeInteger(r[6]) ||
        r[6] < 0
      )
        throw Error('row');
      previous = r[0];
    }
  }
  return raw;
}
export function stale(d, seconds) {
  return (
    !d ||
    d.stale ||
    seconds - d.fetched >
      Math.max(125, d.interval === 1440 ? 690 : d.interval === 60 ? 250 : 125) ||
    d.fetched > seconds + 120
  );
}
export function checkAlerts(alerts, data, now) {
  if (stale(data, now)) return alerts;
  return alerts.map((a) => {
    const price = data.quotes.find((q) => q.asset === a.asset)?.price;
    if (!price || a.hit || a.currency !== data.currency) return a;
    return (a.above ? price >= a.target : price <= a.target)
      ? { ...a, hit: { price, at: data.fetched } }
      : a;
  });
}
const SCALE = 100000000n;
export function amount(v, zero = false) {
  const text = String(v).trim().replace(',', '.');
  if (!/^\d{1,9}(?:\.\d{1,8})?$/.test(text)) throw Error('amount');
  const [whole, fraction = ''] = text.split('.');
  const value = BigInt(whole) * SCALE + BigInt(fraction.padEnd(8, '0'));
  if (!zero && value === 0n) throw Error('amount');
  return value;
}
export const asNumber = (n) => Number(n) / 1e8;
const rounded = (x, y) => (x + y / 2n) / y;
// Model ledger only, in memory. All internal units have eight decimals.
// Released cost is proportional to the quantity removed from the open lot.
export function positions(entries, unit) {
  const result = {};
  for (const r of entries) {
    if (
      !Object.hasOwn(coins, r.asset) ||
      !currencies.includes(r.currency) ||
      !['buy', 'sell'].includes(r.side)
    )
      throw Error('entry');
    if (r.currency !== unit) continue;
    const qty = amount(r.qty),
      price = amount(r.price),
      fee = amount(r.fee || '0', true);
    const gross = rounded(qty * price, SCALE);
    const p = (result[r.asset] ??= { qty: 0n, cost: 0n, closed: 0n });
    if (r.side === 'buy') {
      p.qty += qty;
      p.cost += gross + fee;
    } else {
      if (qty > p.qty) throw Error('balance');
      if (fee > gross) throw Error('fee');
      const released = rounded(qty * p.cost, p.qty);
      p.qty -= qty;
      p.cost -= released;
      p.closed += gross - fee - released;
    }
    if (p.cost > 100000000000000000n || p.qty > 100000000000000000n) throw Error('size');
  }
  return Object.entries(result).map(([asset, p]) => ({
    asset,
    units: asNumber(p.qty),
    cost: asNumber(p.cost),
    closed: asNumber(p.closed),
    average: p.qty ? asNumber(rounded(p.cost * SCALE, p.qty)) : 0,
  }));
}
export function summary(entries, d) {
  const rows = positions(entries, d.currency).map((p) => {
    const price = d.quotes.find((q) => q.asset === p.asset).price;
    const value = p.units * price;
    return { ...p, value, open: value - p.cost };
  });
  const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  return { rows, value: sum('value'), open: sum('open'), cost: sum('cost'), closed: sum('closed') };
}
const headings = 'asset,currency,side,quantity,unit_price,fee';
export function exportEntries(entries) {
  const lines = entries.map((r) =>
    [r.asset, r.currency, r.side, r.qty, r.price, r.fee || '0']
      .map((s) => String(s).replace(',', '.'))
      .join(',')
  );
  return [headings, ...lines].join('\r\n') + '\r\n';
}
export function importEntries(text) {
  if (text.length > 50000) throw Error('file');
  const [head, ...lines] = text
    .replace(/^\ufeff/, '')
    .trim()
    .split(/\r?\n/);
  if (head !== headings || !lines.length || lines.length > 200) throw Error('file');
  const records = lines.map((line) => {
    const parts = line.split(',');
    if (parts.length !== 6) throw Error('file');
    const [asset, currency, side, qty, price, fee] = parts;
    return { asset, currency, side, qty, price, fee };
  });
  for (const unit of currencies) positions(records, unit);
  return records;
}
export function chartCsv(doc, view) {
  return (
    [
      'start_utc,asset,currency,interval_min,open,high,low,close,volume,trades,provisional,source',
      ...view.rows.map((r, i) =>
        [
          new Date(r[0] * 1000).toISOString().replace('.000Z', 'Z'),
          doc.asset,
          doc.currency,
          doc.interval,
          ...r.slice(1),
          view.provisional && i === view.rows.length - 1,
          doc.provider,
        ].join(',')
      ),
    ].join('\r\n') + '\r\n'
  );
}
