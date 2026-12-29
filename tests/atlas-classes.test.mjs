// The Worker and the standalone page must classify the same counts before rounding.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { makeEndpoint } from '../lib/labs/atlas/api.js';
import * as web from '../public/play/atlas-obci/model.js';
import * as server from '../lib/labs/atlas/model.js';

const data = JSON.parse(readFileSync(new URL('../lib/labs/atlas/atlas.json', import.meta.url)));
const index = web.names(data);
const endpoint = makeEndpoint(data);
const get = (query) => endpoint(new Request('https://example.test/api/atlas?' + query));

test('The page and API share exact changes and decimal CSV cells for Ardovo', async () => {
  const request = 'id=SK0428525537&from=2016&to=2021';
  const json = await get(request).json();
  assert.equal(json.areas[0].change, -1.875);
  const csv = await get(request + '&format=csv').text();
  assert.ok(csv.includes('"Ardovo";2016;2021;160;157;-3;-1,88;'));
  const a = index.byId.get('SK0428525537');
  assert.equal(csv, web.toCSV(index, [{ a, v: web.facts(a, 2016, 2021) }], 2016, 2021).slice(1));
  assert.equal(web.decimalCell(-0.0001), '0');
  assert.equal(web.decimalCell(null), '');
  assert.equal(web.decimalCell(-0.0000005, 6), '-0,000001');
  assert.equal(get(request + '&from=2020').status, 400);
});

test('The exact ratio assigns the class when a change rounds to ten percent', () => {
  for (const model of [web, server]) {
    const id = 'SK0108508136';
    const rate = model.facts(index.byId.get(id), 2015, 2018).change;
    assert.ok(rate < 10 && rate > 9.995);
    assert.equal(model.decimalCell(rate), '10');
    assert.equal(model.mapBucket('change', rate), 5);
    assert.equal(model.mapBucket('change', 10), 6);
    for (const bin of [5, 6]) {
      const opts = model.readOptions(
        index,
        '?view=list&metric=change&from=2015&to=2018&bin=' + bin,
      );
      const rows = model.listRows(index, opts);
      assert.equal(
        rows.some(({ a }) => a.id === id),
        bin === 5,
      );
    }
    const peers = model.readOptions(index, '?view=peers&metric=change&bin=6');
    assert.equal(peers.view, 'peers');
    assert.equal(peers.bin, null);
  }
});

test('Cells for all exact half-centesimal population rates agree with integer arithmetic', () => {
  let ties = 0;
  let negative = 0;
  for (const row of index.all) {
    for (let i = 0; i < row.values.length; i++) {
      const start = row.values[i][0];
      if (!start) continue;
      for (let j = i + 1; j < row.values.length; j++) {
        const end = row.values[j][0];
        if (end === null) continue;
        const scaled = Math.abs(end - start) * 10000;
        if ((scaled % start) * 2 !== start) continue;
        const rounded = (Math.floor(scaled / start) + 1) * (end < start ? -1 : 1);
        for (const model of [web, server]) {
          const value = model.facts(row, index.years[i], index.years[j]).change;
          const cell = Number(model.decimalCell(value).replace(',', '.'));
          assert.equal(cell, rounded / 100, [row.id, index.years[i], index.years[j]].join('/'));
        }
        ties++;
        if (end < start) negative++;
      }
    }
  }
  assert.ok(ties > negative && negative > 0);
});
