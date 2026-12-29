import test from 'node:test';
import assert from 'node:assert/strict';
import { starts } from '../lib/first-steps.js';
import { collection } from '../lib/projects.js';

test('Three opening moves in both languages for every game, including both companions', () => {
  const games = collection((a) => a).filter((p) => p.type === 1);
  assert.deepEqual(Object.keys(starts).sort(), games.map((p) => p.id).sort());
  for (const { id, download, embed } of games) {
    const editions = starts[id];
    assert.equal(editions.length, 2, id);
    assert.notEqual(editions[0].goal, editions[1].goal, id);
    for (const lang of editions) {
      assert.ok(lang.goal.trim().length && lang.goal.length < 85);
      assert.equal(lang.steps.length, 3, id);
      if (download && !embed) assert.match(lang.setup, /Windows x64/);
      for (const s of [...lang.steps, lang.setup || 'n/a']) {
        assert.ok(s.trim().length > 0);
        assert.doesNotMatch(
          s.replace(/\*\*[^*]+\*\*|\x60[^\x60]+\x60/g, ''),
          /[<>\x60*]|https?:\/\//,
        );
      }
    }
  }
});
test('Named routes keep their real controls and help names', () => {
  assert.match(starts.tideglass[0].steps.join(' '), /9\/9/);
  assert.match(starts.vetrisko[1].steps.join(' '), /Mila/);
  assert.match(starts.medznik[1].setup, /F2/);
  assert.match(starts.priehrada[0].steps.join(' '), /kotvu/);
  assert.match(starts['amber-circuit'][0].steps.join(' '), /BOX/);
});
