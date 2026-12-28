// Deterministic fictional bench. All switches, temperatures, timing and scores
// belong to this model. No wall clock, network or device access here.
export const PARTS = ['eps', 'ram', 'gpu', 'm2', 'sata', 'cooler', 'air'];
export const SETTINGS = {
  eps: [true, false],
  ram: ['pair', 'single', 'open'],
  gpu: [true, false],
  m2: ['A', 'B'],
  sata: [2, 1, 0],
  power: [true, false],
  fan: ['cpu', 'aux'],
  air: ['out', 'in'],
  boot: ['m2', 'sata'],
  profile: ['normal', 'quiet', 'boost'],
};
export const FIELDS = {
  eps: ['eps'],
  ram: ['ram'],
  gpu: ['gpu'],
  m2: ['m2'],
  sata: ['sata', 'power'],
  cooler: ['fan'],
  air: ['air'],
};
const STOCK = Object.fromEntries(Object.entries(SETTINGS).map(([field, [value]]) => [field, value]));
const makeJob = (drive, system, cap, offset, patch, maxFan = 2600) => ({
  drive,
  system,
  cap,
  offset,
  maxFan,
  initial: { ...STOCK, boot: system, ...patch },
});
export const JOBS = [
  makeJob('nvme', 'm2', 80, 0, { ram: 'open' }),
  makeJob('nvme', 'sata', 80, 2, { eps: false, gpu: false }),
  makeJob('sata', 'm2', 80, 0, { m2: 'B', sata: 1 }),
  makeJob('nvme', 'sata', 80, 3, { power: false, sata: 0, boot: 'm2' }),
  makeJob('nvme', 'm2', 78, 1, { fan: 'aux', air: 'in' }, 1500),
  makeJob('nvme', 'm2', 67, 5, { ram: 'single', boot: 'sata', air: 'in', profile: 'quiet' }),
  makeJob('sata', 'sata', 75, 4, { gpu: false, fan: 'aux', sata: 1, boot: 'm2', profile: 'quiet' }),
  makeJob('sata', 'm2', 68, 7, {
    eps: false,
    ram: 'open',
    gpu: false,
    m2: 'B',
    power: false,
    sata: 1,
    fan: 'aux',
    air: 'in',
    boot: 'sata',
    profile: 'quiet',
  }),
];
export const SAMPLES = 12;
export const POST_TICKS = 5;
const PROFILE = { quiet: [43, 1250], normal: [34, 1770], boost: [27, 2470] };
const KNOWN = new Set([
  'eps',
  'ram',
  'gpu',
  'm2',
  'fan',
  'power',
  'sata',
  'share',
  'boot',
  'single',
  'air',
  'heat',
  'noise',
]);
const num = (n) => (Number.isSafeInteger(n) && n >= 0 && n <= 100000 ? n : 0);
export const inRange = (n) => Number.isInteger(n) && n > 0 && n <= JOBS.length;
export function begin(id = 1, snapshot) {
  if (!inRange(id)) id = 1;
  const hw = { ...JOBS[id - 1].initial };
  if (snapshot?.hw)
    for (const key of Object.keys(SETTINGS)) {
      const value = snapshot.hw[key];
      if (SETTINGS[key].includes(value)) hw[key] = value;
    }
  const helped = Array.isArray(snapshot?.helped)
    ? [...new Set(snapshot.helped.filter((x) => KNOWN.has(x)))]
    : [];
  return {
    id,
    hw,
    phase: 'off',
    post: 0,
    issue: '',
    samples: [],
    helped,
    changes: num(snapshot?.changes),
    cycles: num(snapshot?.cycles),
    runs: num(snapshot?.runs),
  };
}
export function saveForLater({ hw, helped, changes, cycles, runs }) {
  return { hw: { ...hw }, helped: [...helped], changes, cycles, runs };
}
export const job = (s) => JOBS[s.id - 1];
export const powered = (s) => !['off', 'closed'].includes(s.phase);
export const busy = (s) => s.phase === 'post' || s.phase === 'load';
export const bios = (s) => ['ready', 'failed'].includes(s.phase) || (s.phase === 'halt' && s.post >= 3);
export const bench = (s) => s.phase === 'off';
export const canLoad = (s) => s.phase === 'ready' || s.phase === 'failed';
export function detect(s) {
  const q = s.hw,
    order = job(s);
  const m2 = order.drive === 'nvme' || q.m2 === 'A';
  const shares = order.drive === 'sata' && q.m2 === 'A';
  const sata = q.power && q.sata !== 0 && !(shares && q.sata === 1);
  const ram = q.ram === 'pair' ? 32 : q.ram === 'single' ? 16 : 0;
  const [rise, rpm] = PROFILE[q.profile];
  const degrees = 32 + rise + order.offset + (q.air === 'in' ? 22 : 0);
  const total = Number(m2) + Number(sata);
  return { m2, sata, ram, shares, total, degrees, rpm };
}
// Optional continuity probe reads connections even when power is isolated.
export function probe(s, key) {
  const d = detect(s),
    q = s.hw;
  switch (key) {
    case 'eps':
      return [q.eps, q.eps ? 'EPS · 8/8' : 'EPS · 0/8'];
    case 'ram':
      return [!!d.ram, 'DRAM · ' + d.ram + ' GB'];
    case 'gpu':
      return [q.gpu, q.gpu ? 'PCIe · 8/8' : 'PCIe · 0/8'];
    case 'm2':
      return [d.m2, (job(s).drive === 'sata' ? 'SATA' : 'NVMe') + ' → M.2 ' + q.m2];
    case 'sata':
      return [
        d.sata,
        !q.power
          ? 'DC ×'
          : !q.sata
            ? 'DATA ×'
            : (d.shares && q.sata === 1 ? 'M.2 A + ' : 'DATA → ') + 'SATA ' + q.sata,
      ];
    case 'cooler':
      return [q.fan === 'cpu', q.fan === 'cpu' ? 'CPU_FAN · TACH' : 'AUX · TACH ×'];
    case 'air':
      return [q.air === 'out', q.air === 'out' ? 'AIR → OUT' : 'AIR ← IN'];
    default:
      return [false, ''];
  }
}
function diskError(q, state, drive) {
  if (state[drive]) return '';
  if (drive === 'm2') return 'm2';
  if (!q.power) return 'power';
  if (!q.sata) return 'sata';
  return 'share';
}
function postError(s, step) {
  const q = s.hw;
  switch (step) {
    case 0:
      return q.eps ? '' : 'eps';
    case 1:
      return q.ram === 'open' ? 'ram' : '';
    case 2:
      return q.gpu ? '' : 'gpu';
    case 3:
      return q.fan === 'cpu' ? '' : 'fan';
    case 4:
      return diskError(q, detect(s), job(s).system) || (q.boot !== job(s).system ? 'boot' : '');
  }
  return '';
}
function testError(s) {
  const order = job(s),
    read = detect(s);
  if (read.ram < 32) return 'single';
  const archive = diskError(s.hw, read, order.system === 'sata' ? 'm2' : 'sata');
  if (archive) return archive;
  if (read.degrees > order.cap) return s.hw.air === 'in' ? 'air' : 'heat';
  if (read.rpm > order.maxFan) return 'noise';
  return '';
}
export function nextIssue(s) {
  for (let i = 0; i < POST_TICKS; i++) {
    const k = postError(s, i);
    if (k) return k;
  }
  return testError(s);
}
export function leds(s) {
  if (!powered(s)) return [];
  if (s.phase === 'halt' && s.issue === 'fan') return ['pass', 'pass', 'pass'];
  const step = Math.min(3, s.post);
  return Array.from({ length: 4 }, (_, i) =>
    i < step || s.post === POST_TICKS
      ? 'pass'
      : i === step
        ? s.phase === 'halt'
          ? 'fail'
          : 'test'
        : '',
  );
}
function startPost(s) {
  return { ...s, phase: 'post', post: 0, issue: '', cycles: s.cycles + 1, samples: [] };
}
function advance(s) {
  if (s.phase === 'post') {
    const issue = postError(s, s.post);
    if (issue) return { ...s, phase: 'halt', issue };
    const post = s.post + 1;
    return { ...s, post, phase: post === POST_TICKS ? 'ready' : 'post' };
  }
  if (s.phase !== 'load') return s;
  const i = s.samples.length + 1,
    road = detect(s),
    start = 32 + job(s).offset;
  const degrees = Math.round(start + (road.degrees - start) * (1 - (1 - i / SAMPLES) ** 1.65));
  const rpm = Math.round(700 + (road.rpm - 700) * Math.min(1, i / 7));
  const samples = [...s.samples, { degrees, rpm }];
  const cutoff = degrees >= 90;
  if (i < SAMPLES && !cutoff) return { ...s, samples };
  const issue = cutoff ? 'air' : testError(s);
  return { ...s, phase: issue ? 'failed' : 'passed', issue, samples };
}
function configure(s, patch, firmware) {
  if (firmware ? !bios(s) : !bench(s)) return s;
  if (!patch || Array.isArray(patch) || typeof patch !== 'object') return s;
  const changes = Object.keys(patch);
  if (
    changes.some(
      (k) =>
        !Object.hasOwn(SETTINGS, k) ||
        !SETTINGS[k].includes(patch[k]) ||
        ['profile', 'boot'].includes(k) !== firmware,
    )
  )
    return s;
  const count = changes.filter((k) => s.hw[k] !== patch[k]).length;
  if (!count) return s;
  if (firmware && patch.boot && patch.boot !== s.hw.boot && !detect(s)[patch.boot]) return s;
  const applied = {
    ...s,
    hw: { ...s.hw, ...patch },
    issue: '',
    post: 0,
    samples: [],
    changes: s.changes + count,
  };
  return firmware ? startPost(applied) : applied;
}
export function step(s, action) {
  if (s.phase === 'closed') return s;
  switch (action?.type) {
    case 'power':
      if (s.phase === 'passed') return s;
      return powered(s) ? { ...s, phase: 'off', post: 0 } : startPost(s);
    case 'tick':
      return advance(s);
    case 'fit':
      return configure(s, action.patch, false);
    case 'firmware':
      return configure(s, action.patch, true);
    case 'load':
      return canLoad(s) ? { ...s, phase: 'load', samples: [], runs: s.runs + 1, issue: '' } : s;
    case 'close':
      return s.phase === 'passed' ? { ...s, phase: 'closed' } : s;
    case 'hint': {
      if (busy(s)) return s;
      const issue = nextIssue(s);
      return !issue || s.helped.includes(issue) ? s : { ...s, helped: [...s.helped, issue] };
    }
    default:
      return s;
  }
}
// Count the shortest valid changes, including alternative valid routes.
// Used only for grading, never to auto-complete a job.
export function par(s) {
  const order = job(s),
    q = order.initial;
  const baseline = Object.keys(q).filter(
    (k) => !['sata', 'm2', 'profile', 'boot'].includes(k) && q[k] !== STOCK[k],
  ).length;
  const physical =
    Number(order.drive === 'sata' && q.m2 !== 'A') +
    Number(!q.sata || (order.drive === 'sata' && q.sata === 1));
  const [rise, rpm] = PROFILE[q.profile];
  const firmware =
    Number(q.boot !== order.system) + Number(32 + order.offset + rise > order.cap || rpm > order.maxFan);
  return baseline + physical + firmware;
}
export function score(s) {
  if (!['passed', 'closed'].includes(s.phase)) return 0;
  return Math.max(10, 100 - 4 * s.helped.length - 3 * Math.max(0, s.changes - par(s)));
}
