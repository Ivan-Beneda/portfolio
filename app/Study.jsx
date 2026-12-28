'use client';
import { useState, useRef, useEffect } from 'react';
import {
  Maximize2,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Play,
  RotateCcw,
  Check,
  Compass,
  Cpu,
  Power,
  QrCode,
} from 'lucide-react';
import { screenshotUrl, screenshots } from '../lib/screens.js';
import { Share } from './ui.jsx';
import StarAtlas from './StarAtlas.jsx';
import { Lab } from './Lab.jsx';
import { Qr } from './Picks.jsx';
import {
  attach,
  taskNames,
  expedition,
  events,
  periods,
  items,
  loanSnapshot,
  loanLink,
} from '../lib/examples.js';

function Viewer({ p, viewer, t, index = 0, display, children }) {
  // The assembly exercise below uses only the two original Unity captures.
  const shots = p.id === 'clockwork' ? screenshots[p.id].slice(0, 2) : screenshots[p.id];
  const [file, sk, en] = shots[index],
    description = t(sk, en);
  function switchTo(n) {
    display?.((index + n + shots.length) % shots.length);
  }
  const name = t('Zväčšiť snímku', 'Enlarge screenshot');
  const controls = display && shots.length > 1 && (
    <div className="shotNav">
      <button
        aria-label={t('Predchádzajúca snímka', 'Previous screenshot')}
        onClick={() => switchTo(-1)}
      >
        <ChevronLeft />
      </button>
      <span>
        {index + 1} / {shots.length}
      </span>
      <button aria-label={t('Nasledujúca snímka', 'Next screenshot')} onClick={() => switchTo(1)}>
        <ChevronRight />
      </button>
    </div>
  );
  return (
    <figure className={'studyScreen ' + p.id}>
      <div className="studyFrame">
        <button
          className="openStudy"
          aria-label={name}
          aria-haspopup="dialog"
          onClick={(e) =>
            viewer.current.open(
              index,
              e.currentTarget,
              display &&
                ((next) => {
                  if (next >= 0 && next < shots.length) display(next);
                }),
            )
          }
        >
          <img src={screenshotUrl(p.id, file)} alt={description} />
          <span>
            <Maximize2 />
          </span>
        </button>
        {children}
      </div>
      <figcaption>
        {controls}
        <span>{description}</span>
      </figcaption>
    </figure>
  );
}

function Journal({ viewer, p, t }) {
  const [island, select] = useState(0),
    [grade, year] = useState(7),
    [log, write] = useState({}),
    [answer, respond] = useState('');
  const key = grade + '/' + island;
  const mask = log[key] || 0;
  const captions = [
    t('Navštíviť ostrov', 'Visit island'),
    t('Otvoriť učebnicu', 'Open textbook'),
    t('Zaznamenať úspešný test', 'Record passed test'),
    t('Prevziať odmenu', 'Collect reward'),
  ];
  const notes = [
    t(
      'Prvá návšteva je v denníku. Skús ju zaznamenať znova.',
      'First visit recorded. Try recording it twice.',
    ),
    t('Učebnica je otvorená.', 'Textbook opened.'),
    t('Test je splnený.', 'Test passed.'),
    t(
      'Odmena je zapísaná. Ďalšie kliknutie ju nepridá.',
      'Reward recorded. A second click will not pay out again.',
    ),
  ];
  const regions = [t('Matematika', 'Mathematics'), t('Dejepis', 'History'), t('Príroda', 'Nature')];
  const finished = Object.values(log).filter((flag) => flag === 15).length;
  function apply(index) {
    const changed = expedition(log, grade, island, events[index]);
    if (changed !== log) {
      write(changed);
      respond(notes[index]);
      return;
    }
    if (mask & (1 << index))
      respond(
        t(
          'Tento záznam už existuje. Stav sa nezmenil.',
          'Already recorded. Progress has not changed.',
        ),
      );
    else
      respond(
        index === 1
          ? t('Najprv navštív ostrov.', 'Visit the island first.')
          : t(
              'Na odmenu potrebuješ všetky tri záznamy.',
              'Record all three steps to unlock the reward.',
            ),
      );
  }
  return (
    <section className="fieldStudy" aria-labelledby="bookName">
      <div>
        <Viewer viewer={viewer} p={p} t={t} />
        <div className="journalLog">
          <div>
            <h3>{t('Mapa pokroku', 'Progress map')}</h3>
            <span>
              {t('Ročník', 'Grade')} {grade}
            </span>
          </div>
          <div className="scoreTabs">
            {regions.map((name, i) => {
              const bits = log[grade + '/' + i] || 0;
              const n = [1, 2, 4].filter((flag) => bits & flag).length;
              return (
                <button
                  key={i}
                  aria-pressed={i === island}
                  onClick={() => {
                    select(i);
                    respond('');
                  }}
                >
                  <span>{name}</span>
                  <b>
                    {n}/3{' '}
                    {bits === 15 && <Check aria-label={t('Odmena prevzatá', 'Reward collected')} />}
                  </b>
                  <span className="flagLine" aria-hidden="true">
                    {[1, 2, 4].map((f) => (
                      <i key={f} data-filled={!!(bits & f)} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <div className="studyNotes">
        <div className="studyKicker">
          <Compass />
          {t('Interaktívna ukážka pravidiel', 'Interactive rule example')}
        </div>
        <h2 id="bookName">{t('Terénny denník', 'Field journal')}</h2>
        <p>
          {t(
            'Skús dvakrát navštíviť ten istý ostrov. Každý ročník má samostatný záznam. Táto ukážka nemení postup v hre.',
            'Visit the same island twice. Each school year has its own record. This example does not change your save in the game.',
          )}
        </p>
        <div className="fieldControls">
          <label>
            {t('Ročník', 'Grade')}
            <select
              value={grade}
              onChange={(e) => {
                year(+e.target.value);
                respond('');
              }}
            >
              {[7, 8, 9].map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t('Ostrov', 'Island')}
            <select
              value={island}
              onChange={(e) => {
                select(+e.target.value);
                respond('');
              }}
            >
              {regions.map((v, i) => (
                <option key={i} value={i}>
                  {v}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="journalSteps">
          {captions.map((text, i) => (
            <button key={i} onClick={() => apply(i)} data-done={!!(mask & (1 << i))}>
              <span>
                {mask & (1 << i) ? (
                  <>
                    <Check />
                    <span className="sr">{t('Hotovo', 'Done')}</span>
                  </>
                ) : (
                  i + 1
                )}
              </span>
              {text}
              <ArrowRight />
            </button>
          ))}
        </div>
        <div className="bookFoot">
          <strong>
            {35 * finished} XP · {100 * finished} {t('mincí', 'coins')}
          </strong>
          <button
            onClick={() => {
              write({});
              respond(t('Prázdny denník.', 'Journal cleared.'));
            }}
          >
            <RotateCcw />
            {t('Odznova', 'Reset')}
          </button>
        </div>
        <p className="feedback" role="status">
          {answer ||
            t(
              'Odmenu možno prevziať raz za každý ostrov a ročník.',
              'You can claim one reward per island and school year.',
            )}
        </p>
      </div>
    </section>
  );
}

function Switchboard({ game, t, en }) {
  return (
    <section className="switchboardStudy" aria-labelledby="switch-title">
      <header>
        <div>
          <h2 id="switch-title">{game.title}</h2>
          <p>
            {t('Samostatná webová hra s podporou AI', 'Independent AI-assisted browser game')} ·
            Three.js · Blender
          </p>
        </div>
        <a className="secondary" href={game.source} target="_blank" rel="noreferrer">
          <Cpu aria-hidden="true" />
          {t('Kód webovej hry', 'Web game source')}
        </a>
      </header>
      <Lab p={game} t={t} en={en} />
      <p className="switchboardCaption">
        {t(
          'Osem fiktívnych zákaziek. Priebeh a nastavenia ostávajú v tomto prehliadači. Všetky merania prebiehajú na vymyslenej doske SB–07.',
          'Eight fictional repair orders. Progress and settings stay in this browser. All readings refer to the fictional SB–07 board.',
        )}
      </p>
    </section>
  );
}

function Workshop({ viewer, p, t }) {
  const [kind, pick] = useState('m2'),
    [done, advance] = useState([]),
    [error, tell] = useState(''),
    [shot, show] = useState(1);
  const choices = {
    mount: t('Upevniť disk', 'Mount drive'),
    data: t('Pripojiť dáta', 'Connect data'),
    power: t('Pripojiť napájanie', 'Connect power'),
    insert: t('Zasunúť disk', 'Insert drive'),
    lower: t('Sklopiť disk', 'Lower drive'),
    fix: t('Zaistiť disk', 'Secure drive'),
    boot: t('Zapnúť počítač', 'Start computer'),
  };
  const guides = {
    mount: t(
      'Vlož disk do pozície v skrinke a upevni ho.',
      'Fit the drive into its bay in the case.',
    ),
    data: t(
      'Dátový kábel vedie z disku do konektora na doske.',
      'The data cable runs to the motherboard.',
    ),
    power: t(
      'Napájanie disku vedie zo zdroja v skrinke.',
      'The power cable runs from the power supply.',
    ),
    insert: t(
      'Zarovnaj výrez s konektorom M.2 a zasuň disk.',
      'Align the notch with the M.2 slot and slide in the drive.',
    ),
    lower: t('Sklop voľný koniec k dištančnému stĺpiku.', 'Lower the free end onto the standoff.'),
    fix: t(
      'Pred zaistením musí disk ležať na dištančnom stĺpiku.',
      'The drive must lie on its standoff before fastening.',
    ),
    boot: t(
      'Disk je osadený. Môžeš zapnúť počítač.',
      'The drive is installed. Power on the computer.',
    ),
  };
  const all = taskNames(kind);
  const next = all.find((k) => !done.includes(k));
  const complete = !next;
  function reset(v) {
    pick(v);
    show(v === 'm2' ? 1 : 0);
    advance([]);
    tell('');
  }
  function act(op) {
    const result = attach(kind, done, op);
    if (result === done) {
      tell(
        t('Tento krok ešte nie je dostupný. ', 'This step is not available yet. ') +
          choices[next] +
          '.',
      );
      return;
    }
    advance(result);
    tell('');
    if (op === 'boot') show(0);
  }
  return (
    <section className="workStudy" aria-labelledby="diskName">
      <Viewer viewer={viewer} p={p} t={t} display={show} index={shot} />
      <div className="studyNotes">
        <div className="studyKicker">
          <Cpu />
          {t('CLOCKWORK · Montáž v 4 krokoch', 'CLOCKWORK · Assembly in 4 steps')}
        </div>
        <h2 id="diskName">{t('Prvý štart', 'First boot')}</h2>
        <p>
          {t(
            'Vyskúšaj si zjednodušenú verziu montáže. Pri disku SATA môžeš káble pripojiť v ľubovoľnom poradí.',
            'Try a simplified assembly sequence. With a SATA drive, either cable can go first.',
          )}
        </p>
        <div className="driveToggle">
          {['m2', 'sata'].map((v) => (
            <button
              key={v}
              aria-pressed={kind === v}
              onClick={() => {
                if (kind !== v) reset(v);
              }}
            >
              {v === 'm2' ? 'M.2 NVMe' : 'SATA 2.5″'}
            </button>
          ))}
        </div>
        <div className="diskProgress">
          {all.map((k) => (
            <i key={k} data-lit={done.includes(k)} />
          ))}
        </div>
        <div className="driveTasks">
          {all.map((k) => (
            <button key={k} onClick={() => act(k)} disabled={done.includes(k)}>
              {done.includes(k) ? <Check /> : k === 'boot' ? <Power /> : null}
              {choices[k]}
            </button>
          ))}
        </div>
        <p className="feedback" role="status">
          {complete
            ? t('Počítač sa spustil. Disk je pripravený.', 'Boot complete. The drive is ready.')
            : error || guides[next]}
        </p>
        <div className="bookFoot">
          <strong>
            {done.length} / {all.length}
          </strong>
          <button onClick={() => reset(kind)}>
            <RotateCcw />
            {t('Odznova', 'Reset')}
          </button>
        </div>
      </div>
    </section>
  );
}

function Lending({ viewer, p, t, en, seed, order, onStep }) {
  const [state, set] = useState(() => loanSnapshot(seed)),
    [shot, show] = useState(0),
    [discard, warn] = useState(false);
  const { index, days, step } = state;
  const names = [
    t('Vedecká kalkulačka', 'Scientific calculator'),
    t('Učebnica fyziky', 'Physics textbook'),
    t('Nabíjačka USB-C', 'USB-C charger'),
  ];
  const milestones = [
    t('Predmet', 'Item'),
    t('Odovzdanie', 'Handover'),
    t('Výpožička', 'On loan'),
    t('Vrátené', 'Returned'),
  ];
  const current = loanLink(state, en);
  const url = 'https://ivan-beneda.vezen.chatgpt.site' + current;
  const change = (next) => {
    set(next);
    warn(false);
    const link = loanLink(next, en);
    onStep(new URL(link, location.origin).searchParams.get('demo') || '');
    history.replaceState(
      history.state,
      '',
      link + (order.length ? '&list=' + order.join(',') : ''),
    );
  };
  const rst = () => change(loanSnapshot(''));
  const stamp = t('8. marca', '8 March');
  const end = t(8 + days + '. marca 2027', 8 + days + ' March 2027');
  return (
    <section className="loanStudy" aria-labelledby="loanName">
      <Viewer viewer={viewer} t={t} p={p} display={show} index={shot} />
      <div className="studyNotes">
        <div className="studyKicker">
          <QrCode />
          {t('Modelová výpožička', 'Sample loan')}
        </div>
        <h2 id="loanName">{t('Požičať a vrátiť', 'Borrow and return')}</h2>
        <ol>
          {milestones.map((m, i) => (
            <li key={m} aria-current={i === step ? 'step' : undefined} data-past={i < step}>
              {m}
            </li>
          ))}
        </ol>
        <p>
          {t(
            'Vyskúšaj výpožičku na začiatku modelového semestra. Odkaz prenesie ukážku na druhý displej bez účtu.',
            'Try a loan at the start of a sample semester. The link opens a copy of the demo on another screen without an account.',
          )}
        </p>
        {!step ? (
          <div className="loanFields">
            <label>
              {t('Dostupné predmety', 'Available items')}
              <select value={index} onChange={(e) => set({ ...state, index: +e.target.value })}>
                {items.map((k, i) => (
                  <option key={k} value={i}>
                    {names[i]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t('Doba výpožičky', 'Loan period')}
              <select value={days} onChange={(e) => set({ ...state, days: +e.target.value })}>
                {periods.map((d) => (
                  <option key={d} value={d}>
                    {d} {en ? 'days' : d === 3 ? 'dni' : 'dní'}
                  </option>
                ))}
              </select>
            </label>
          </div>
        ) : (
          <div className="loanSlip">
            {step === 1 && (
              <Qr
                t={t}
                url={url}
                alt={t(
                  'Ukážkový QR kód na odovzdanie predmetu',
                  'Sample QR code for an item handover',
                )}
              />
            )}
            <div>
              <strong>{names[index]}</strong>
              <p>
                {stamp} – {end}
              </p>
              {step === 1 && <Share t={t} path={current} />}
            </div>
          </div>
        )}
        <p className="feedback" role="status">
          {
            [
              t('Rezervácia je len ukážková.', 'Reservations are simulated.'),
              t(
                'Naskenuj kód na druhom zariadení alebo potvrď prevzatie tu. Stav sa medzi zariadeniami nesynchronizuje.',
                'Scan on a second device or confirm here. Each device continues independently.',
              ),
              t('Vráť predmet najneskôr ', 'Return the item by ') + end + '.',
              t('Predmet je späť v katalógu.', 'The item is back in the catalogue.'),
            ][step]
          }
        </p>
        <div className="loanFooter">
          {!discard && (
            <button
              className="progressLoan"
              onClick={() => (step === 3 ? rst() : change({ ...state, step: step + 1 }))}
            >
              {
                [
                  t('Vytvoriť rezerváciu', 'Reserve item'),
                  t('Potvrdiť prevzatie', 'Confirm handover'),
                  t('Vrátiť predmet', 'Return item'),
                  t('Nová výpožička', 'New loan'),
                ][step]
              }
              <ArrowRight />
            </button>
          )}
          {discard ? (
            <>
              <button onClick={rst}>{t('Zahodiť zmeny', 'Discard changes')}</button>
              <button
                onClick={() => {
                  warn(false);
                  show(0);
                }}
              >
                {t('Pokračovať', 'Resume')}
              </button>
            </>
          ) : (
            step < 3 && (
              <button
                onClick={() => {
                  if (step === 0 && (index !== 0 || days !== 7)) {
                    warn(true);
                    show(1);
                  } else rst();
                }}
              >
                {step ? t('Odznova', 'Reset') : t('Zrušiť', 'Cancel')}
              </button>
            )
          )}
        </div>
      </div>
    </section>
  );
}

function Cottage({ viewer, p, t }) {
  const [live, set] = useState(false),
    stage = useRef(null);
  const [loading, start] = useState(true);
  const [slow, wait] = useState(false);
  useEffect(() => {
    if (!live || !loading) return;
    const timeout = setTimeout(() => wait(true), 9000);
    return () => clearTimeout(timeout);
  }, [live, loading]);
  function toggle() {
    set(!live);
    start(true);
    wait(false);
    if (live) requestAnimationFrame(() => stage.current.querySelector('.launchStudy')?.focus());
  }
  return (
    <section className="cottageStudy" ref={stage} aria-label={p.title}>
      {live ? (
        <div className="cottageLive">
          <iframe
            src={p.live}
            title={p.title}
            referrerPolicy="no-referrer"
            allow="fullscreen"
            allowFullScreen
            onLoad={() => {
              start(false);
              wait(false);
            }}
          />
          {loading && (
            <p role="status">
              {slow
                ? t(
                    'Scéna sa dlho načítava. Môžeš ju otvoriť samostatne.',
                    'The scene is taking a while to load. Open it separately if needed.',
                  )
                : t('Načítavam pôvodnú scénu…', 'Loading the original scene…')}
            </p>
          )}
        </div>
      ) : (
        <Viewer viewer={viewer} p={p} t={t}>
          <button className="launchStudy" onClick={toggle}>
            <Play />
            {t('Spustiť scénu', 'Start scene')}
          </button>
        </Viewer>
      )}
      {live && (
        <div className="cottageTools">
          <p>
            {t(
              'Pohni kurzorom alebo potiahni prstom po scéne.',
              'Move the pointer or swipe across the scene.',
            )}
          </p>
          <button className="secondary" onClick={toggle}>
            {t('Ukončiť scénu', 'Close scene')}
          </button>
        </div>
      )}
    </section>
  );
}

export default function Study({ viewer, p, t, en, seed, order, onStep }) {
  const Component = { numerion: Journal, loans: Lending, clockwork: Workshop, cabin: Cottage }[
    p.id
  ];
  return Component ? (
    <>
      {p.id === 'numerion' && <StarAtlas t={t} en={en} />}
      {p.id === 'clockwork' && <Switchboard game={p.companion} t={t} en={en} />}
      <Component viewer={viewer} p={p} t={t} en={en} seed={seed} order={order} onStep={onStep} />
    </>
  ) : null;
}
