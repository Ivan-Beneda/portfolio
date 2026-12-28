import { hourly, symbols } from './day.js';
import { stale } from './model.js';

// Keep one new hourly call outstanding. The existing adapter spaces upstream
// starts. A full fan-out can overflow its bounded queue on a cold cache.
export function dayFeeds({ request, now, changed }) {
  let latest = [];
  let unit;
  let active;
  function cancel() {
    active?.abort();
    active = null;
  }

  async function load(currency, seeds = [], force = true) {
    cancel();
    if (currency !== unit) {
      latest = [];
      unit = currency;
    }
    const previous = new Map(latest.map((v) => [v.asset, v]));
    for (const doc of seeds) {
      if (doc?.interval !== 60 || doc.currency !== unit) continue;
      try {
        if (doc.fetched > (previous.get(doc.asset)?.fetched ?? 0)) {
          previous.set(doc.asset, hourly(doc, unit, doc.asset));
        }
      } catch {
        // Other views are optional accelerators, never required for this view.
      }
    }
    const batch = new AbortController();
    active = batch;
    const incoming = [];
    const pending = new Set(symbols);
    const publish = () =>
      changed(pending.size && latest.length ? latest : incoming.slice(), pending);
    publish();
    for (const symbol of symbols) {
      if (batch.signal.aborted) return;
      const saved = previous.get(symbol);
      if (!force && saved && !stale(saved, now()) && now() - saved.fetched < 180) {
        incoming.push(saved);
      } else {
        const single = new AbortController();
        const abort = () => single.abort();
        batch.signal.addEventListener('abort', abort);
        const timer = setTimeout(abort, 15800);
        try {
          const raw = await request(
            'currency=' + currency + '&asset=' + symbol + '&interval=60',
            single.signal,
          );
          if (batch.signal.aborted) return;
          const doc = hourly(raw, currency, symbol);
          if (now() - doc.fetched > 3600 || doc.fetched > now() + 120) throw Error('age');
          incoming.push(doc);
        } catch {
          if (batch.signal.aborted) return;
          if (saved && now() - saved.fetched <= 3600 && saved.fetched <= now() + 120) {
            incoming.push({ ...saved, stale: true });
          }
        } finally {
          clearTimeout(timer);
          batch.signal.removeEventListener('abort', abort);
        }
      }
      pending.delete(symbol);
      if (!pending.size) {
        active = null;
        latest = incoming;
      }
      publish();
    }
  }
  return { load, cancel };
}
