// One Web Audio clock and one start time for four sample-aligned sources.
// The game and the editor use exactly the same playback path.
import { rate, scenes, type Layers } from './music.ts';

export function makeVoice(ac: AudioContext, pcm: Float32Array) {
  const b = ac.createBuffer(1, pcm.length, rate);
  b.getChannelData(0).set(pcm);
  const source = ac.createBufferSource();
  source.buffer = b;
  return source;
}

export function intensity(
  flight: boolean,
  s?: {
    signals?: number;
    survey?: { rings: unknown[] };
    y?: number;
    lights?: number;
    tick?: number;
  } | null,
) {
  if (!s) return 0;
  if (flight) {
    if (s.survey && s.signals !== undefined) {
      if (s.signals < s.survey.rings.length) return s.signals > 0 ? 1 : 0;
      return (s.y ?? 0) >= 315 ? 3 : 2;
    }
    const altitude = s.y ?? 0;
    return altitude >= 315 ? 3 : altitude >= 235 ? 2 : altitude >= 135 ? 1 : 0;
  }
  if (s.lights !== undefined) {
    const flags = s.lights;
    return (flags & 1) + ((flags >>> 1) & 1) + ((flags >>> 2) & 1);
  }
  return Math.min(3, Math.max(0, Math.floor((s.tick ?? 0) / ((55 * 60) / 4))));
}
export function dbPeak(n: number) {
  return n > 0 ? (20 * Math.log10(n)).toFixed(1) : '−∞';
}
export function playLayers(
  ac: AudioContext,
  tape: Layers,
  offset: number,
  state: number,
  level = 1,
) {
  const mix = ac.createGain();
  const duration = tape.mix.length / rate;
  const voices = tape.stems.map((pcm) => {
    const voice = makeVoice(ac, pcm),
      fader = ac.createGain();
    voice.loop = true;
    voice.loopStart = 0;
    voice.loopEnd = duration;
    voice.connect(fader);
    fader.connect(mix);
    return { voice, fader };
  });
  mix.connect(ac.destination);
  const now = ac.currentTime;
  const begin = now + 0.012;
  const initial = ((offset % duration) + duration) % duration;
  mix.gain.setValueAtTime(0, now);
  mix.gain.linearRampToValueAtTime(level, begin + 0.012);
  if (!Number.isInteger(state) || !scenes[state]) state = 3;
  let remaining = voices.length;
  voices.forEach(({ voice, fader }, i) => {
    fader.gain.value = scenes[state][i];
    voice.onended = () => {
      voice.disconnect();
      fader.disconnect();
      if (--remaining === 0) mix.disconnect();
    };
    voice.start(begin, initial);
  });
  let disposed = false;
  const position = () => (initial + Math.max(0, ac.currentTime - begin)) % duration;
  return {
    position,
    begin,
    setScene(next: number) {
      if (disposed || next === state || !scenes[next]) return;
      const at = Math.max(begin, ac.currentTime);
      voices.forEach(({ fader }, i) => {
        if (scenes[next][i] !== scenes[state][i])
          fader.gain.setTargetAtTime(scenes[next][i], at, 0.038);
      });
      state = next;
    },
    stop() {
      if (disposed) return;
      disposed = true;
      const end = ac.currentTime;
      const gain = mix.gain;
      if (typeof gain.cancelAndHoldAtTime === 'function') gain.cancelAndHoldAtTime(end);
      else {
        const current = gain.value;
        gain.cancelScheduledValues(end);
        gain.setValueAtTime(current, end);
      }
      gain.linearRampToValueAtTime(0, end + 0.018);
      voices.forEach(({ voice }) => voice.stop(end + 0.024));
    },
  };
}
