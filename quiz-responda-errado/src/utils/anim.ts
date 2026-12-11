import {interpolate, spring} from 'remotion';

/** Timor de entrada com spring e leve overshoot. */
export const enter = (
  frame: number,
  fps: number,
  start: number,
  config: {damping?: number; stiffness?: number; mass?: number} = {},
) =>
  spring({
    frame: frame - start,
    fps,
    config: {damping: 14, stiffness: 190, mass: 0.55, ...config},
  });

/** Terremoto curto e determinístico para impactos. */
export const shake = (
  frame: number,
  start: number,
  duration = 20,
  amplitude = 16,
) => {
  const t = frame - start;
  if (t < 0 || t > duration) {
    return {x: 0, y: 0, rotate: 0};
  }
  const k = (1 - t / duration) ** 2;
  return {
    x: Math.sin(t * 2.9) * amplitude * k,
    y: Math.cos(t * 3.7) * amplitude * 0.75 * k,
    rotate: Math.sin(t * 2.1) * 0.35 * k,
  };
};

/** Contagem regressiva 3 → 2 → 1 a partir do frame local. */
export const countdownNumber = (localFrame: number, start: number) => {
  const elapsed = localFrame - start;
  return Math.max(1, 3 - Math.floor(elapsed / 30));
};

/** Interpolação com clamp opcional. */
export const range = (
  frame: number,
  input: [number, number],
  output: [number, number],
) => interpolate(frame, input, output, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
