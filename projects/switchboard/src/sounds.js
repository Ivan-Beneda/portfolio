// Short mechanical and electronic cues. Audio is created only after an input.
// A device without Web Audio keeps all visual feedback.
export class BenchSounds {
  constructor() {
    this.enabled = true;
  }
  arm() {
    if (!this.enabled || !window.AudioContext) return;
    try {
      if (!this.audio) {
        const a = (this.audio = new AudioContext()),
          master = (this.master = a.createGain());
        master.gain.value = 0.28;
        master.connect(a.destination);
        const noise = (this.noise = a.createBuffer(1, a.sampleRate * 1.1, a.sampleRate)),
          d = noise.getChannelData(0);
        let n = 762;
        for (let i = 0; i < d.length; i++) {
          n = Math.imul(n, 48271) >>> 0;
          d[i] = n / 2147483648 - 1;
        }
      }
      if (this.audio.state === 'suspended') this.audio.resume()?.catch?.(() => {});
    } catch {
      this.enabled = false;
    }
  }
  toggle(flag) {
    this.enabled = flag;
    if (this.master) this.master.gain.setTargetAtTime(flag ? 0.28 : 0, this.audio.currentTime, 0.01);
  }
  cooling(live, load, profile) {
    const a = this.audio;
    if (!a) return;
    const now = a.currentTime;
    if (!live || !this.enabled) {
      if (this.motor) {
        this.motor.level.gain.setTargetAtTime(0, now, 0.07);
        this.motor.rotor.stop(now + 0.35);
        this.motor = null;
      }
      return;
    }
    if (!this.motor) {
      const rotor = a.createBufferSource(),
        screen = a.createBiquadFilter(),
        level = a.createGain();
      rotor.buffer = this.noise;
      rotor.loop = true;
      screen.type = 'lowpass';
      screen.Q.value = 0.3;
      level.gain.setValueAtTime(0, now);
      rotor.connect(screen);
      screen.connect(level);
      level.connect(this.master);
      rotor.start(now);
      this.motor = { rotor, screen, level };
    }
    const fan = profile === 'quiet' ? 0.75 : profile === 'boost' ? 1.25 : 1;
    const speed = fan * (load ? 1.46 : 1);
    const { rotor, screen, level } = this.motor;
    rotor.playbackRate.setTargetAtTime(speed, now, 0.2);
    screen.frequency.setTargetAtTime(660 * speed, now, 0.2);
    level.gain.setTargetAtTime(0.17 * speed, now, 0.18);
  }
  cue(id) {
    const a = this.audio;
    if (!a || !this.enabled || document.hidden) return;
    function envelope(target, amp, t, seconds) {
      const gain = a.createGain();
      gain.connect(target);
      const g = gain.gain;
      g.setValueAtTime(0.00001, t);
      g.linearRampToValueAtTime(amp, t + 0.002);
      g.exponentialRampToValueAtTime(0.00001, t + seconds);
      return gain;
    }
    const pop = (after, hz, duration, gain, q = 1) => {
      const at = a.currentTime + after,
        src = a.createBufferSource(),
        filter = a.createBiquadFilter();
      src.buffer = this.noise;
      filter.type = 'bandpass';
      filter.frequency.value = hz;
      filter.Q.value = q;
      src.connect(filter);
      filter.connect(envelope(this.master, gain, at, duration));
      src.start(at);
      src.stop(at + duration + 0.01);
    };
    const bleep = (after, hz, duration, gain, glide = hz) => {
      const t = a.currentTime + after,
        osc = a.createOscillator();
      osc.frequency.setValueAtTime(hz, t);
      osc.frequency.exponentialRampToValueAtTime(glide, t + duration);
      osc.connect(envelope(this.master, gain, t, duration));
      osc.start(t);
      osc.stop(t + duration + 0.01);
    };
    switch (id) {
      case 'power':
        pop(0, 1250, 0.19, 1);
        pop(0.054, 4260, 0.1, 0.76);
        bleep(0.06, 169, 0.29, 0.45, 72);
        break;
      case 'fit':
        pop(0, 884, 0.24, 1);
        pop(0.052, 3220, 0.11, 1.3);
        pop(0.107, 2109, 0.09, 0.63);
        break;
      case 'firmware':
        bleep(0, 1290, 0.14, 0.22);
        pop(0.06, 1700, 0.12, 0.87);
        break;
      case 'reject':
        bleep(0, 693, 0.22, 0.33);
        bleep(0.18, 693, 0.22, 0.33);
        break;
      case 'ok':
        bleep(0, 1207, 0.25, 0.25);
        break;
      case 'run':
        pop(0, 500, 0.46, 0.91);
        pop(0.11, 958, 0.61, 0.89);
        pop(0.2, 1150, 0.63, 0.77);
        break;
      case 'stamp':
        pop(0, 120, 0.31, 1.55);
        bleep(0, 145, 0.31, 0.8, 49);
        pop(0.014, 1720, 0.24, 0.98);
        pop(0.21, 1442, 0.15, 0.57);
        break;
      case 'paper':
        pop(0, 3070, 0.29, 0.59, 0.63);
        pop(0.067, 1760, 0.24, 0.41);
        break;
      default:
        pop(0, 3351, 0.09, 0.74);
        pop(0.025, 910, 0.08, 0.51);
    }
  }
}
