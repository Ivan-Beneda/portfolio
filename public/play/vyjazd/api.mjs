import { Issue, applyDemo, demo, DEMO_LIMIT } from './dispatch.mjs';

const endpoint = '/api/vyjazd';
const key = 'vyjazd-v1-desk';
function workspace() {
  let saved;
  try {
    saved = sessionStorage.getItem(key);
  } catch {}
  if (/^[a-f0-9]{32}$/.test(saved)) return saved;
  const generated = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
  try {
    sessionStorage.setItem(key, generated);
  } catch {}
  return generated;
}

async function request(url, body, download = false) {
  const init = body
    ? {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-vyjazd': '1' },
        body: JSON.stringify(body),
      }
    : {};
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), download ? 45000 : 14000);
  try {
    const response = await fetch(url, {
      ...init,
      credentials: 'omit',
      cache: 'no-store',
      mode: 'same-origin',
      redirect: 'error',
      signal: abort.signal,
    });
    if (download && response.ok) return await response.blob();
    const data = await response.json();
    if (!response.ok || data.error) {
      const error = new Issue(data.error || 'unavailable', data.detail);
      if (data.error === 'stale') error.state = data.state;
      throw error;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export async function connect() {
  const cat = await request('./catalog.json');
  let config;
  try {
    config = await request(endpoint);
    if (config.version !== 1 || typeof config.local !== 'boolean') throw new Error('incompatible API');
  } catch {
    // Static hosting without a Worker may practise with the same closed rules.
    // Never silently switch a desktop launch to in-memory storage.
    if (location.hostname === '127.0.0.1' && location.pathname === '/') throw new Issue('unavailable');
    return {
      cat,
      sandbox: true,
      local: false,
      limit: DEMO_LIMIT,
      async read(s) {
        return s || demo(cat);
      },
      async update(s, command) {
        return applyDemo(cat, s, command, Math.floor(Date.now() / 1000));
      },
    };
  }
  if (config.local && location.hostname !== '127.0.0.1') throw new Issue('unavailable');
  const session = config.local ? null : workspace();
  const identify = (book) => (config.local ? { book } : { workspace: session });
  return {
    cat,
    sandbox: false,
    local: config.local,
    limit: config.limit,
    async read(s, book = s?.book || 'sample') {
      const data = await request(endpoint, { op: 'read', ...identify(book) });
      if (!data.state || data.state.book !== book) throw new Issue('unavailable');
      return data.state;
    },
    async update(s, command) {
      const data = await request(endpoint, { op: 'act', ...identify(s.book), expect: s.rev, command });
      if (!data.state || data.state.book !== s.book || data.state.rev !== s.rev + 1)
        throw new Issue('unavailable');
      return data.state;
    },
    async backup(s) {
      if (!config.local) throw new Issue('unavailable');
      return request(endpoint, { op: 'backup', book: s.book, expect: s.rev }, true);
    },
  };
}
