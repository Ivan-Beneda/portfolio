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
assert.equal((await fetch(endpoint + '?game=crates&stage=' + (levels.length - 1))).status, 200);
assert.equal((await fetch(endpoint + '?game=crates&stage=' + levels.length)).status, 400);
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
{
  const mapCatalogue = (query) => fetch(new URL('/play/kompas-ucm/api/kompas' + query, endpoint));
  const place = await (await mapCatalogue('?room=SM%C5%A021')).json();
  assert.equal(place.place.id, 'spacince');
  assert.deepEqual(
    place.rooms.map((r) => r.code),
    ['SMŠ21'],
  );
  assert.equal((await mapCatalogue('?room=x')).status, 404);
  assert.equal((await mapCatalogue('?room=SMS35&place=herdu')).status, 400);
  assert.equal((await (await mapCatalogue('')).json()).rooms.length, 21);
  console.log('Kompas matched an exact Unicode code and rejected unknown or ambiguous lookups');

  const { createFlight, pack, encode, step, report } =
    await import('../lib/labs/solstice/flight.ts');
  const verifyFlight = sandbox('solstice');
  const run = createFlight(0),
    cmd = pack(0, 0, true, false);
  let inputs = '';
  while (run.result === 'flying' && inputs.length < 10000) {
    inputs += encode(cmd);
    step(run, cmd);
  }
  const tape = { v: 1, sector: 0, inputs };
  assert.deepEqual(await verifyFlight(tape), { status: 200, ...report(run) });
  assert.equal((await verifyFlight({ ...tape, score: 400000 })).status, 400);
  assert.equal((await verifyFlight({ ...tape, inputs: inputs.slice(2) })).status, 400);
  console.log('Solstice re-simulated a full flight and refused a score or truncated tape');
}

const study = (query) => fetch(new URL('/api/semester?' + query, endpoint));
const draft = await (await study('plan=APIN-BcD19&track=games')).json();
assert.equal(draft.before, 170);
assert.equal(draft.selected, 180);
assert.ok(draft.courses.some((c) => c.code === 'KAI/bd49/21'));
assert.equal((await study('plan=APIN-BcD19&track=missing')).status, 400);
const deadlines = await study('plan=APIN-MgD19&calendar=final&lang=en&format=ics');
assert.match(deadlines.headers.get('content-type'), /^text\/calendar/);
assert.match(await deadlines.text(), /DTSTART;VALUE=DATE:20270520/);
const atlas = (query) => fetch(new URL('/api/atlas?' + query, endpoint));
assert.equal((await (await atlas('id=SK0')).json()).areas[0].count, 5409407);
assert.equal((await (await atlas('q=terchova')).json()).results[0].id, 'SK031B518042');
assert.equal((await atlas('id=SK0&to=2013')).status, 400);
const ardovo = 'id=SK0428525537&from=2016&to=2021';
assert.equal((await (await atlas(ardovo)).json()).areas[0].change, -1.875);
const cells = await (await atlas(ardovo + '&format=csv')).text();
assert.ok(cells.includes('"Ardovo";2016;2021;160;157;-3;-1,88;'));
assert.equal(
  (await atlas('id=SK0,SK_CAP&format=csv')).headers.get('Content-Type').split(';')[0],
  'text/csv',
);
console.log('Atlas regional search, national total and CSV passed');
const yard = sandbox('harbor');
assert.deepEqual(await yard({ shift: 1, route: '32' }), {
  status: 200,
  shift: 1,
  lifts: 1,
  par: 1,
  optimal: true,
});
assert.equal((await yard({ shift: 1, route: '122132' })).optimal, false);
assert.equal((await yard({ shift: 1, route: '11' })).status, 400);
assert.equal((await yard({ shift: 1, route: '32', lifts: 0 })).status, 400);
console.log('Harbor Shift short, inefficient and invalid lifts checked');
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

const household = sandbox('trnky');
const enrolled = await household({ revision: 0, action: ['register', 1, 0, 1, 3, 1] });
assert.equal(enrolled.status, 200);
const invite = enrolled.state.visits[1].code;
const phone = async (id, body, join = false) => {
  const res = await fetch(new URL('/api/trnky', endpoint), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-trnky-player': id,
      ...(join ? { 'x-trnky-invite': invite } : {}),
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, ...(await res.json()) };
};
const scanners = Array.from({ length: 6 }, () => crypto.randomUUID().replaceAll('-', ''));
const wave = await Promise.all(
  scanners.map((k) => phone(k, { revision: 1, action: ['enter', 1] }, true)),
);
assert.equal(wave.filter((x) => x.status === 200).length, 1);
const device = scanners[wave.findIndex((x) => x.status === 200)];
const ticket = await phone(device, {});
assert.equal(ticket.state.id, 1);
assert.ok(!ticket.state.people && !ticket.state.visits);
assert.equal((await phone(device, { revision: 2, action: ['limit', 0, 4] })).status, 403);
assert.equal((await household({ revision: 2, action: ['leave', 1] })).status, 200);
assert.equal((await phone(device, {})).status, 403);
assert.equal((await trnky({ revision: 1, action: ['order', 3, 0] })).status, 200);
const kitchen = await Promise.all(
  [
    ['serve', 3, 1],
    ['refund', 3, 1],
  ].map((action) => trnky({ revision: 2, action })),
);
assert.deepEqual(kitchen.map((x) => x.status).sort(), [200, 409]);
const receipt = (await trnky()).state;
assert.equal(receipt.people[3].wallet, receipt.orders[0].served === null ? 30 : 18);
console.log('Trnky paired a single device, revoked it and settled one food order atomically');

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
