import {Easing, interpolate, spring} from "remotion";

export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));

export const mix = (from: number, to: number, p: number): number => from + (to - from) * p;

/** interpolação com clamp, em frames locais */
export const ramp = (
  frame: number,
  from: number,
  to: number,
  a: number,
  b: number,
  easing: (t: number) => number = Easing.inOut(Easing.cubic),
): number => {
  if (to <= from) {
    return frame >= to ? b : a;
  }
  const p = clamp((frame - from) / (to - from));
  return mix(a, b, easing(p));
};

/** spring normalizado 0→1 a partir de um atraso */
export const pop = (
  frame: number,
  fps: number,
  delay = 0,
  config: {damping?: number; mass?: number; stiffness?: number} = {},
): number => {
  const s = spring({
    frame: frame - delay,
    fps,
    config: {damping: 12, mass: 0.7, stiffness: 110, ...config},
  });
  return s;
};

/** entra e sai (fade) dentro de uma janela */
export const fade = (frame: number, inAt: number, outAt: number, fadeIn = 12, fadeOut = 12): number => {
  const a = interpolate(frame, [inAt, inAt + fadeIn], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const b = interpolate(frame, [outAt - fadeOut, outAt], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return Math.min(a, b);
};

/** flutuação suave determinística */
export const float = (frame: number, fps: number, amp = 8, speed = 1, phase = 0): number =>
  Math.sin(((frame / fps) * speed + phase) * Math.PI * 2) * amp;

export const wobble = (frame: number, fps: number, deg = 2, speed = 0.55, phase = 0): number =>
  Math.sin(((frame / fps) * speed + phase) * Math.PI * 2) * deg;
