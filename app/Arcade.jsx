'use client';
import { useState, useRef, useEffect } from 'react';
import { Pause, RotateCcw, Play, ChevronLeft, ChevronRight, ChevronsUp } from 'lucide-react';
import { runTick, flyTick, runner, lander, sites, finish } from '../lib/arcade.ts';
import { drawRunner, drawLander } from './draw.js';
import { Sound, Record, tone, activate } from './ui.jsx';

export default function Arcade({ game, t }) {
  const fly = game === 'luna';
  const [stage, setStage] = useState(0),
    [mode, status] = useState('ready'),
    [sound, mute] = useState(false);
  const [hud, show] = useState(null),
    [attempt, record] = useState(null);
  const board = useRef(null),
    controls = useRef({});
  const audio = useRef(sound);
  audio.current = sound;
  useEffect(() => {
    const canvas = board.current,
      c = canvas.getContext('2d');
    let running = 'ready',
      s,
      mask = 0,
      jump = false,
      keys = '',
      last = 0,
      lag = 0,
      raf;
    const touches = new Map(),
      held = new Set();
    function refresh() {
      mask = 0;
      for (const bit of [...held, ...touches.values()]) mask |= bit;
    }
    const paint = () => (fly ? drawLander(c, s, mask) : drawRunner(c, s));
    function reset() {
      s = fly ? lander(stage) : runner();
      keys = '';
      lag = 0;
      last = 0;
      mask = 0;
      jump = false;
      held.clear();
      touches.clear();
      show({ ...s });
      record(null);
      paint();
      status((running = 'ready'));
    }
    function start() {
      if (running === 'over') reset();
      if (audio.current) activate();
      if (running !== 'playing') {
        last = performance.now();
        status((running = 'playing'));
        canvas.focus({ preventScroll: true });
      }
    }
    function pause() {
      if (running !== 'playing') return;
      held.clear();
      touches.clear();
      mask = 0;
      jump = false;
      status((running = 'pause'));
      paint();
    }
    const map = { Space: 1, ArrowUp: 1, KeyW: 1, ArrowLeft: 2, KeyA: 2, ArrowRight: 4, KeyD: 4 };
    const down = (e) => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.target.tagName === 'SELECT') return;
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (!e.repeat) {
          running === 'pause' ? start() : pause();
        }
        return;
      }
      if (e.code === 'KeyR') {
        reset();
        return;
      }
      const bit = map[e.code];
      if (!bit || (!fly && bit !== 1)) return;
      if (e.target.tagName === 'BUTTON' && e.code === 'Space' && running !== 'playing') return;
      e.preventDefault();
      if (e.repeat) return;
      if (running !== 'playing') {
        start();
        if (!fly) return;
      }
      held.add(bit);
      refresh();
      if (!fly) jump = true;
    };
    const up = (e) => {
      held.delete(map[e.code]);
      refresh();
    };
    function tick() {
      const old = s.taken?.size;
      if (fly) {
        keys += mask;
        flyTick(s, mask);
      } else {
        if (jump && s.jumps < 2 && audio.current) tone(385, 0.11, 785);
        keys += jump ? '1' : '0';
        runTick(s, jump);
        jump = false;
        if (s.taken.size > old && audio.current) tone(980, 0.12, 1320);
      }
      if (s.done) {
        status((running = 'over'));
        if (!fly || s.win) record({ score: s.score, inputs: keys });
        if (audio.current) tone(s.win ? 480 : 240, 0.34, s.win ? 1160 : 60);
      }
      if (s.done || s.tick % 4 === 0) show({ ...s });
    }
    function loop(now) {
      if (running === 'playing') {
        lag += Math.min(100, now - last);
        last = now;
        while (lag >= 1000 / 60 && running === 'playing') {
          tick();
          lag -= 1000 / 60;
        }
        paint();
      }
      raf = requestAnimationFrame(loop);
    }
    controls.current = {
      start,
      pause,
      reset,
      press(e, bit) {
        e.preventDefault();
        if (running !== 'playing') start();
        if (!fly) {
          jump = true;
          return;
        }
        e.currentTarget.setPointerCapture(e.pointerId);
        touches.set(e.pointerId, bit);
        refresh();
      },
      release(e) {
        touches.delete(e.pointerId);
        refresh();
      },
    };
    reset();
    raf = requestAnimationFrame(loop);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', pause);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', pause);
    };
  }, [fly, stage]);
  const button = (bit, label, icon) => (
    <button
      className="jet"
      aria-label={label}
      onPointerDown={(e) => controls.current.press(e, bit)}
      onPointerUp={(e) => controls.current.release(e)}
      onLostPointerCapture={(e) => controls.current.release(e)}
      onPointerCancel={(e) => controls.current.release(e)}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
  const site = sites[stage],
    run = mode === 'playing';
  const reset = () => controls.current.reset();
  return (
    <div className="machine">
      <div className="toolbar">
        {fly ? (
          <select
            aria-label={t('Pristátie', 'Landing')}
            value={stage}
            onChange={(e) => setStage(+e.target.value)}
          >
            {sites.map((_, i) => (
              <option value={i} key={i}>
                {t('Misia', 'Mission')} {i + 1}
              </option>
            ))}
          </select>
        ) : null}
        <Record game={game} t={t} stage={stage} attempt={attempt} />
        <div className="right">
          <Sound t={t} value={sound} onChange={mute} />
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
        {hud && (
          <div className="telemetry">
            {fly ? (
              <>
                <span>
                  {t('Palivo', 'Fuel')} {Math.ceil((100 * hud.fuel) / site.fuel)}%
                </span>
                <span className={hud.vy > site.limit ? 'warn' : ''}>VY {hud.vy.toFixed(1)}</span>
                <span className={Math.abs(hud.vx) > 1.2 ? 'warn' : ''}>VX {hud.vx.toFixed(1)}</span>
              </>
            ) : (
              <>
                <span>
                  {t('Skóre', 'Score')} {hud.score}
                </span>
                <span>◆ {hud.taken.size}</span>
                <span>{Math.ceil((finish - hud.tick) / 60)} s</span>
              </>
            )}
          </div>
        )}
        {!run && (
          <div className="scrim">
            <strong>
              {mode === 'ready'
                ? fly
                  ? 'Luna Drift'
                  : 'Ember Run'
                : mode === 'pause'
                  ? t('Pauza', 'Paused')
                  : hud?.win
                    ? t('Cieľ dosiahnutý', 'Mission complete')
                    : fly
                      ? t('Tvrdé pristátie', 'Hard landing')
                      : t('Koniec behu', 'Run over')}
            </strong>
            {mode === 'over' && (!fly || hud.win) && (
              <div>
                {t('Skóre', 'Score')} {hud.score}
              </div>
            )}
            <div className="row">
              <button className="primary" onClick={() => controls.current.start()}>
                <Play fill="currentColor" />
                {mode === 'ready'
                  ? t('Štart', 'Start')
                  : mode === 'pause'
                    ? t('Pokračovať', 'Resume')
                    : t('Znova', 'Retry')}
              </button>
              {fly && mode === 'over' && hud.win && stage < sites.length - 1 && (
                <button className="secondary" onClick={() => setStage(stage + 1)}>
                  {t('Ďalšia misia', 'Next mission')}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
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
      </div>
      <p className="instructions">
        {fly
          ? t(
              'Šípkami do strán manévruj. Šípka hore alebo medzerník brzdí pád. Pristaň medzi svetlami so zvislou rýchlosťou do ' +
                String(site.limit).replace('.', ',') +
                ' a bočnou do 1,2.',
              'Steer with left and right. Hold up or Space to brake. Land between the lights with vertical speed under ' +
                site.limit +
                ' and lateral speed under 1.2.',
            )
          : t(
              'Medzerníkom alebo ťuknutím skoč. Vo vzduchu môžeš skočiť ešte raz. Zbieraj kryštály a vydrž 55 sekúnd.',
              'Press Space or tap to jump. Jump again in the air. Collect crystals and survive for 55 seconds.',
            )}{' '}
        {t('P pozastaví hru, R ju reštartuje.', 'P pauses, R restarts.')}
      </p>
    </div>
  );
}
