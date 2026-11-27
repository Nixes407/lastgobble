// Shared interpolation and distance helpers for simulation and drawing.

export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const unit = (n) => clamp(n, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const approach = (n, target, by) => n < target ? Math.min(n + by, target) : Math.max(n - by, target);
export const smooth = (n) => unit(n) ** 2 * (3 - 2 * unit(n));
export const TAU = Math.PI * 2;
