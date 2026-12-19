import { runner, runTick, flyTick, lander, sites, finish } from './arcade.ts';
import { move, solved, levels, decode } from './crates.ts';
import { opponent, drop, empty, winning, depths } from './flux.ts';

const count = new Map([
  ['ember', 1],
  ['luna', sites.length],
  ['crates', levels.length],
  ['flux', depths.length],
]);
export function validStage(game: string, stage: number) {
  return Number.isInteger(stage) && stage >= 0 && stage < (count.get(game) ?? 0);
}
/** Only the inputs are trusted as a proposed solution. Never take a claimed score. */
export function replay(game: string, stage: number, inputs: string): number | null {
  if (!validStage(game, stage) || typeof inputs !== 'string' || !inputs.length) return null;
  switch (game) {
    case 'ember': {
      if (inputs.length > finish || /[^01]/.test(inputs)) return null;
      const s = runner();
      for (const c of inputs) {
        if (s.done) return null;
        runTick(s, c === '1');
      }
      return s.done ? s.score : null;
    }
    case 'luna': {
      if (inputs.length > 3600 || /[^0-7]/.test(inputs)) return null;
      const s = lander(stage);
      for (const c of inputs) {
        if (s.done) return null;
        flyTick(s, Number(c));
      }
      return s.win ? s.score : null;
    }
    case 'crates': {
      if (inputs.length > 999 || /[^0-3]/.test(inputs)) return null;
      let s = decode(levels[stage])!;
      for (const c of inputs) {
        if (solved(s)) return null;
        const next = move(s, Number(c));
        if (!next) return null;
        s = next;
      }
      return solved(s) ? 1000 - inputs.length : null;
    }
    case 'flux': {
      if (inputs.length > 21 || /[^0-6]/.test(inputs)) return null;
      let grid = empty();
      for (let i = 0; i < inputs.length; i++) {
        const human = drop(grid, Number(inputs[i]), 1);
        if (!human) return null;
        if (winning(human)) return i === inputs.length - 1 ? 100 - i - 1 : null;
        const ai = drop(human, opponent(human, depths[stage]), 2);
        if (!ai || winning(ai)) return null;
        grid = ai;
      }
      return null;
    }
    default:
      return null;
  }
}
