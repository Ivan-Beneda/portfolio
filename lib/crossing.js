// A short, seamless pass across the bridge, mixed only after a visitor opts in.
// The soft fifth and two short bell strikes are tuned to the motor's harmonic.
export function crossingSound(ctx) {
  const tau = 2 * Math.PI;
  const rate = 24000;
  const buffer = ctx.createBuffer(2, 16 * rate, rate);
  const left = buffer.getChannelData(0),
    right = buffer.getChannelData(1);
  let seed = 47,
    wind = 0,
    ring = 0;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
  for (let i = 0; i < left.length; i++) {
    const s = i / rate;
    const pass = Math.sin((Math.PI * s) / 16) ** 2;
    const pan = 0.5 + 0.4 * Math.cos((Math.PI * s) / 16);
    const rand = rnd();
    wind += 0.018 * (rand - wind);
    ring += 0.12 * (rand - ring);
    const axle = (s + 0.062) % 0.84;
    const clack = (t) =>
      t < 0 ? 0 : Math.exp(-t * 38) * (ring * 0.22 + Math.sin(t * tau * 148) * 0.042);
    const motor =
      0.021 * Math.sin(s * tau * 98) +
      0.008 * Math.sin(s * tau * 147) +
      0.007 * Math.sin(s * tau * 294 + Math.sin(s * 3));
    const bridge = (0.55 * wind + motor + clack(axle) + 0.76 * clack(axle - 0.17)) * pass;
    const bell = (t) => {
      if (t < 0 || t >= 4) return 0;
      const phase = t * tau * 587.33;
      const body =
        0.067 * Math.sin(phase) + 0.031 * Math.sin(phase * 2.013) + 0.01 * Math.sin(phase * 3.89);
      return body * Math.min(1, t * 120) * Math.exp(-1.82 * t);
    };
    const t = s - 3.7;
    const ambience =
      (wind * 0.164 +
        bell(t) +
        0.53 * bell(t - 0.52) +
        0.017 * Math.sin(s * tau * 196) +
        0.012 * Math.sin(s * tau * 246.94)) *
      Math.min(1, s * 2, (16 - s) * 2);
    left[i] = ambience + bridge * Math.sqrt(1 - pan);
    right[i] = ambience + bridge * Math.sqrt(pan);
  }
  return buffer;
}
