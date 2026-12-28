// Read-only game projections shared by the full desk and the scoped phone.
// A craft is a rehearsal. Only an accepted server answer advances city time.
import { dayStatement, dishes, END, FEE, free, inCity, places, remaining } from './data.js';

export function journey(s, id) {
  const who = s.me ? (s.id === id ? s.me : null) : s.people[id];
  if (!who) return null;
  const statement = dayStatement(s, id);
  const own = s.stubs.filter((v) => v.person === id);
  const jobs = [...new Set(own.map((v) => v.place))];
  const meal = s.orders?.find((o) => o.person === id && o.served !== null && o.cancelled === null);
  const choice = who.vote ?? s.funded;
  const seals = [jobs.length > 0, statement.gross > 0, Boolean(meal || who.ticket), choice != null];
  const complete = seals.every(Boolean);
  const count = seals.filter(Boolean).length;
  const canWork = s.minute <= END - 30;
  const vacancies = places
    .slice(0, 5)
    .map((p, i) => canWork && (!p.course || who.course) && (s.me ? s.spaces[i] : free(s, i)) > 0);
  const firstFree = vacancies.findIndex(Boolean);
  const affordable =
    s.minute < END &&
    dishes.some((d, k) => who.wallet >= d.price && (s.me ? s.stock[k] : remaining(s, k)) > 0);
  const outside = !s.me && !inCity(s, id);
  let next;
  if (outside) next = s.visits[id].left !== null ? 'exit' : 'gate';
  else if (statement.due) next = 'bank';
  else if (who.work) next = 'work';
  else if (statement.meals.length) next = 'pickup';
  else if (complete) next = 'postcard';
  else if (!seals[1] || (!seals[2] && !affordable && who.wallet < FEE))
    next = firstFree >= 0 ? 'apply' : canWork ? 'full' : 'closed';
  else if (!seals[2]) next = affordable ? 'meal' : 'film';
  else next = 'vote';
  return { jobs, meal, choice, seals, complete, count, statement, firstFree, next };
}

export const cuts = [20, 30, 40, 60, 80, 90, 100];
export const crafts = [
  'water',
  'sow',
  'source',
  'print',
  'saw',
  'balance',
  'check',
  'photo',
  'flour',
  'baskets',
];

export function newCraft(w) {
  if (!w || w.start === null || w.done >= 2 || (w.done === 1 && w.notice === null)) return null;
  const kind = crafts[w.place * 2 + w.done];
  const start = {
    water: { aim: -1 },
    sow: { beds: [0, 0, 0, 0] },
    source: { source: -1, headline: -1 },
    print: { taken: 0 },
    saw: { marks: [] },
    balance: { tool: -1, tilt: -2 },
    check: { classified: 0 },
    photo: { tags: [] },
    flour: { grams: 0 },
    baskets: { rolls: [0, 0, 0] },
  }[kind];
  return { kind, place: w.place, number: w.done, ...start, retry: false };
}

const total = (a) => a.reduce((x, y) => x + y, 0);
const sorted = (values, choice) =>
  values.includes(choice)
    ? values.filter((v) => v !== choice)
    : [...values, choice].sort((a, b) => a - b);
const bounded = (n, max) => Math.min(max, Math.max(0, n));

export function craftSolved(c) {
  switch (c?.kind) {
    case 'water':
      return c.aim === 2;
    case 'sow':
      return c.beds.every((n) => n === 3);
    case 'source':
      return c.source === 1 && c.headline === 0;
    case 'print':
      return c.taken === 17;
    case 'saw':
      return c.marks.join() === '40,80';
    case 'balance':
      return c.tool === 0 && c.tilt === 0;
    case 'check':
      return c.classified === 3;
    case 'photo':
      return c.tags.join() === '0,2';
    case 'flour':
      return c.grams === 500;
    case 'baskets':
      return c.rolls.every((n) => n === 6);
    default:
      return false;
  }
}

// A completed model leads to the same catalogue choice as the text route.
// The backing rules still check the card, station, task, answer and revision.
export const craftAnswer = (c) => (craftSolved(c) ? places[c.place].tasks[c.number][5] : null);

export function useTool(prev, n) {
  if (!Number.isInteger(n) || n < 0 || craftSolved(prev) || !prev) return prev;
  const c = { ...prev, retry: false };
  switch (c.kind) {
    case 'water':
      if (n > 2) return prev;
      c.aim = n;
      c.retry = n !== 2;
      break;
    case 'sow':
      if (n > 3) return prev;
      c.beds = c.beds.map((x, i) => (i === n ? Math.min(3, x + 1) : x));
      break;
    case 'source':
      if (c.source === 1) {
        if (n < 3 || n > 4) return prev;
        c.headline = n - 3;
        c.retry = c.headline !== 0;
      } else {
        if (n > 2) return prev;
        c.source = n;
        c.retry = n !== 1;
      }
      break;
    case 'print': {
      if (n > 3) return prev;
      const amount = c.taken + [10, 5, 1, -1][n];
      c.taken = bounded(amount, 30);
      c.retry = amount > 17;
      break;
    }
    case 'saw':
      if (n >= cuts.length) return prev;
      c.marks = sorted(c.marks, cuts[n]);
      if (c.marks.length > 2) c.marks = [cuts[n]];
      c.retry = c.marks.length === 2 && !craftSolved(c);
      break;
    case 'balance':
      if (c.tool !== 0) {
        if (n > 2) return prev;
        c.tool = n;
        c.retry = n !== 0;
      } else {
        if (n !== 3 && n !== 4) return prev;
        c.tilt = bounded(c.tilt + 2 + (n === 3 ? 1 : -1), 4) - 2;
        c.retry = c.tilt === prev.tilt;
      }
      break;
    case 'check':
      if (n > 1) return prev;
      if (n === [1, 0, 0][c.classified]) c.classified++;
      else c.retry = true;
      break;
    case 'photo':
      if (n > 3) return prev;
      c.tags = sorted(c.tags, n);
      if (c.tags.length > 2) c.tags = [n];
      c.retry = c.tags.length === 2 && !craftSolved(c);
      break;
    case 'flour': {
      if (n > 2) return prev;
      const grams = c.grams + [250, 125, -125][n];
      c.grams = bounded(grams, 750);
      c.retry = grams > 500;
      break;
    }
    case 'baskets': {
      if (n > 5) return prev;
      const add = n < 3;
      if ((add && total(c.rolls) >= 18) || (!add && c.rolls[n - 3] < 1)) return prev;
      c.rolls = c.rolls.map((x, i) => (i === n % 3 ? x + (add ? 2 : -2) : x));
      c.retry = total(c.rolls) === 18 && !craftSolved(c);
      break;
    }
  }
  return c;
}
