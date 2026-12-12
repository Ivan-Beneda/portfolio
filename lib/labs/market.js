/** Hosted port of the Go market endpoint for runtimes without a Go process. */
const aliases = {
  BTC: 'XXBTZ',
  ETH: 'XETHZ',
  SOL: 'SOL',
  XRP: 'XXRPZ',
  ADA: 'ADA',
  DOGE: 'XDG',
  DOT: 'DOT',
  LTC: 'XLTCZ',
};
const symbols = Object.keys(aliases);
const pair = (symbol, currency) => (({ BTC: 'XBT', DOGE: 'XDG' })[symbol] || symbol) + currency;
const base = 'https://api.kraken.com/0/public/';
const check = (ok) => {
  if (!ok) throw Error('invalid');
};
const fail = (status) =>
  Response.json(
    { error: status === 400 ? 'invalid' : status === 405 ? 'method' : 'unavailable' },
    {
      status,
      headers: { 'Cache-Control': 'no-store', ...(status > 405 ? { 'Retry-After': '25' } : {}) },
    }
  );
const reply = (snapshot, stale = false) =>
  Response.json(
    { ...snapshot, stale },
    { headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }
  );
export function selection(url) {
  const { searchParams: q, search } = new URL(url);
  check(search.length <= 91);
  for (const [k, v] of q)
    check(['currency', 'asset', 'interval'].includes(k) && !!v && q.getAll(k).length === 1);
  const currency = q.get('currency'),
    asset = q.get('asset'),
    minutes = q.get('interval');
  check(currency === 'EUR' || currency === 'USD');
  if (asset === null && minutes === null) {
    return {
      currency,
      url: base + 'Ticker?pair=' + symbols.map((symbol) => pair(symbol, currency)).join(','),
      ttl: 45,
    };
  }
  check(Object.hasOwn(aliases, asset) && ['5', '60', '1440'].includes(minutes));
  return {
    currency,
    asset,
    interval: Number(minutes),
    url: base + 'OHLC?pair=' + pair(asset, currency) + '&interval=' + minutes,
    ttl: { 5: 60, 60: 180, 1440: 600 }[minutes],
  };
}
function num(v, allowZero = false) {
  check(typeof v === 'string' && v.trim().length > 0);
  const n = Number(v);
  check(Number.isFinite(n) && n >= 0 && (allowZero || n > 0) && n <= 1e16);
  return n;
}
export function normalize(raw, s, fetched) {
  check(raw?.error?.length === 0 && Array.isArray(raw.error) && raw.result);
  const { asset, currency, interval } = s;
  const out = { provider: 'Kraken', fetched, currency, stale: false };
  if (!asset) {
    out.quotes = symbols.map((symbol) => {
      const t = raw.result[aliases[symbol] + currency];
      check(t && ['c', 'a', 'b', 'h', 'l', 'v'].every((k) => Array.isArray(t[k])));
      const quote = {
        asset: symbol,
        price: num(t.c[0]),
        open: num(t.o),
        bid: num(t.b[0]),
        ask: num(t.a[0]),
        high24: num(t.h[1]),
        low24: num(t.l[1]),
        volume24: num(t.v[1], true),
      };
      check(quote.ask >= quote.bid && quote.high24 >= quote.low24);
      return quote;
    });
  } else {
    const rows = raw.result[aliases[asset] + currency];
    check(Array.isArray(rows) && rows.length >= 2 && rows.length <= 721);
    let last = 0;
    out.asset = asset;
    out.interval = interval;
    out.candles = rows.map((row) => {
      check(Array.isArray(row) && row.length === 8);
      const stamp = row[0],
        trades = row[7];
      check(
        Number.isSafeInteger(stamp) &&
          stamp > last &&
          stamp % (interval * 60) === 0 &&
          stamp <= fetched + 60
      );
      check(Number.isSafeInteger(trades) && trades >= 0 && trades <= 1e10);
      const open = num(row[1]),
        high = num(row[2]),
        low = num(row[3]),
        close = num(row[4]),
        volume = num(row[6], true);
      check(high >= Math.max(open, close) && low <= Math.min(open, close));
      last = stamp;
      return [stamp, open, high, low, close, volume, trades];
    });
    check(fetched - last <= interval * 60 + 300);
  }
  return out;
}
async function request(s, transport, clock) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await transport(s.url, {
      headers: { Accept: 'application/json' },
      redirect: 'manual',
      signal: controller.signal,
    });
    check(res.status === 200 && Number(res.headers.get('content-length')) <= 1048576);
    const reader = res.body.getReader(),
      decoder = new TextDecoder('utf-8', { fatal: true });
    let bytes = 0,
      text = '';
    try {
      for (;;) {
        const part = await reader.read();
        if (part.done) break;
        bytes += part.value.length;
        if (bytes > 1048576) {
          await reader.cancel();
          throw RangeError('bytes');
        }
        text += decoder.decode(part.value, { stream: true });
      }
    } finally {
      reader.releaseLock();
    }
    return normalize(JSON.parse(text + decoder.decode()), s, Math.floor(clock() / 1000));
  } finally {
    clearTimeout(timer);
  }
}
// Only 50 possible cache keys. Work is coalesced per key and start times
// are spaced across markets within this instance. Never proxy client headers.
export function makeEndpoint(transport = fetch, clock = Date.now, spacing = 1100) {
  const items = new Map();
  let next = 0;
  return async (req) => {
    if (req.method !== 'GET') return fail(405);
    let s;
    try {
      s = selection(req.url);
    } catch {
      return fail(400);
    }
    const item = items.get(s.url) || { data: null, pending: null, retry: 0 };
    items.set(s.url, item);
    const now = clock();
    const fallback = (status) =>
      item.data && clock() / 1000 - item.data.fetched <= 3600
        ? reply(item.data, true)
        : fail(status);
    if (item.data && now / 1000 - item.data.fetched < s.ttl) return reply(item.data);
    if (now < item.retry) return fallback(503);
    if (!item.pending) {
      const wait = Math.max(0, next - now);
      if (wait > 5000) return fallback(429);
      next = now + wait + spacing;
      item.pending = (async () => {
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
        try {
          item.data = await request(s, transport, clock);
          return item.data;
        } catch {
          item.retry = clock() + 25000;
          return null;
        } finally {
          item.pending = null;
        }
      })();
    }
    const value = await item.pending;
    return value ? reply(value) : fallback(503);
  };
}
export const endpoint = makeEndpoint();
