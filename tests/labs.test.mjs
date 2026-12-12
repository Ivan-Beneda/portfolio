import test from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../lib/labs/request.ts';
import { handle as echo } from '../lib/labs/echo/api.ts';
import { handle as sky } from '../lib/labs/sky/api.ts';
import { handle as montio } from '../lib/labs/montio/api.ts';
import { spawn, advance, coach, rings } from '../lib/labs/sky/flight.ts';
const post = (data, handle, headers = {}) =>
  validate(
    new Request('https://example.invalid/api/sample', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(data),
    }),
    handle,
  );
test('Replay handlers refuse invalid bodies before starting a simulation', async () => {
  const denied = () => assert.fail('Ran a simulation on invalid data');
  for (const [body, headers, code] of [
    [{}, { 'content-type': 'text/plain' }, 415],
    [{}, { 'sec-fetch-site': 'cross-site' }, 403],
    ['A'.repeat(33100), {}, 413],
    [[], {}, 400],
    [null, {}, 400],
  ]) {
    assert.equal((await post(body, denied, headers)).status, code);
  }
});
test('Server replays an Echo Crossing room and rejects appended input', async () => {
  const tapes = [
    '2222222222222222222222222222222222',
    '0000000000000000000000000000000000222222222222222222222222222222222222222222222222222222262222222222222222222222222200000002222222222222222222222222226222222222222222222222222222222222000000000022222222222222222222222',
  ];
  const r = await post({ stage: 0, tapes }, echo);
  assert.deepEqual(await r.json(), { ticks: tapes.join('').length, echoes: 1 });
  tapes[1] += '0';
  assert.equal((await post({ stage: 0, tapes }, echo)).status, 400);
});
test('Server computes a flight score and rejects a client score', async () => {
  const state = spawn(),
    course = 1,
    track = rings(course);
  let keys = '';
  while (!state.end) {
    const input = coach(state, course, track);
    keys += input.toString(16);
    advance(state, input, course, track);
  }
  const r = await post({ course, keys }, sky);
  assert.deepEqual(await r.json(), { score: state.score, hit: track.length, ticks: state.tick });
  assert.equal((await post({ course, keys, score: 999 }, sky)).status, 400);
});
test('Claims are priced at the server and duplicate serials rejected', async () => {
  const op = { type: 'file', serial: 1309, kind: 'sale', model: 1 };
  const r = await post({ ops: [op] }, montio);
  assert.equal((await r.json()).totals.waiting, 16500);
  assert.equal((await post({ ops: [op, op] }, montio)).status, 400);
});
