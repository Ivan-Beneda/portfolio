const { min, max } = Math;
export const clamp = (n, a = 0, b = 1) => max(a, min(n, b));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
export const seed = (value) => () => {
  value ^= value << 13;
  value ^= value >>> 17;
  value ^= value << 5;
  return (value >>> 0) / 4294967296;
};
