'use client';
import { useState, useRef, useEffect } from 'react';
import {
  Pause,
  RotateCcw,
  Play,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  ChevronsDown,
  Rewind,
  Music2,
  UserRound,
  ScanLine,
  Maximize,
  Minimize,
} from 'lucide-react';
import { sites } from '../lib/arcade.ts';
import { sectionAt, approach } from '../lib/training.ts';
import { validFrames } from '../lib/pixels.ts';
import { layers, readSong } from '../lib/music.ts';
import { intensity, playLayers } from '../lib/loop-mix.ts';
import { attach } from './runs.js';
import { Sound, Record, activate, route, get, save } from './ui.jsx';

import { posts, surveys, grades, openRoute, readMedals } from '../lib/campaigns.ts';
import Trail from './Trail.jsx';
import Landing from './Landing.jsx';

const courses = [
  ['Kamenná brána', 'Stone gate'],
  ['Strážne ohne', 'Signal fires'],
  ['Zvonica', 'Bell tower'],
  ['Na hrebeni', 'Ridgeline'],
];
const missions = [
  ['Základňa Iris', 'Iris base'],
  ['Modrá kotlina', 'Blue basin'],
  ['Tichý kráter', 'Silent crater'],
  ['Východná veža', 'East tower'],
  ['Posledný ľadovec', 'Last glacier'],
];
function debrief(t, s) {
  const advice = {
    target: t('Obe nohy musia dosadnúť medzi svetlá.', 'Both feet must land between the lights.'),
    drift: t(
      'Modul opustil letovú zónu. Brzdi opačnou tryskou.',
      'You left the flight area. Counter the drift with the opposite jet.',
    ),
    timeout: t(
      'Po minúte končí spojenie so základňou.',
      'The base loses contact after one minute.',
    ),
    side: t(
      'Tesne pred pristátím vyrovnaj bočnú rýchlosť.',
      'Counter the sideways motion before landing.',
    ),
    fall: t(
      'Brzdi skôr. Rýchlosť klesania prekročila limit.',
      'Brake earlier. Your descent exceeded the speed limit.',
    ),
    safe: t(
      'Modul je na ploche. Posádka hlási bezpečný návrat.',
      'Both feet down. The crew reports a safe return.',
    ),
  };
  return advice[approach(s).reason];
}
function useLoop(active, song, frame, state) {
  const playhead = useRef(null),
    transport = useRef(null),
    last = useRef({ frame, state });
  last.current = { frame, state };
  useEffect(() => {
    if (!active || !song) {
      if (!last.current.frame) playhead.current = null;
      return;
    }
    const ac = activate();
    if (!ac) return;
    const paused = playhead.current;
    const seek =
      last.current.frame > 0 &&
      paused?.song === song &&
      Math.abs(paused.frame - last.current.frame) <= 4
        ? paused.position
        : last.current.frame / 60;
    const node = playLayers(ac, layers(song), seek, last.current.state, 0.42);
    transport.current = node;
    return () => {
      playhead.current = { song, frame: last.current.frame, position: node.position() };
      node.stop();
      if (transport.current === node) transport.current = null;
    };
  }, [active, song]);
  useEffect(() => {
    transport.current?.setScene(state);
  }, [state]);
}
function Review({ t, hud, play, watch, seek, restart, fly }) {
  const { frame, total, key } = hud;
  const held = fly
    ? [key & 2 ? '←' : '·', key & 1 ? '↑' : '·', key & 4 ? '→' : '·'].join(' ')
    : key & 2
      ? t('Sklz', 'Slide')
      : key
        ? t('Skok', 'Jump')
        : '—';
  return (
    <div className="tapeControl">
      <button className="secondary" onClick={watch}>
        {play ? <Pause /> : <Play />}
        {play ? t('Pauza', 'Pause') : t('Prehrať', 'Play')}
      </button>
      <span>{(frame / 60).toFixed(2)} s</span>
      <input
        aria-label={t('Snímka záznamu', 'Replay frame')}
        type="range"
        min={0}
        max={total}
        value={frame}
        onChange={(e) => seek(+e.target.value)}
      />
      <span>{held}</span>
      <button className="secondary" onClick={restart}>
        {t('Zavrieť záznam', 'Close replay')}
      </button>
    </div>
  );
}
export default function Arcade(props) {
  return <FieldGame key={props.game} {...props} />;
}

function FieldGame({ game, t, en }) {
  const fly = game === 'luna';
  const [stage, setStage] = useState(0),
    [part, setPart] = useState(0),
    [mode, status] = useState('ready');
  const [kind, choose] = useState('ranked'),
    [chapter, setChapter] = useState(0);
  const [marks, setMarks] = useState(() => readMedals(fly, []));
  const [prefs, setPrefs] = useState({ still: false, detail: true, hold: false, easeRun: false });
  const [canSave, check] = useState(true),
    [loading, display] = useState('loading');
  const training = kind === 'practice',
    campaign = kind === 'campaign';
  const [guide, point] = useState(true),
    [slow, ease] = useState(true);
  const [hud, show] = useState(null),
    [attempt, record] = useState(null),
    [sound, mute] = useState(false);
  const [sprite, setSprite] = useState(null),
    [song, setSong] = useState(null),
    [music, listen] = useState(false),
    [adaptive, dynamics] = useState(false),
    [useDrawing, toggleArt] = useState(false);
  const [big, setBig] = useState(false),
    [available, allow] = useState(false);
  const surface = useRef(null);
  useEffect(() => {
    const sync = () => setBig(document.fullscreenElement === surface.current);
    allow(Boolean(document.fullscreenEnabled && surface.current?.requestFullscreen));
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const board = useRef(null),
    controls = useRef({}),
    settings = useRef({});
  const run = mode === 'playing',
    review = mode === 'movie' || mode === 'review',
    done = mode === 'over',
    ready = mode === 'ready';
  const s = hud?.s,
    site = sites[stage];

  const title = campaign
    ? t(...(fly ? surveys[chapter].title : posts[chapter].name))
    : fly
      ? t(...missions[stage])
      : t(...courses[training ? part : sectionAt(s?.tick ?? 0)]);
  settings.current = { sound, guide, slow, model: useDrawing ? sprite : null, en, ...prefs };
  const saveKey = 'voyage.' + game;
  useEffect(() => {
    function readLocal() {
      const local = readMedals(fly, get(saveKey, []));
      setMarks((existing) => existing.map((value, i) => Math.max(value, local[i])));
    }
    readLocal();
    const p = get('settings.' + game, {});
    setPrefs({
      still: p?.still === true,
      detail: p?.detail !== false,
      hold: p?.hold === true,
      easeRun: p?.easeRun === true,
    });
    const last = get('post.' + game, 0);
    if (openRoute(fly, last, readMedals(fly, get(saveKey, [])))) setChapter(last);
    window.addEventListener('storage', readLocal);
    return () => window.removeEventListener('storage', readLocal);
  }, [fly, saveKey, game]);
  const open = (i) => openRoute(fly, i, marks);
  function chooseChapter(index) {
    if (!open(index) || run) return;
    if (index === chapter) controls.current.reset();
    setChapter(index);
    if (!save('post.' + game, index)) check(false);
  }
  function finishLocal(result) {
    const n = grades(result);
    const local = readMedals(fly, get(saveKey, []));
    local[result.chapter] = Math.max(n, local[result.chapter]);
    setMarks((m) => m.map((v, i) => Math.max(v, local[i])));
    if (!save(saveKey, local)) check(false);
  }
  function option(name, label) {
    return (
      <label>
        <input
          type="checkbox"
          checked={prefs[name]}
          onChange={() => {
            const p = { ...prefs, [name]: !prefs[name] };
            setPrefs(p);
            if (!save('settings.' + game, p)) check(false);
          }}
        />
        {label}
      </label>
    );
  }
  const scene = adaptive ? intensity(fly, s) : 3;
  useLoop(run && sound && music, song, hud?.frame || 0, scene);
  useEffect(() => {
    function read() {
      const value = get('pixels', null);
      setSprite(validFrames(value) && value.some((f) => /[1-9a-f]/.test(f)) ? value : null);
      setSong(readSong(get('song', null)));
    }
    read();
    window.addEventListener('storage', read);
    return () => window.removeEventListener('storage', read);
  }, []);
  useEffect(() => {
    controls.current = attach({
      canvas: board.current,
      fly,
      stage,
      part,
      training,
      campaign,
      chapter,
      loading: display,
      finishLocal,
      settings,
      show,
      record,
      status,
    });
    return () => controls.current.detach();
  }, [fly, stage, part, training, campaign, chapter]);
  useEffect(() => {
    controls.current.paint?.();
  }, [guide, useDrawing, sprite, prefs, en]);
  const button = (bit, label, icon) => (
    <button
      className="jet"
      aria-label={label}
      data-active={run && Boolean(hud?.key & bit)}
      onPointerDown={(e) => controls.current.press(e, bit)}
      onPointerUp={(e) => controls.current.release(e)}
      onLostPointerCapture={(e) => controls.current.release(e)}
      onPointerCancel={(e) => controls.current.release(e)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!e.repeat) controls.current.virtual(bit, true);
        }
      }}
      onKeyUp={() => controls.current.virtual(bit, false)}
      onBlur={() => controls.current.virtual(bit, false)}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
  const start = () => controls.current.start();
  const playText = ready
    ? t('Štart', 'Start')
    : done
      ? t('Znova', 'Retry')
      : t('Pokračovať', 'Resume');
  const next = campaign
    ? fly
      ? chapter + 1 < surveys.length
        ? [chapter + 1]
        : []
      : posts[chapter].next
    : [];
  const stars = campaign && s?.win && ('survey' in s || 'path' in s) ? grades(s) : 0;
  const modeButtons = (
    <div className="runChoice" role="group" aria-label={t('Režim', 'Mode')}>
      {[
        ['ranked', t('Súťaž', 'Ranked')],
        ['campaign', fly ? t('Prieskum', 'Survey') : t('Hliadka', 'Patrol')],
        ['practice', t('Tréning', 'Practice')],
      ].map(([k, label]) => (
        <button
          key={k}
          type="button"
          disabled={run}
          aria-pressed={kind === k}
          onClick={() => choose(k)}
        >
          {!fly && kind === k && (
            <span className="modePin" aria-hidden="true">
              ◆
            </span>
          )}
          {label}
        </button>
      ))}
    </div>
  );
  const canvas = (
    <canvas
      ref={board}
      width="960"
      height="480"
      aria-label={fly ? 'Luna Drift' : 'Ember Run'}
      tabIndex={0}
      aria-describedby={'help-' + game}
      onPointerDown={(e) => {
        if (!fly && run) controls.current.press(e, 1);
      }}
    />
  );
  const tools = (
    <div className="fieldTools">
      <Sound t={t} value={sound} onChange={mute} />
      {available && (
        <button
          className="square"
          aria-label={
            big ? t('Zmenšiť hru', 'Exit full screen') : t('Celá obrazovka', 'Full screen')
          }
          onClick={async () => {
            try {
              if (big) await document.exitFullscreen();
              else await surface.current.requestFullscreen();
            } catch {
              allow(false);
            }
          }}
        >
          {big ? <Minimize /> : <Maximize />}
        </button>
      )}
      <button
        className="square"
        aria-label={t('Reštart', 'Restart')}
        onClick={() => controls.current.reset()}
      >
        <RotateCcw />
      </button>
      {run && (
        <button
          className="square"
          aria-label={t('Pauza', 'Pause')}
          onClick={() => controls.current.pause()}
        >
          <Pause />
        </button>
      )}
    </div>
  );
  const score =
    !training && !campaign ? (
      <Record game={game} t={t} stage={stage} attempt={attempt?.stage === stage ? attempt : null} />
    ) : null;
  const trainingOptions = training ? (
    <div className="practiceTools">
      <button aria-pressed={slow} onClick={() => ease(!slow)}>
        {slow ? '0.6×' : '1.0×'}
      </button>
      <button aria-pressed={guide} onClick={() => point(!guide)}>
        <ScanLine />
        {t('Dráha', 'Path')}
      </button>
    </div>
  ) : null;
  const storageFailure = !canSave ? (
    <p role="status">
      {t(
        'Úložisko prehliadača nie je dostupné. Postup ostáva len v tomto okne.',
        'Browser storage is unavailable. Progress lasts until you leave this page.',
      )}
    </p>
  ) : null;
  const replay =
    review && hud ? (
      <Review
        t={t}
        hud={hud}
        fly={fly}
        play={mode === 'movie'}
        watch={() => controls.current.watch()}
        seek={(n) => controls.current.seek(n)}
        restart={() => controls.current.endReview()}
      />
    ) : null;
  const touch = (
    <div className="touch">
      {fly ? (
        <>
          {button(2, t('Vľavo', 'Left'), <ChevronLeft />)}
          {button(1, t('Ťah', 'Thrust'), <ChevronsUp />)}
          {button(4, t('Vpravo', 'Right'), <ChevronRight />)}
        </>
      ) : (
        <>
          {campaign && button(2, t('Sklz', 'Slide'), <ChevronsDown />)}
          {button(1, t('Skok', 'Jump'), <ChevronsUp />)}
        </>
      )}
      {training && (
        <button
          className="jet"
          disabled={!hud?.frame}
          onClick={() => controls.current.rewind()}
          aria-label={t('Vrátiť dve sekundy', 'Rewind two seconds')}
        >
          <Rewind />2 s
        </button>
      )}
    </div>
  );
  const actions =
    done && s?.win ? (
      <>
        {campaign ? (
          next.map((i) => (
            <button className="secondary" key={i} onClick={() => chooseChapter(i)}>
              {t(...(fly ? surveys[i].title : posts[i].name))}
            </button>
          ))
        ) : fly && stage < sites.length - 1 ? (
          <button className="secondary" onClick={() => setStage(stage + 1)}>
            {t('Ďalšia misia', 'Next mission')}
          </button>
        ) : training && !fly && part < 3 ? (
          <button className="secondary" onClick={() => setPart(part + 1)}>
            {t('Ďalší úsek', 'Next section')}
          </button>
        ) : null}
      </>
    ) : null;
  const limit = campaign && fly ? surveys[chapter].limit : site.limit;
  const attemptReview = (
    <button className="secondary" onClick={() => controls.current.watch()}>
      <Play />
      {t('Prehrať pokus', 'Watch replay')}
    </button>
  );
  const instructions = (
    <p className="instructions" id={'help-' + game}>
      {fly
        ? t(
            'Šípky do strán ovládajú bočné trysky. Hore alebo medzerník brzdí pád. Pristaň medzi svetlami s klesaním do ' +
              String(limit).replace('.', ',') +
              ' a posunom do 1,2.',
            'Steer sideways with the arrow keys. Press Up or Space to brake. Land between the lights with descent at or below ' +
              limit +
              ' and drift at or below 1.2.',
          )
        : t(
            'Medzerníkom alebo ťuknutím skoč. Vo vzduchu môžeš skočiť ešte raz. ',
            'Press Space or tap to jump. Jump once more in the air. ',
          ) +
          (campaign
            ? t('Podrž ↓ alebo S na sklz a rýchly pád.', 'Hold ↓ or S to slide and drop.')
            : training
              ? t('Dostaň sa po najbližšiu vlajku.', 'Reach the next flag.')
              : t(
                  'Zbieraj kryštály a vydrž 55 sekúnd.',
                  'Collect crystals and survive for 55 seconds.',
                ))}{' '}
      {t('P pozastaví hru, R ju reštartuje.', 'P pauses, R restarts.')}
      {training && (
        <span>
          {t(
            ' Tréning sa do rekordov nezapočítava. Z vráti hru o dve sekundy. ',
            ' Practice does not affect scores. Z rewinds two seconds. ',
          )}
          {guide &&
            (fly
              ? t('Bodky ukazujú let pri nezmenenom ťahu.', 'Dots predict your current burn.')
              : t('Bodky ukazujú dráhu po skoku.', 'Dots predict the next jump.'))}
        </span>
      )}
      {campaign && (
        <span>
          {t(
            ' Postup sa ukladá iba v tomto prehliadači.',
            ' Progress is saved in this browser only.',
          )}
        </span>
      )}
    </p>
  );
  const switches = (
    <div className="pilotSwitches">
      {campaign &&
        (fly
          ? option('hold', t('Automatické brzdenie', 'Auto brake'))
          : option('easeRun', t('Miernejšie tempo', 'Relaxed pace')))}
      {option('still', t('Menej pohybu', 'Reduced motion'))}
      {fly && option('detail', t('Jemné detaily', 'High detail'))}
      {loading === 'fallback' && fly && (
        <span role="status">{t('Záložná kresba povrchu', 'Fallback terrain')}</span>
      )}
    </div>
  );
  const workshop = (
    <div className="workshop">
      {!fly &&
        (sprite ? (
          <button aria-pressed={useDrawing} onClick={() => toggleArt(!useDrawing)}>
            <UserRound />
            {t('Vlastná postava', 'Custom character')}
            {useDrawing && <span aria-hidden="true">✓</span>}
          </button>
        ) : (
          <a href={route('pixels', en)}>
            <UserRound />
            {t('Nakresli si postavu', 'Draw a character')}
          </a>
        ))}
      {song ? (
        <button
          aria-pressed={music && sound}
          onClick={() => {
            if (!music || !sound) {
              activate();
              mute(true);
              listen(true);
            } else listen(false);
          }}
        >
          <Music2 />
          {t('Vlastná hudba', 'Custom music')} · {song.bpm} BPM
          {music && sound && <span aria-hidden="true">✓</span>}
        </button>
      ) : (
        <a href={route('tune', en)}>
          <Music2 />
          {t('Zlož si hudbu', 'Write a soundtrack')}
        </a>
      )}
      {song && music && sound && (
        <>
          <button
            className="gameLayers"
            aria-pressed={adaptive}
            onClick={() => dynamics(!adaptive)}
          >
            {t('Vrstvy podľa hry', 'Adaptive layers')}
            <span aria-hidden="true" className="gameBars" data-mix={scene}>
              {[0, 1, 2, 3].map((i) => (
                <i key={i} data-active={scene >= i} />
              ))}
            </span>
          </button>
          {adaptive && (
            <p className="gameLayerNote">
              {fly
                ? campaign
                  ? t(
                      'Každý signál pridá vrstvu. Pri záverečnom zostupe sa pridá činel.',
                      'Each signal adds a layer. The hat joins on final approach.',
                    )
                  : t(
                      'Pri zostupe sa postupne pridajú bubon, vyššie tóny a činel.',
                      'The kick, high notes and hat join as you descend.',
                    )
                : campaign
                  ? t(
                      'Každý zapálený lampáš pridá jednu zvukovú vrstvu.',
                      'Each lit lantern adds a layer.',
                    )
                  : t(
                      'Každá štvrtina behu pridá zvukovú vrstvu.',
                      'Each quarter of the run brings in another layer.',
                    )}
            </p>
          )}
        </>
      )}
    </div>
  );
  const View = fly ? Landing : Trail;
  return (
    <div
      ref={surface}
      className={'dispatch ' + (fly ? 'orbital' : 'summit')}
      data-mode={mode}
      data-kind={kind}
      data-layers={music && sound ? scene + 1 : undefined}
    >
      <View
        {...{
          t,
          canvas,
          tools,
          modeButtons,
          controls,
          training,
          campaign,
          chapter,
          marks,
          open,
          part,
          setPart,
          courses,
          score,
          actions,
          run,
          ready,
          review,
          done,
          s,
          hud,
          start,
          title,
          playText,
          attemptReview,
          workshop,
          instructions,
          storageFailure,
          stars,
          trainingOptions,
          touch,
          replay,
          stage,
          setStage,
          missions,
          debrief,
          loading,
        }}
        setChapter={chooseChapter}
        settings={switches}
        hold={prefs.hold}
      />
    </div>
  );
}
