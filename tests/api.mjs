// Limit write tests to the local emulator. No public leaderboard entries.
import assert from 'node:assert/strict';
import { levels } from '../lib/crates.ts';
import { lander, flyTick } from '../lib/arcade.ts';
const endpoint = 'http://127.0.0.1:' + (Number(process.env.PORT) || 5173) + '/api/arcade';
async function request(data, expected = 200, type = 'application/json') {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'content-type': type },
    body: JSON.stringify(data),
  });
  assert.equal(res.status, expected, JSON.stringify(data).slice(0, 125));
  return res.json();
}
const run = { action: 'score', game: 'crates', stage: 0, inputs: '11' };
const result = await request({ action: 'solve', level: levels[0] });
assert.equal(result.path, '11');
await request({ action: 'solve', level: '123' }, 400);
await request({ ...run, score: 9999999 }, 400);
await request({ ...run, stage: '0' }, 422);
await request({ ...run, inputs: '1' }, 422);
await request({ ...run, inputs: '0'.repeat(5000) }, 400);
await request(run, 415, 'text/plain');
const all = await Promise.all([request(run), request({ ...run, inputs: '0211' }), request(run)]);
assert.equal(Math.max(...all.map((x) => x.best)), 998);
assert.deepEqual(await (await fetch(endpoint + '?game=crates&stage=0')).json(), { best: 998 });
assert.equal((await fetch(endpoint + '?game=crates&stage=11')).status, 400);
const s = lander(0);
let inputs = '';
while (!s.done) {
  const t = s.vy > Math.min(2.6, 0.68 + (380 - s.y) * 0.04) ? 1 : 0;
  flyTick(s, t);
  inputs += t;
}
assert.ok(s.win);
assert.equal((await request({ action: 'score', game: 'luna', stage: 0, inputs })).score, s.score);
console.log('Local D1 checks passed, including concurrent scores and invalid replays');

// The same conditional write protects both the standalone version and this route.
function sandbox(route) {
  const key = crypto.randomUUID().replaceAll('-', '');
  return async (data = {}) => {
    const response = await fetch(new URL('/api/' + route, endpoint), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-sandbox-key': key },
      body: JSON.stringify(data),
    });
    return { status: response.status, ...(await response.json()) };
  };
}
const trnky = sandbox('trnky');
assert.equal((await trnky()).revision, 0);
const payments = await Promise.all(
  Array.from({ length: 8 }, () => trnky({ revision: 0, action: ['cash', 3, 1] })),
);
assert.equal(payments.filter((r) => r.status === 200).length, 1);
assert.equal(payments.filter((r) => r.status === 409).length, 7);
assert.equal((await trnky()).state.people[3].wallet, 30);
assert.equal((await trnky({ revision: 1, action: ['cash', 3, 1] })).status, 422);
assert.equal((await sandbox('trnky')()).state.people[3].wallet, 0);
console.log('Trnky paid a single voucher once and kept two game days separate');

const civic = sandbox('civic');
const issue = ['file', 73, 2, 4, 0];
const reports = await Promise.all(
  Array.from({ length: 10 }, () => civic({ revision: 0, action: issue })),
);
assert.equal(reports.filter((r) => r.status === 200).length, 1);
assert.equal(reports.filter((r) => r.status === 409).length, 9);
assert.equal((await civic()).state.cases.length, 8);
assert.equal((await civic({ revision: 1, action: issue })).status, 422);
const visits = await Promise.all(
  [4, 8].map((id) => civic({ revision: 1, action: ['assign', id, 2, 8] })),
);
assert.deepEqual(visits.map((v) => v.status).sort(), [200, 409]);
assert.equal((await sandbox('civic')()).state.cases.length, 7);
console.log('Mestský servis prevented duplicate registration and conflicting dispatch');
