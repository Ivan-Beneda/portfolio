import { readSurvey } from './survey-timing.ts';
import { shots } from './survey-shots.js';

const counts = shots.map(([n]) => n);

export async function verifiedText({ url, sha }, signal) {
  const res = await fetch(url, { signal, credentials: 'omit', redirect: 'error' });
  if (!res.ok) throw new Error('Missing local asset');
  const bytes = await res.arrayBuffer();
  if (bytes.byteLength > 96000) throw new Error('Unexpected survey length');
  const id = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
  if (id !== sha) throw new Error('Unexpected survey revision');
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

export async function readBank(bank, signal) {
  return readSurvey(await verifiedText(bank, signal), counts);
}
