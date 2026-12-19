import { compute } from './bridge.js';

self.onmessage = async ({ data: { id, task, input } }) => {
  try {
    const result = await compute(task, input);
    self.postMessage({ id, result });
  } catch {
    self.postMessage({ id, error: true });
  }
};
