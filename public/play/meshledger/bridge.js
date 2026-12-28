import './go-runtime.js';
import { internalBytes } from './payload.js';

let engine;
async function boot() {
  const go = new globalThis.Go();
  const bytes = await internalBytes(new URL('./engine.wasm', import.meta.url), 8 << 20);
  // ArrayBuffer also works on static hosts that serve .wasm as binary data.
  const { instance } = await WebAssembly.instantiate(bytes, go.importObject);
  const running = go.run(instance);
  if (!globalThis.meshledgerExamine || !globalThis.meshledgerCompare) throw Error('wasm');
  running.catch(() => {
    engine = undefined;
  });
}
export async function compute(task, input) {
  try {
    await (engine ??= boot());
  } catch (error) {
    engine = undefined;
    if (error.message === 'gzip') throw error;
    throw Error('wasm');
  }
  if (task === 'init') return true;
  if (task === 'inspect') return JSON.parse(globalThis.meshledgerExamine(new Uint8Array(input)));
  if (task === 'compare') return JSON.parse(globalThis.meshledgerCompare(JSON.stringify(input)));
  throw Error('task');
}
