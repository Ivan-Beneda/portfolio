// These are instrumented menu traversals of Medzník. The same run names
// also appear in other experiments, whose ticks and clocks are unrelated.
export const menuBanks = [
  {
    file: 'start',
    url: '/timings/menu/start.csv',
    sha: '23c9857b234d27ce67bab0854dbab2e291c8741e058c41e8bb4147ae63b8840c',
  },
  {
    file: 'exit',
    url: '/timings/menu/exit.csv',
    sha: 'e36d2f27dfb604d3bcff455b778a433293127711723b14ceaf2fabb5126c251b',
  },
  {
    file: 'extra-start',
    url: '/timings/menu/extra-start.csv',
    sha: '8949abee2537a9afa8e01239c2576c9f97b6f93908243f1608ae8ce3659c7305',
  },
  {
    file: 'extra-exit',
    url: '/timings/menu/extra-exit.csv',
    sha: '676beb14aa1c16251e0e4c104e06731ed887692ea014d73a632bf89efe516392',
  },
  {
    file: 'waits',
    url: '/timings/menu/waits.csv',
    sha: '3d39fe56d640ebe1b68c7e87724e74a99e74c861e7df5f3caf6e87d438396149',
  },
  {
    file: 'menu-A1',
    url: '/timings/menu/menu-A1.csv',
    sha: '8de42738b082522ed5fc391b9b678486853505dea12a9b7b94855a4db5bd38ba',
  },
  {
    file: 'menu-B1',
    url: '/timings/menu/menu-B1.csv',
    sha: '4537086c776962a8bea2122e9ab08167295e20ba1e0302ad35b9a1021f2c7aac',
  },
  {
    file: 'menu-B2',
    url: '/timings/menu/menu-B2.csv',
    sha: '5b31a3cdd1f1aadf87749a5c9ba4e69a8c1922678f556aedaa644459f2c64a21',
  },
  {
    file: 'menu-A2',
    url: '/timings/menu/menu-A2.csv',
    sha: 'b7451b02856d95cfb6794f55bfdf94e90e852646c52c208f86c05d3168511099',
  },
  {
    file: 'menu-A3',
    url: '/timings/menu/menu-A3.csv',
    sha: 'efdadd656483c01854c1207b889a8fffb9418b1da89eeb1e2fcf9fdc6a67e3dd',
  },
  {
    file: 'menu-B3',
    url: '/timings/menu/menu-B3.csv',
    sha: 'd563d723a75e7eab5adb1ff8990adf5f5b8679064d043a38add29350347b2d26',
  },
  {
    file: 'menu-B4',
    url: '/timings/menu/menu-B4.csv',
    sha: 'abd7fae2326f11e2a0e13341d836c731d48fb4877e727550da9692f1477d7168',
  },
  {
    file: 'menu-A4',
    url: '/timings/menu/menu-A4.csv',
    sha: '5b8f984af8846756fc32b93fa7c2f1fa010b26bbbee130418409c92bde0b3611',
  },
];
export const menuOrder = ['A1', 'B1', 'B2', 'A2', 'A3', 'B3', 'B4', 'A4'] as const;
export type MenuId = (typeof menuOrder)[number];

// The two clocks never share a scale. For a numbered tick t, the probe
// records the elapsed interval t-1 → t. A key pressed at t is still ahead.
export const menuMeasures = ['exit', '2', '126', '128', '140', '141', '153', '155'] as const;
export type Measure = (typeof menuMeasures)[number];
export type Marker = { run: MenuId; measure: Measure; zoom: boolean };
export const menuHome: Marker = { run: 'A1', measure: 'exit', zoom: false };

export function readMarker(text: string | null): Marker {
  if (!text || text.length > 19) return menuHome;
  const parts = text.split('.');
  const run = menuOrder.find((r) => r === parts[0]),
    measure = menuMeasures.find((m) => m === parts[1]);
  if (!run || !measure || parts.length > 3) return menuHome;
  const zoom = parts.length === 3;
  if (zoom && (parts[2] !== 'zoom' || measure !== 'exit')) return menuHome;
  return { run, measure, zoom };
}
export function markerId(marker: Marker) {
  const full =
    marker.run + '.' + marker.measure + (marker.zoom && marker.measure === 'exit' ? '.zoom' : '');
  return full === 'A1.exit' ? '' : full;
}

const menuHeader =
  'frame,ms,page_id,input_count,takes_completed,movie_frame,active_requests,compile_jobs,runtime_pso,slow_graphics,slow_compute';
const startHeader = 'sequence,run,global_shaders,threshold_ms,' + menuHeader;
const exitHeader =
  'run,menu_start_ms,restored_ms,quit_ms,request_ms,close_begin_ms,close_end_ms,process_end_ms,after_request_ms,after_close_ms';
const innerHeader = 'run,frame,ms,submit_ms,main_commits,main_commit_ms,flush_close_ms,other_ms';

function valid(ok: unknown): asserts ok {
  if (!ok) throw new Error('Inconsistent Medzník menu measurements');
}
function table(raw: string, header: string, length: number) {
  valid(typeof raw === 'string' && raw.length > 0 && raw.length <= 96000);
  const rows = raw.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n');
  valid(rows.shift() === header && rows.length === length);
  const columns = header.split(',').length;
  return rows.map((line) => {
    const row = line.split(',');
    valid(row.length === columns);
    return row;
  });
}
function numeric(raw: string) {
  valid(/^(0|[1-9]\d{0,6})(?:\.\d{1,5})?$/.test(raw));
  return Number(raw);
}
function whole(raw: string) {
  const n = numeric(raw);
  valid(Number.isInteger(n));
  return n;
}
export type Costs = {
  submit: number;
  commits: number;
  write: number;
  flush: number;
  outside: number;
};
export type MenuRun = {
  id: MenuId;
  series: 1 | 2;
  early: boolean;
  firstRequests: number;
  lastRequests: number;
  start: number;
  restored: number;
  quit: number;
  request: number;
  begin: number;
  close: number;
  end: number;
  after: number;
  tail: number;
  intervals: number[];
  costs: Record<number, Costs>;
};

function trace(raw: string, id: MenuId) {
  // The trace stops at process exit. It was two ticks shorter in B1.
  const values = table(raw, menuHeader, id === 'B1' ? 161 : 163);
  // Recorded inputs are press/release pairs. A change at tick 125 is
  // reflected in the next observation, before reading the event at 126.
  const inputs = [125, 126, 137, 138, 139, 140, 150, 151, 152, 153, 154];
  let lastRequests = 0;
  const intervals = values.map(
    ([tick, dt, page, presses, takes, movie, requests, ...counters], j) => {
      const n = j + 2;
      valid(whole(tick) === n && takes === '0' && movie === '0');
      const expected =
        n < 126
          ? 0
          : n === 126
            ? 1
            : n <= 137
              ? 2
              : n <= 139
                ? 4
                : n === 140
                  ? 0
                  : n <= 150
                    ? 2
                    : n <= 152
                      ? 4
                      : 0;
      valid(whole(page) === expected);
      valid(whole(presses) === 2 * inputs.filter((tick) => tick < n).length);
      lastRequests = whole(requests);
      counters.forEach(whole);
      const ms = numeric(dt);
      valid(ms > 0 && ms <= 30000);
      return ms;
    },
  );
  return { intervals, lastRequests };
}
export function readMenu(bank: Record<string, string>) {
  const inner = table(bank.waits, innerHeader, 12);
  return menuOrder.map((id, i): MenuRun => {
    const second = i >= 4,
      part = second ? 'extra-' : '';
    const first = table(bank[part + 'start'], startHeader, second ? 4 : 8)[i % 4];
    const exit = table(bank[part + 'exit'], exitHeader, 4)[i % 4];
    valid(first[0] === 'menu' && first[1] === id && exit[0] === id);
    const early = id[0] === 'A';
    valid(
      first[2] === (early ? '1' : '0') && first[3] === '20' && first[4] === '1' && first[6] === '0',
    );
    valid(numeric(first[5]) > 0 && first.slice(7, 10).every((v) => v === '0'));
    first.slice(7).forEach(whole);
    const firstRequests = whole(first[10]);
    const [start, restored, quit, request, begin, close, end, after, tail] = exit
      .slice(1)
      .map(whole);
    valid(
      start < restored &&
        restored < quit &&
        quit < request &&
        request <= begin &&
        begin <= close &&
        close < end,
    );
    valid(after === end - request && tail === end - close);
    const { intervals, lastRequests } = trace(bank['menu-' + id], id);
    const costs: Record<number, Costs> = {};
    if (second) {
      [140, 153, 155].forEach((tick, k) => {
        const [run, ...v] = inner[(i - 4) * 3 + k];
        const [frame, ms, submit, commits, write, flush, outside] = v.map(numeric);
        valid(run === id && frame === tick && intervals[tick - 2] === ms);
        valid(
          commits === (tick === 155 ? 2 : 1) &&
            ms > submit &&
            submit >= write &&
            write >= flush &&
            flush > 0,
        );
        valid(Math.abs(ms - submit - outside) < 0.00001);
        costs[tick] = { submit, commits, write, flush, outside };
      });
    }
    return {
      id,
      series: second ? 2 : 1,
      early,
      firstRequests,
      lastRequests,
      start,
      restored,
      quit,
      request,
      begin,
      close,
      end,
      after,
      tail,
      intervals,
      costs,
    };
  });
}
export function durationAt(run: MenuRun, measure: Measure) {
  return measure === 'exit' ? run.tail : run.intervals[Number(measure) - 2];
}
export function menuCsv(runs: MenuRun[]) {
  const rows = [
    'series,run,global_shaders,active_first,active_last,after_close_ms,after_request_ms,tick,interval_ms,submit_ms,main_commits,main_commit_ms,flush_through_close_ms,outside_submit_ms',
  ];
  for (const r of runs)
    for (const m of menuMeasures) {
      if (m === 'exit') continue;
      const c = r.costs[Number(m)];
      rows.push(
        [
          r.series,
          r.id,
          Number(r.early),
          r.firstRequests,
          r.lastRequests,
          r.tail,
          r.after,
          m,
          durationAt(r, m).toFixed(5),
          c?.submit.toFixed(5) ?? '',
          c?.commits ?? '',
          c?.write.toFixed(5) ?? '',
          c?.flush.toFixed(5) ?? '',
          c?.outside.toFixed(5) ?? '',
        ].join(','),
      );
    }
  return rows.join('\r\n') + '\r\n';
}
