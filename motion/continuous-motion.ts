/**
 * Sistema de movimento contínuo inspirado no guia movimento.md.
 * Valores são somados: movimentos podem se sobrepor sem parar a trilha.
 */

export type Curve = (progress: number) => number;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export function cubicBezier(x1: number, y1: number, x2: number, y2: number): Curve {
  const sample = (u: number, a: number, b: number) =>
    3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u ** 2 * b + u ** 3;
  return (progress: number) => {
    const x = clamp01(progress);
    if (x === 0 || x === 1) return x;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (sample(mid, x1, x2) < x) lo = mid;
      else hi = mid;
    }
    return sample((lo + hi) / 2, y1, y2);
  };
}

export const curves = {
  peak: cubicBezier(0.825, 0, 0.15, 1),
  softPeak: cubicBezier(0.695, 0, 0.29, 1),
  longBrake: cubicBezier(0.35, 0, 0, 1),
  lateStart: cubicBezier(1, 0, 0.75, 1),
  geo: cubicBezier(0.37, 0, 0.33, 0.98),
};

export function bounce(progress: number, overshoot = 0.12, swings = 2): number {
  const x = clamp01(progress);
  if (x === 0 || x === 1) return x;
  const transition = 0.42;
  if (x < transition) {
    const u = x / transition;
    return (1 + overshoot) * u * u * (3 - 2 * u);
  }
  const u = (x - transition) / (1 - transition);
  return 1 + overshoot * Math.cos(u * Math.PI * (swings + 0.5)) * (1 - u) ** 2.2;
}

export interface MotionSegment {
  start: number;
  duration: number;
  amount: number;
  curve?: Curve;
}

export interface MotionTrack {
  initial?: number;
  drift?: number;
  segments?: MotionSegment[];
}

export function evaluateTrack(time: number, track: MotionTrack): number {
  let value = (track.initial ?? 0) + (track.drift ?? 0) * time;
  for (const segment of track.segments ?? []) {
    const progress = (time - segment.start) / segment.duration;
    if (progress <= 0) continue;
    value += segment.amount * (segment.curve ?? curves.peak)(progress);
  }
  return value;
}

/** Zoom deve ser acumulado em log e convertido de volta com exp(). */
export function evaluateZoom(time: number, track: MotionTrack): number {
  return Math.exp(evaluateTrack(time, track));
}

/** Exemplo de câmera com movimentos sobrepostos e deriva permanente. */
export const exampleCamera = {
  x: {
    initial: 0,
    drift: 4,
    segments: [
      { start: 0, duration: 2, amount: 300, curve: curves.peak },
      { start: 1.3, duration: 2.2, amount: -120, curve: curves.softPeak },
    ],
  } satisfies MotionTrack,
  logZoom: {
    initial: 0,
    drift: 0.01,
    segments: [{ start: 1.2, duration: 1.8, amount: 0.45, curve: curves.peak }],
  } satisfies MotionTrack,
};
