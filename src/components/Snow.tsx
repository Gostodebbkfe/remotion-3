import React from "react";
import {AbsoluteFill, random} from "remotion";
import {COLORS} from "../theme";

type Flake = {
  x: number;
  y0: number;
  size: number;
  speed: number;
  drift: number;
  phase: number;
  opacity: number;
  blur: number;
};

const makeFlakes = (count: number): Flake[] =>
  new Array(count).fill(0).map((_, i) => {
    const depth = random(`depth-${i}`);
    return {
      x: random(`x-${i}`) * 1080,
      y0: random(`y-${i}`) * 1920,
      size: 3 + depth * 12,
      speed: 26 + depth * 105,
      drift: 10 + random(`d-${i}`) * 46,
      phase: random(`p-${i}`) * Math.PI * 2,
      opacity: 0.18 + depth * 0.75,
      blur: depth > 0.78 ? (depth - 0.78) * 14 : 0,
    };
  });

const FLAKES = makeFlakes(150);
const BACK_FLAKES = makeFlakes(70);

export const Snow: React.FC<{
  frame: number;
  fps: number;
  /** intensidade 0-1 (aumenta nas transições) */
  intensity?: number;
  wind?: number;
}> = ({frame, fps, intensity = 1, wind = 0}) => {
  const t = frame / fps;
  const renderFlake = (f: Flake, i: number, back: boolean) => {
    const y = (f.y0 + t * f.speed) % (1920 + 80);
    const x = f.x + Math.sin(t * 0.6 + f.phase) * f.drift + wind * (back ? 22 : 40);
    return (
      <div
        key={`${back ? "b" : "f"}-${i}`}
        style={{
          position: "absolute",
          left: x,
          top: y - 80,
          width: f.size,
          height: f.size,
          borderRadius: "50%",
          background: back ? "rgba(215,233,255,0.55)" : COLORS.cream,
          boxShadow: back ? "none" : `0 0 ${f.size * 2.2}px rgba(255,255,255,0.65)`,
          opacity: f.opacity * intensity * (back ? 0.55 : 1),
          filter: f.blur > 0 ? `blur(${f.blur}px)` : undefined,
        }}
      />
    );
  };

  return (
    <AbsoluteFill style={{pointerEvents: "none"}}>
      {BACK_FLAKES.map((f, i) => renderFlake(f, i, true))}
      {FLAKES.map((f, i) => renderFlake(f, i, false))}
    </AbsoluteFill>
  );
};
