import './go-runtime.js';

let engine;
async function boot() {
  const go = new globalThis.Go();
  const response = await fetch(new URL('./engine.wasm', import.meta.url), {
    credentials: 'omit',
    mode: 'same-origin',
    redirect: 'error',
    signal: AbortSignal.timeout?.(30000),
  });
  if (!response.ok) throw Error('wasm');
  // ArrayBuffer also works on static hosts that serve .wasm as binary data.
  const { instance } = await WebAssembly.instantiate(await response.arrayBuffer(), go.importObject);
  const running = go.run(instance);
  if (!globalThis.meshledgerExamine || !globalThis.meshledgerCompare) throw Error('wasm');
  running.catch(() => {
    engine = undefined;
  });
}
export async function compute(task, input) {
  try {
    await (engine ??= boot());
  } catch {
    engine = undefined;
    throw Error('wasm');
  }
  if (task === 'init') return true;
  if (task === 'inspect') return JSON.parse(globalThis.meshledgerExamine(new Uint8Array(input)));
  if (task === 'compare') return JSON.parse(globalThis.meshledgerCompare(JSON.stringify(input)));
  throw Error('task');
}
