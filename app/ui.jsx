'use client';
import { useEffect, useState, useRef } from 'react';
import { Copy, Check, Volume2, VolumeX, Trophy } from 'lucide-react';

export const translation = (en) => (sk, english) => (en ? english : sk);
export const route = (id, en, map) => '/?p=' + id + (en ? '&lang=en' : '') + (map ? '&map=' + map : '');
export function save(key, value) {
  try {
    localStorage.setItem('ib.' + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
export function get(key, otherwise) {
  try {
    return JSON.parse(localStorage.getItem('ib.' + key)) ?? otherwise;
  } catch {
    return otherwise;
  }
}
export function download(data, name, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([data], { type })),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
export function Share({ t, path, label }) {
  const [copied, set] = useState(false),
    [fallback, show] = useState('');
  async function copy() {
    const url = path ? new URL(path, location.origin).href : location.href;
    try {
      await navigator.clipboard.writeText(url);
      set(true);
      setTimeout(() => set(false), 2000);
    } catch {
      show(url);
    }
  }
  return (
    <>
      {fallback ? (
        <input
          className="copyField"
          onFocus={(e) => e.target.select()}
          aria-label={t('Odkaz', 'Link')}
          readOnly
          value={fallback}
        />
      ) : (
        <button className="subtle" onClick={copy}>
          {copied ? <Check /> : <Copy />}
          {copied ? t('Skopírované', 'Copied') : label || t('Kopírovať odkaz', 'Copy link')}
        </button>
      )}
    </>
  );
}
export async function post(data) {
  const res = await fetch('/api/arcade', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(7000),
  });
  if (!res.ok) throw Error('Request failed');
  return res.json();
}
export function Record({ t, game, stage = 0, attempt }) {
  const [best, show] = useState(null),
    [status, set] = useState('');
  const [local, setLocal] = useState(null);
  const k = 'score.' + game + '.' + stage;
  const format = (n) => (game === 'crates' ? 1000 - n : game === 'flux' ? 100 - n : n);
  useEffect(() => {
    let active = true;
    set('');
    show(null);
    setLocal(get(k, null));
    if (attempt) {
      const high = Math.max(get(k, 0), attempt.score);
      save(k, high);
      setLocal(high);
    }
    const task = attempt
      ? post({ action: 'score', game, stage, inputs: attempt.inputs })
      : fetch('/api/arcade?game=' + game + '&stage=' + stage, {
          signal: AbortSignal.timeout(7000),
        }).then((r) => (r.ok ? r.json() : Promise.reject()));
    task
      .then((d) => {
        if (active) {
          show(d.best);
          set(attempt ? 'verified' : 'loaded');
        }
      })
      .catch(() => {
        if (active) set('offline');
      });
    return () => {
      active = false;
    };
  }, [game, stage, attempt, k]);
  return (
    <div className="records" aria-live="polite">
      <Trophy />
      {game === 'crates' || game === 'flux'
        ? t('Najmenej ťahov', 'Fewest moves')
        : t('Rekord', 'Record')}
      <b>{best != null ? format(best) : '—'}</b>
      <span>
        {t('Osobný', 'Personal')} <b>{local !== null ? format(local) : '—'}</b>
      </span>
      {status === 'verified' && <small>✓ {t('Overené', 'Verified')}</small>}
      {status === 'offline' && (
        <small>{t('Online rekord nie je dostupný', 'Online record unavailable')}</small>
      )}
    </div>
  );
}
let audio;
export function activate() {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    return audio;
  } catch {
    return null;
  }
}
export function tone(freq = 620, duration = 0.09, end = freq * 0.8, delay = 0) {
  if (!audio || audio.state !== 'running') return;
  const time = audio.currentTime + delay,
    v = audio.createOscillator(),
    gain = audio.createGain();
  v.type = 'triangle';
  v.frequency.setValueAtTime(freq, time);
  v.frequency.exponentialRampToValueAtTime(end, time + duration);
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(0.17, time + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  v.connect(gain);
  gain.connect(audio.destination);
  v.start(time);
  v.stop(time + duration);
}
export function Sound({ t, value, onChange }) {
  const label = value ? t('Vypnúť zvuk', 'Mute') : t('Zapnúť zvuk', 'Enable sound');
  return (
    <button
      className="square"
      title={label}
      aria-label={label}
      onClick={() => {
        activate();
        if (!value) tone();
        onChange(!value);
      }}
    >
      {value ? <Volume2 /> : <VolumeX />}
    </button>
  );
}
export function useKeys(handler) {
  const fn = useRef(handler);
  fn.current = handler;
  useEffect(() => {
    const go = (e) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)
      )
        return;
      fn.current(e);
    };
    window.addEventListener('keydown', go);
    return () => window.removeEventListener('keydown', go);
  }, []);
}
