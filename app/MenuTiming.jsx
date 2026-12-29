import { useEffect, useId, useState } from 'react';
import { ArrowDownToLine, ArrowRight } from 'lucide-react';
import { download } from './ui.jsx';
import { menuBanks, menuMeasures, readMenu, durationAt, menuCsv } from '../lib/menu-timings.ts';
import { verifiedText } from '../lib/survey-load.js';
import './menu-timings.css';

const reportUrl = 'https://github.com/Ivan-Beneda/medznik/blob/v1.0.1/Docs/Pipeline.md';
const format = (n, t, d = 2) => (n + 1e-10).toFixed(d).replace('.', t(',', '.'));
const count = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009');
const labels = {
  exit: ['Po zatvorení zápisníka', 'After journal shutdown', 70000],
  2: ['Prvý celý krok', 'First full interval', 12000],
  126: ['Začiatok výpravy', 'Start expedition', 300],
  128: ['Vstup do terénu', 'Enter the valley', 3000],
  140: ['Prvý návrat do menu', 'First return to title', 200],
  141: ['Pokračovanie v hre', 'Continue the game', 60],
  153: ['Druhý návrat do menu', 'Second return to title', 200],
  155: ['Po voľbe Ukončiť', 'After choosing Quit', 150],
};
const timings = (ms, t, sec) => (sec ? format(ms / 1000, t, 3) + ' s' : format(ms, t) + ' ms');
function measureName(m, t) {
  const [a, b] = labels[m];
  return t(a, b);
}
function when(measure, t) {
  switch (measure) {
    case 'exit':
      return t(
        'Čas od ukončenia zápisníka a meracej stopy po zachytenie konca procesu. Zahŕňa aj čakanie meracieho programu.',
        'From the end of journal and trace shutdown until the observer detected process exit. This includes observer latency.',
      );
    case '2':
      return t(
        'Od prvého po druhé odčítanie v hre. Spustenie programu pred prvým odčítaním sem nepatrí.',
        'The gap between the first two game ticks. Startup before the first tick is excluded.',
      );
    case '126':
      return t(
        'Po voľbe Nová výprava sa otvoril pracovný príkaz. Čas meria jeden krok hry.',
        'The field order opened after New expedition. This measures a single game tick.',
      );
    case '128':
      return t(
        'Druhý krok po prijatí pracovného príkazu. Postava už stála v teréne.',
        'The second interval after accepting the field order. The player was already in the valley.',
      );
    case '141':
      return t(
        'Zo štartovacej ponuky späť do rozohranej výpravy. Vybraná pozícia sa načítala.',
        'The saved expedition resumed from the title screen. The field was visible again.',
      );
    case '155':
      return t(
        'Hra potvrdila záverečné zápisy a začala stmievať obraz. Tento krok sa skončil ešte pred zastavením procesu.',
        'The game confirmed the last writes and began fading to black. This interval ended before the process stopped.',
      );
    default:
      return t(
        'Hráč sa z pauzy vrátil na úvodnú obrazovku. Pri tomto prechode hra čaká na potvrdenie zápisu.',
        'The player returned to the title screen from pause. The game waits for a verified write at this transition.',
      );
  }
}
function Profile({ run, measure, t }) {
  const seconds = measure === 'exit',
    inner = run.costs[measure];
  const fields = seconds
    ? [
        [t('Pokyn enginu na ukončenie', 'Request engine exit'), run.request],
        [t('Zápisník a stopa uzavreté', 'Journal and trace closed'), run.close],
        [t('Zistený koniec procesu', 'Observed process exit'), run.end],
      ]
    : inner
      ? [
          [t('Volania ukladania spolu', 'All save calls'), inner.submit],
          [
            t(
              'Z toho zápis z vyrovnávacej pamäte a zatvorenie',
              'Of that, flush through file close',
            ),
            inner.flush,
          ],
          [t('Mimo volaní ukladania', 'Outside save calls'), inner.outside],
        ]
      : null;
  const details = seconds
    ? t('Od štartu programu', 'From launcher start')
    : inner
      ? t('Podrobné meranie', 'Additional timers')
      : null;
  return (
    <div className="pipeProfile" aria-live="polite" aria-atomic="true">
      <div className="pipeIdentity">
        <strong>{run.id}</strong>
        <span>
          {run.early
            ? t('A · príprava vopred', 'A · prepare in advance')
            : t('B · podľa potreby', 'B · on demand')}
        </span>
      </div>
      <div className="pipeTime">
        <span>{measureName(measure, t)}</span>
        <strong>{timings(durationAt(run, measure), t, seconds)}</strong>
      </div>
      {details && (
        <>
          <h5>{details}</h5>
          <dl>
            {fields.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{timings(value, t, seconds)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {inner ? (
        <p>
          {inner.commits === 2
            ? t(
                'Dva zápisy tej istej pozície pri odchode. Líšilo sa poradové číslo a kontrolný súčet.',
                'Two writes of the same state on exit. Only the revision and checksum differed.',
              )
            : t(
                'Jeden potvrdený zápis pri návrate do menu.',
                'One verified write on returning to the title.',
              )}
        </p>
      ) : (
        !seconds && (
          <p>
            {['140', '153', '155'].includes(measure)
              ? t(
                  'V prvej sérii sa nemerali časti zápisu. Doplňujúce merania nájdeš v druhej sérii.',
                  'The first series had no timers inside the save calls. See the second series for those measurements.',
                )
              : t(
                  'Tento interval zahŕňa prácu hry aj prípadné čakanie na limit 30 fps.',
                  'This interval includes game work and any wait for the 30 fps cap.',
                )}
          </p>
        )
      )}
      <h5>{t('Aktívne požiadavky na prípravu grafiky', 'Active graphics preparation requests')}</h5>
      <div className="pipeCounts">
        <span>
          {t('Na začiatku', 'First count')}
          <b>{count(run.firstRequests)}</b>
        </span>
        <ArrowRight aria-hidden="true" />
        <span>
          {t('Na konci', 'Final count')}
          <b>{count(run.lastRequests)}</b>
        </span>
      </div>
      <p>
        {t(
          'Ide o počty na začiatku a konci celej skúšky menu.',
          'The counts span the whole menu run.',
        )}
      </p>
      <a href={'/timings/menu/menu-' + run.id + '.csv'} download>
        {t('Všetky kroky', 'All intervals')} · {run.id} CSV
      </a>
    </div>
  );
}

function RunChart({ data, marker, move, t }) {
  const group = useId(),
    { run, measure, zoom } = marker;
  const ceiling = zoom ? 2000 : labels[measure][2];
  const seconds = measure === 'exit';
  const axis = (v) => format(v / (seconds ? 1000 : 1), t, 0) + (seconds ? ' s' : ' ms');
  return (
    <div className="pipeChart">
      <div className="pipeRuler" aria-hidden="true">
        <div>
          {[0, 0.5, 1].map((f) => (
            <span key={f}>{axis(ceiling * f)}</span>
          ))}
        </div>
      </div>
      <div
        role="radiogroup"
        aria-label={t('Vybrať beh', 'Select run')}
        aria-describedby={group + '-help'}
      >
        {data.map((r, i) => {
          const ms = durationAt(r, measure),
            capped = ms > ceiling;
          const duration = timings(ms, t, measure === 'exit');
          return (
            <div className="pipeLine" key={r.id}>
              {i % 4 === 0 && (
                <div className="pipeBand">
                  {i === 0
                    ? t('1. séria', 'Series 1')
                    : t('2. séria · doplnené meranie', 'Series 2 · extra timers')}
                </div>
              )}
              <label
                className="pipeRow"
                data-first={r.early ? 'yes' : 'no'}
                data-pair={i % 4 === 2 ? 'reverse' : undefined}
              >
                <input
                  type="radio"
                  name={group}
                  value={r.id}
                  checked={run === r.id}
                  onChange={() => move({ ...marker, run: r.id })}
                  aria-label={r.id + ' · ' + measureName(measure, t) + ' · ' + duration}
                />
                <strong>{r.id}</strong>
                <span className="pipeTrack" aria-hidden="true">
                  <i
                    style={{ width: Math.min(100, (ms * 100) / ceiling) + '%' }}
                    data-capped={capped ? 'yes' : 'no'}
                  />
                </span>
                <span>{duration}</span>
              </label>
            </div>
          );
        })}
      </div>
      <p id={group + '-help'}>
        {zoom
          ? t(
              'Šípka na konci pruhu označuje čas dlhší ako 2 s. Vpravo zostáva plná hodnota.',
              'An arrow marks a bar longer than 2 s. The numbers still show the full times.',
            )
          : t(
              'Vyber riadok dotykom alebo šípkami. V každej sérii sa po prvej dvojici poradie obrátilo.',
              'Tap a row or use the arrow keys. The order was reversed after the first pair in each series.',
            )}
      </p>
    </div>
  );
}

function Desk({ data, t, marker, move }) {
  const { run, measure, zoom } = marker;
  const current = data.find((r) => r.id === run);
  const examples = [
    ['B1', '140', t('Prvý návrat', 'First return')],
    ['B2', '140', t('Ďalší pokus', 'Repeat')],
    ['A3', '155', t('Dva zápisy', 'Two saves')],
    ['A1', 'exit', t('Koniec procesu', 'Process exit')],
  ];
  const snap = (id, m) => {
    move({ run: id, measure: m, zoom: false });
    document.querySelector('.pipeStudy input[value="' + id + '"]')?.focus();
  };
  return (
    <>
      <div className="pipeTools">
        <label>
          {t('Porovnať okamih', 'Compare an event')}
          <select
            value={measure}
            className="pipeMeasure"
            onChange={(e) => move({ run, measure: e.currentTarget.value, zoom: false })}
          >
            {menuMeasures.map((m) => (
              <option key={m} value={m}>
                {measureName(m, t)}
              </option>
            ))}
          </select>
        </label>
        {measure === 'exit' && (
          <button
            type="button"
            className="pipeZoom"
            aria-pressed={zoom}
            onClick={() => move({ ...marker, zoom: !zoom })}
          >
            {t('Priblížiť do 2 s', 'Zoom to 2 s')}
          </button>
        )}
        <button
          type="button"
          className="expCsv pipeExport"
          onClick={() => download(menuCsv(data), 'medznik-menu.csv', 'text/csv')}
        >
          <ArrowDownToLine aria-hidden="true" />
          {t('8 behov · CSV', '8 runs · CSV')}
        </button>
      </div>
      <div className="pipeDesk">
        <div>
          <div className="pipeLegend">
            <strong>
              <i aria-hidden="true" />A · {t('Príprava vopred', 'Prepare in advance')}
            </strong>
            <strong>
              <i aria-hidden="true" />B · {t('Podľa potreby', 'On demand')}
            </strong>
          </div>
          <p className="pipeDesc">
            {measure !== 'exit' && (
              <b>
                {Number(measure) - 1} → {measure} ·{' '}
              </b>
            )}
            {when(measure, t)}
          </p>
          <RunChart {...{ data, marker, move, t }} />
        </div>
        <Profile run={current} measure={measure} t={t} />
      </div>
      <div className="pipeClues">
        <div>
          <h5>{t('Tri zdržania v B1', 'Three delays in B1')}</h5>
          <p>
            {t(
              'Po dvoch návratoch do menu a potvrdení odchodu trvali kroky 160, 141 a 104 ms. Pri opakovaní každý trval približne 33 ms. Príčinu nepoznáme.',
              'Intervals after two returns to the title and after confirming Quit took 160, 141 and 104 ms. Each lasted about 33 ms on the repeat. The cause remains unknown.',
            )}
          </p>
        </div>
        <div className="pipeJumps">
          {examples.map(([id, m, label]) => (
            <button type="button" key={id} onClick={() => snap(id, m)}>
              <b>{id}</b> {label}
            </button>
          ))}
        </div>
      </div>
      <details className="pipeNotes">
        <summary>
          {t(
            'Čo mení nastavenie grafiky a ako prebehli skúšky',
            'Graphics setting and test conditions',
          )}
        </summary>
        <p>
          {t(
            'Unreal Engine používa pri kreslení pripravené kombinácie grafických nastavení. V A ich pre globálne shadery pripravoval vopred. V B ich vytváral podľa potreby. Rozdiel sa môže prejaviť už pri prvom zobrazení efektu.',
            'Unreal Engine uses combinations of render settings to draw a scene. A prepared these pipeline states for global shaders in advance. B requested them as needed. This choice can affect the first appearance of an effect.',
          )}
        </p>
        <p>
          {t(
            'Každá séria mala vlastný merací program s herným kódom 1.0.1. V rámci série sa menilo iba nastavenie ',
            'Each series used its own instrumented copy of game code 1.0.1. Within a series the only functional change was ',
          )}
          <code>r.PSOPrecache.GlobalShaders</code> (A = 1, B = 0).{' '}
          {t(
            'V oboch sériách sme najskôr skúšali A. Stav vyrovnávacej pamäte ovládača sme nemenili ani nemerali. Výsledok závisí aj od poradia behov.',
            'A ran first in both series. Driver caches were neither cleared nor measured. Run order matters.',
          )}
        </p>
        <p>
          {t(
            'Druhá séria merala aj čas vnútri volaní ukladania. V dvanástich sledovaných krokoch strávila hra ukladaním 7,42 až 17,17 ms na krok. Čas od pokynu na vyprázdnenie vyrovnávacej pamäte po zatvorenie súboru je už zahrnutý v tejto hodnote.',
            'The second series also measured time inside the save calls. Across twelve handovers these occupied 7.42 to 17.17 ms per tick, including the time from the flush request through file close.',
          )}
        </p>
        <p>
          {t(
            'Behy prebehli na jednom počítači, mimo obrazovky, s vypnutým zvukom a čistou pozíciou. Každý odstup je čas medzi dvoma krokmi hry vrátane čakania na limit. Čas po zatvorení zápisníka má samostatné hodiny. Meranie končí zistením konca procesu. Dobu zatvárania okna sme nemerali.',
            'One computer, an offscreen render, muted sound and a fresh profile for each run. Each tick interval includes any wait for the frame cap. Shutdown uses a separate clock that stops when process exit is observed. Window closure was not measured.',
          )}
        </p>
        <p>
          {t(
            'Ide o samostatné skúšky. Označenia A1 až A4 a B1 až B4 platia len pre túto časť. V stiahnutej tabuľke je pre každý beh sedem krokov a pri každom rovnaký čas ukončenia.',
            'These runs are separate from the other studies. Labels A1–A4 and B1–B4 apply only here. The CSV gives seven intervals per run, each with the same shutdown time for that run.',
          )}
        </p>
        <a href={reportUrl}>
          {t('Postup merania a pôvodné údaje na GitHube', 'Protocol and original data on GitHub')}
        </a>
      </details>
    </>
  );
}

export default function MenuTiming({ t, active, marker, move }) {
  const [report, setReport] = useState(null),
    [failed, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    if (!active || report) return;
    const controller = new AbortController();
    fail(false);
    Promise.all(
      menuBanks.map(async (bank) => [bank.file, await verifiedText(bank, controller.signal)]),
    )
      .then((pairs) => {
        if (!controller.signal.aborted) setReport(readMenu(Object.fromEntries(pairs)));
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [active, report, attempt]);
  if (!active) return null;
  return (
    <section className="expedition pipeStudy" aria-labelledby="pipeTitle">
      <div className="expHead">
        <div>
          <small>MEDZNÍK · Windows · DX12 · 1024 × 576 · 30 fps</small>
          <h4 id="pipeTitle">{t('Kedy sa hra skončila?', 'When did the game exit?')}</h4>
        </div>
        {report && (
          <p>
            {t(
              'Po zatvorení zápisníka trvalo ukončenie prvého behu v oboch sériách ',
              'After journal shutdown, the first run in each series took ',
            )}
            <strong>{t('vyše 66 sekúnd', 'over 66 seconds')}</strong>
            {t(
              '. Po obrátení poradia skončili oba varianty približne za sekundu.',
              ' to exit. With the order reversed, both settings finished in about a second.',
            )}
          </p>
        )}
      </div>
      {report ? (
        <Desk data={report} {...{ t, marker, move }} />
      ) : failed ? (
        <div className="expPending" role="alert">
          {t('Nepodarilo sa overiť všetkých osem behov.', 'Could not verify all eight runs.')}
          <button
            type="button"
            onClick={() => {
              fail(false);
              retry((i) => i + 1);
            }}
          >
            {t('Skúsiť znova', 'Try again')}
          </button>
        </div>
      ) : (
        <p className="expPending" role="status">
          {t('Overujem osem behov…', 'Verifying eight runs…')}
        </p>
      )}
    </section>
  );
}
