// Short mechanical, wind and contact effects. All sources are synthesized
// locally and track simulation events so a replay sounds like the original.
import { activate } from './ui.jsx';
import { floorY } from '../lib/arcade.ts';

const banks = new WeakMap();
function noise(ac) {
  if (banks.has(ac)) return banks.get(ac);
  const buffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const samples = buffer.getChannelData(0);
  let seed = 9249;
  for (let i = 0; i < samples.length; ++i) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    samples[i] = seed / 0x80000000 - 1;
  }
  banks.set(ac, buffer);
  return buffer;
}

export function soundField(flight) {
  let ac, master, bed, air, hiss;
  let previousMask = 0;
  let lastBurn = -1;
  function filtered(cutoff, type = 'lowpass', q = 0.7) {
    const source = ac.createBufferSource(),
      filter = ac.createBiquadFilter(),
      level = ac.createGain();
    filter.type = type;
    filter.frequency.value = cutoff;
    filter.Q.value = q;
    source.buffer = noise(ac);
    level.gain.value = 0;
    source.connect(filter).connect(level).connect(master);
    return { source, filter, level: level.gain };
  }
  function cycle(freq, type) {
    const layer = filtered(freq, type);
    layer.source.loop = true;
    layer.source.start();
    return layer;
  }
  function init() {
    if (master) return true;
    ac = activate();
    if (!ac || ac.state !== 'running') return false;
    master = ac.createGain();
    master.gain.value = 0.69;
    master.connect(ac.destination);
    bed = cycle(flight ? 410 : 890, 'bandpass');
    if (flight) {
      air = cycle(300, 'lowpass');
      hiss = cycle(3300, 'bandpass');
    }
    previousMask = 0;
    lastBurn = -1;
    return true;
  }
  // Release the bed gently and let the one-shots finish through the old bus.
  // Stop every looping source, even if a replay was paused while thrusting.
  function silence(tail = 0.05) {
    if (!master) return;
    const at = ac.currentTime;
    for (const layer of [bed, air, hiss])
      if (layer) {
        layer.level.setTargetAtTime(0, at, 0.013);
        layer.source.stop(at + 0.085);
      }
    master.gain.setTargetAtTime(0, at + tail, 0.012);
    master = bed = air = hiss = null;
  }
  function shape(level, at, duration, peak, attack = 0.006) {
    level.setValueAtTime(0.00001, at);
    level.linearRampToValueAtTime(peak, at + attack);
    level.exponentialRampToValueAtTime(0.00001, at + duration);
  }
  function puff(freq, dur, peak, delay = 0, fall = 0.62) {
    const t = ac.currentTime + delay;
    const { source, filter, level } = filtered(freq, 'bandpass', 0.9);
    filter.frequency.setValueAtTime(freq, t);
    filter.frequency.exponentialRampToValueAtTime(fall * freq, t + dur);
    shape(level, t, dur, peak, 0.012);
    source.start(t, (freq % 300) / 460);
    source.stop(t + dur + 0.01);
  }
  function ping(f, target, dur, v, delay = 0, type = 'sine') {
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator(),
      gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, now);
    osc.frequency.exponentialRampToValueAtTime(target, now + dur);
    shape(gain.gain, now, dur, v);
    osc.connect(gain).connect(master);
    osc.start(now);
    osc.stop(now + dur + 0.002);
  }
  function lander(s, old, mask) {
    const now = ac.currentTime;
    const on = mask & 1 && s.fuel > 0;
    const lateral = mask & 6 && s.fuel > 0;
    if (mask !== previousMask || s.tick === 1 || (!s.fuel && old.fuel)) {
      air.level.setTargetAtTime(on ? 0.75 : 0, now, on ? 0.018 : 0.075);
      hiss.level.setTargetAtTime((lateral ? 0.084 : 0) + (on ? 0.058 : 0), now, 0.024);
      if (on && now - lastBurn > 0.24) {
        ping(105, 44, 0.17, 0.112);
        puff(525, 0.18, 0.23);
        lastBurn = now;
      }
    }
    if (s.tick % 6 === 1) {
      bed.level.setTargetAtTime(0.03 + Math.min(0.045, Math.abs(s.vy) * 0.01), now, 0.18);
      air.filter.frequency.setTargetAtTime(430 + 65 * Math.abs(s.vy), now, 0.04);
    }
    if (s.signals !== old.signals) {
      ping(1060, 1160, 0.091, 0.119);
      ping(1560, 1540, 0.12, 0.079, 0.095);
      puff(3600, 0.048, 0.095, 0.202);
    } else if (
      s.tick % 36 === 0 &&
      s.y > 295 &&
      (s.vy > s.site.limit || Math.abs(s.vx) > 1.2) &&
      !s.done
    ) {
      ping(524, 521, 0.113, 0.134, 0, 'triangle');
      ping(524, 521, 0.087, 0.11, 0.13, 'triangle');
    }
    if (s.done) {
      puff(s.win ? 450 : 260, s.win ? 0.54 : 0.83, 0.66);
      ping(s.win ? 160 : 147, s.win ? 87 : 30, 0.37, 0.31);
      puff(2100, 0.37, 0.2, 0.062);
      if (s.win) ping(818, 819, 0.32, 0.11, 0.242);
      else puff(1250, 0.61, 0.41, 0.13);
    }
  }
  function runner(s, old) {
    const now = ac.currentTime;
    if (s.tick % 6 === 1) {
      bed.level.setTargetAtTime(s.slide ? 0.095 : 0.055, now, 0.14);
      bed.filter.frequency.setTargetAtTime(s.y < floorY - 10 ? 1370 : 790, now, 0.14);
    }
    if (s.jumps > old.jumps) {
      puff(1400, 0.19, 0.175, 0.001, 2.4);
      ping(s.jumps === 2 ? 430 : 290, s.jumps === 2 ? 1090 : 710, 0.19, 0.116, 0, 'triangle');
    } else if (!s.slide && s.y >= floorY && !s.done && (old.y < floorY || s.tick % 12 === 2)) {
      const down = old.y < floorY;
      puff(down ? 460 : 750, down ? 0.22 : 0.094, down ? 0.39 : 0.18);
      ping(down ? 113 : 156, 68, 0.1, down ? 0.149 : 0.068);
    }
    if (s.taken.size > old.taken.size) {
      ping(1124, 1412, 0.15, 0.116);
      ping(2373, 2372, 0.17, 0.046, 0.023);
    }
    if (s.lights !== old.lights) {
      puff(2610, 0.47, 0.115);
      ping(1540, 1520, 0.55, 0.102, 0.056);
      ping(1974, 1975, 0.47, 0.053, 0.119);
    }
    if (s.slide && !old.slide) {
      puff(2700, 0.4, 0.32);
      ping(195, 83, 0.26, 0.073);
    }
    if (s.done) {
      if (s.win) {
        puff(840, 0.39, 0.2, 0.04);
        ping(864, 860, 0.66, 0.149);
        ping(2141, 2137, 0.55, 0.05, 0.024);
      } else {
        puff(680, 0.29, 0.39);
        ping(174, 35, 0.49, 0.21, 0, 'triangle');
      }
    }
  }
  function event(s, old, mask, enabled) {
    if (!enabled) return silence();
    if (!init()) return;
    if (flight) lander(s, old, mask);
    else runner(s, old);
    previousMask = mask;
    if (s.done) silence(0.9);
  }
  return { event, silence };
}
