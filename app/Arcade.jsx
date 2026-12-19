'use client';
import { useState, useRef, useEffect } from 'react';
import {
  Pause,
  RotateCcw,
  Play,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  Rewind,
  Music2,
  UserRound,
  ScanLine,
  Maximize,
  Minimize,
} from 'lucide-react';
import { sites, finish } from '../lib/arcade.ts';
import { markers, sectionAt, sections, approach, runnerTarget } from '../lib/training.ts';
import { validFrames } from '../lib/pixels.ts';
import { arrange, rate, readSong } from '../lib/music.ts';
import { attach } from './runs.js';
import { Sound, Record, activate, route, get } from './ui.jsx';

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
function useLoop(active, song, frame) {
  const offset = useRef(0);
  offset.current = frame;
  useEffect(() => {
    if (!active || !song) return;
    const ac = activate();
    if (!ac) return;
    const pcm = arrange(song),
      buffer = ac.createBuffer(1, pcm.length, rate);
    buffer.copyToChannel(pcm, 0);
    const source = ac.createBufferSource(),
      gain = ac.createGain();
    const at = ac.currentTime;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.42, at + 0.18);
    source.buffer = buffer;
    source.loop = true;
    source.connect(gain);
    gain.connect(ac.destination);
    source.start(at, (offset.current / 60) % buffer.duration);
    return () => {
      gain.gain.cancelScheduledValues(ac.currentTime);
      gain.gain.setTargetAtTime(0, ac.currentTime, 0.015);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
      };
      source.stop(ac.currentTime + 0.12);
    };
  }, [active, song]);
}
function Gauges({ t, fly, s, end, training }) {
  if (!fly) {
    const goal = runnerTarget(s, markers[training ? sectionAt(end - 1) + 1 : 4]);
    return (
      <div className="instruments trackHUD">
        <span>
          {t('Kryštály', 'Crystals')}
          <strong>◆ {s.taken.size}</strong>
        </span>
        {training ? (
          <span>
            {t('Prekážka', 'Obstacle')}
            <strong>{goal === null ? '—' : Math.max(0, Math.round(goal)) + ' px'}</strong>
          </span>
        ) : (
          <span>
            {t('Skóre', 'Score')}
            <strong>{s.score}</strong>
          </span>
        )}
        <span>
          {t('Skoky', 'Jumps')}
          <strong>{2 - s.jumps}/2</strong>
        </span>
        <span>
          {t('Do cieľa', 'Time left')}
          <strong>{Math.ceil((end - s.tick) / 60)} s</strong>
        </span>
      </div>
    );
  }
  const { height, inRange, delta, vertical, lateral } = approach(s);
  const pct = Math.ceil((100 * s.fuel) / s.site.fuel);
  return (
    <div className="instruments moonHUD">
      <span data-warn={pct < 20}>
        {t('Palivo', 'Fuel')}
        <strong>{pct}%</strong>
      </span>
      <span>
        {t('Výška', 'Height')}
        <strong>{Math.round(height)}</strong>
      </span>
      <span data-locked={inRange}>
        {t('Plocha', 'Pad')}
        <strong>{inRange ? '✓' : (delta > 0 ? '→' : '←') + Math.round(Math.abs(delta))}</strong>
      </span>
      <span data-warn={!vertical}>
        {t('Pokles', 'Descent')}
        <strong>
          {!vertical ? '! ' : ''}
          {s.vy.toFixed(2)}
        </strong>
      </span>
      <span data-warn={!lateral}>
        {t('Bok', 'Drift')}
        <strong>
          {!lateral ? '! ' : ''}
          {s.vx.toFixed(2)}
        </strong>
      </span>
    </div>
  );
}
function Review({ t, hud, play, watch, seek, restart, fly }) {
  const { frame, total, key } = hud;
  const held = fly
    ? [key & 2 ? '←' : '·', key & 1 ? '↑' : '·', key & 4 ? '→' : '·'].join(' ')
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
export default function Arcade({ game, t, en }) {
  const fly = game === 'luna';
  const [stage, setStage] = useState(0),
    [part, setPart] = useState(0),
    [mode, status] = useState('ready');
  const [training, setTraining] = useState(false),
    [guide, point] = useState(true),
    [slow, ease] = useState(true);
  const [hud, show] = useState(null),
    [attempt, record] = useState(null),
    [sound, mute] = useState(false);
  const [sprite, setSprite] = useState(null),
    [song, setSong] = useState(null),
    [music, listen] = useState(false),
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
  const end = training && !fly ? sections[part + 1] : finish;
  const title = fly
    ? t(...missions[stage])
    : t(...courses[training ? part : sectionAt(s?.tick ?? 0)]);
  settings.current = { sound, guide, slow, model: useDrawing ? sprite : null };
  useLoop(run && sound && music, song, hud?.frame || 0);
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
      settings,
      show,
      record,
      status,
    });
    return () => controls.current.detach();
  }, [fly, stage, part, training]);
  useEffect(() => {
    controls.current.paint?.();
  }, [guide, useDrawing, sprite]);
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
  const rewind = () => controls.current.rewind();
  const reset = () => controls.current.reset();
  return (
    <div ref={surface} className={'machine dispatch ' + (fly ? 'orbital' : 'summit')}>
      <div className="toolbar">
        <div className="runChoice" role="group" aria-label={t('Režim', 'Mode')}>
          <button disabled={run} aria-pressed={!training} onClick={() => setTraining(false)}>
            {t('Súťaž', 'Ranked')}
          </button>
          <button disabled={run} aria-pressed={training} onClick={() => setTraining(true)}>
            {t('Tréning', 'Practice')}
          </button>
        </div>
        {fly ? (
          <select
            disabled={run}
            aria-label={t('Pristátie', 'Landing')}
            value={stage}
            onChange={(e) => setStage(+e.target.value)}
          >
            {missions.map((names, i) => (
              <option value={i} key={i}>
                {i + 1} · {t(...names)}
              </option>
            ))}
          </select>
        ) : training ? (
          <select
            disabled={run}
            value={part}
            aria-label={t('Úsek', 'Section')}
            onChange={(e) => setPart(+e.target.value)}
          >
            {courses.map((names, i) => (
              <option value={i} key={i}>
                {i + 1} · {t(...names)}
              </option>
            ))}
          </select>
        ) : null}
        {training ? (
          <div className="practiceTools">
            <button className="secondary" aria-pressed={slow} onClick={() => ease(!slow)}>
              {slow ? '0.6×' : '1.0×'}
            </button>
            <button className="secondary" aria-pressed={guide} onClick={() => point(!guide)}>
              <ScanLine />
              {t('Dráha', 'Path')}
            </button>
          </div>
        ) : (
          <Record game={game} t={t} stage={stage} attempt={attempt} />
        )}
        <div className="right">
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
          <button className="square" aria-label={t('Reštart', 'Restart')} onClick={reset}>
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
      </div>
      <div className={'screen ' + game}>
        <canvas
          ref={board}
          width="960"
          height="480"
          aria-label={fly ? 'Luna Drift' : 'Ember Run'}
          tabIndex={0}
          onPointerDown={(e) => {
            if (!fly && run) controls.current.press(e, 1);
          }}
        />
        {!run && !review && (
          <div className="scrim" data-end={done}>
            <span className="runLocation">
              {training
                ? t('Tréning', 'Practice')
                : fly
                  ? 'L – 0' + (stage + 1)
                  : '0' + (1 + sectionAt(s?.tick ?? 0)) + ' / 04'}{' '}
              / {title}
            </span>
            <strong>
              {ready
                ? fly
                  ? 'Luna Drift'
                  : 'Ember Run'
                : mode === 'pause'
                  ? t('Pauza', 'Paused')
                  : s?.win
                    ? t('Cieľ dosiahnutý', 'Mission complete')
                    : fly
                      ? t('Tvrdé pristátie', 'Hard landing')
                      : t('Koniec behu', 'Run over')}
            </strong>
            <div className="row">
              <button className="primary" onClick={() => controls.current.start()}>
                <Play fill="currentColor" />
                {ready
                  ? t('Štart', 'Start')
                  : mode === 'pause'
                    ? t('Pokračovať', 'Resume')
                    : t('Znova', 'Retry')}
              </button>
              {done && s?.win && fly && stage < sites.length - 1 && (
                <button className="secondary" onClick={() => setStage(stage + 1)}>
                  {t('Ďalšia misia', 'Next mission')}
                </button>
              )}
              {done && s?.win && training && !fly && part < 3 && (
                <button className="secondary" onClick={() => setPart(part + 1)}>
                  {t('Ďalší úsek', 'Next section')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      {s && <Gauges t={t} fly={fly} s={s} end={end} training={training} />}
      {done && s && (
        <div className="runReport">
          <p role="status">
            {fly
              ? debrief(t, s)
              : s.win
                ? t('Za tebou zostali všetky prekážky.', 'All obstacles cleared.')
                : t('Skús druhý skok pri klesaní.', 'Try the second jump on the way down.')}{' '}
            {(hud.frame / 60).toFixed(2)} s
            {fly && s.win && !training ? ' · ' + s.score + ' ' + t('b.', 'pts') : ''}
          </p>
          <button className="secondary" onClick={() => controls.current.watch()}>
            <Play />
            {t('Prehrať pokus', 'Watch replay')}
          </button>
        </div>
      )}
      {review && hud ? (
        <Review
          t={t}
          hud={hud}
          fly={fly}
          play={mode === 'movie'}
          watch={() => controls.current.watch()}
          seek={(n) => controls.current.seek(n)}
          restart={() => controls.current.endReview()}
        />
      ) : (
        <div className="touch">
          {fly ? (
            <>
              {button(2, t('Vľavo', 'Left'), <ChevronLeft />)}
              {button(1, t('Ťah', 'Thrust'), <ChevronsUp />)}
              {button(4, t('Vpravo', 'Right'), <ChevronRight />)}
            </>
          ) : (
            button(1, t('Skok', 'Jump'), <ChevronsUp />)
          )}
          {training && (
            <button
              className="jet"
              disabled={!hud?.frame}
              onClick={rewind}
              aria-label={t('Vrátiť dve sekundy', 'Rewind two seconds')}
            >
              <Rewind />2 s
            </button>
          )}
        </div>
      )}
      <p className="instructions">
        {fly
          ? t(
              'Šípkami do strán manévruj. Šípka hore alebo medzerník brzdí pád. Pristaň medzi svetlami so zvislou rýchlosťou do ' +
                String(site.limit).replace('.', ',') +
                ' a bočnou do 1,2.',
              'Steer left and right. Hold Up or Space to brake. Land between the lights with descent speed at or below ' +
                site.limit +
                ' and drift at or below 1.2.',
            )
          : t(
              'Medzerníkom alebo ťuknutím skoč. Vo vzduchu môžeš skočiť ešte raz. ',
              'Press Space or tap to jump. Jump again in the air. ',
            ) +
            (training
              ? t('Dostaň sa po najbližšiu vlajku.', 'Reach the next flag.')
              : t(
                  'Zbieraj kryštály a vydrž 55 sekúnd.',
                  'Collect crystals and survive for 55 seconds.',
                ))}{' '}
        {t('P pozastaví hru, R ju reštartuje.', 'P pauses, R restarts.')}
        {training && (
          <span>
            {t(
              'Tréning sa do rekordov nezapočítava. Z vráti hru o dve sekundy. ',
              'Practice runs do not affect records. Z rewinds two seconds. ',
            )}
            {guide &&
              (fly
                ? t(
                    'Bodky ukazujú let pri nezmenenom ťahu.',
                    'Dots predict the flight while you hold these controls.',
                  )
                : t('Bodky ukazujú dráhu po skoku.', 'Dots predict where a jump would take you.'))}
          </span>
        )}
      </p>
      <div className="workshop">
        {!fly &&
          (sprite ? (
            <button aria-pressed={useDrawing} onClick={() => toggleArt(!useDrawing)}>
              <UserRound />
              {t('Vlastná postava', 'Custom character')}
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
          </button>
        ) : (
          <a href={route('tune', en)}>
            <Music2 />
            {t('Zlož si hudbu', 'Write a soundtrack')}
          </a>
        )}
      </div>
    </div>
  );
}
