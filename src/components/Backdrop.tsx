import React from "react";
import {AbsoluteFill, random} from "remotion";
import {COLORS} from "../theme";
import {float} from "../utils/anim";

type Bokeh = {x: number; y: number; r: number; color: string; o: number; phase: number; speed: number};

const COLORS_ARR = ["#FFC46B", "#FFE3A8", "#F7B54B", "#C9E2FF", "#FFD08A"];

const BOKEH: Bokeh[] = new Array(26).fill(0).map((_, i) => ({
  x: random(`bx-${i}`) * 1080,
  y: random(`by-${i}`) * 1920,
  r: 12 + random(`br-${i}`) * 52,
  color: COLORS_ARR[Math.floor(random(`bc-${i}`) * COLORS_ARR.length)],
  o: 0.1 + random(`bo-${i}`) * 0.28,
  phase: random(`bp-${i}`) * Math.PI * 2,
  speed: 0.12 + random(`bs-${i}`) * 0.25,
}));

export const Backdrop: React.FC<{frame: number; fps: number; warmth?: number}> = ({
  frame,
  fps,
  warmth = 1,
}) => {
  const breathe = 0.5 + 0.5 * Math.sin((frame / fps) * 0.5);
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, ${COLORS.night0} 0%, ${COLORS.night1} 34%, ${COLORS.night2} 68%, ${COLORS.night3} 100%)`,
        }}
      />
      {/* aurora suave atrás do postal */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(60% 42% at 72% 20%, rgba(84,132,224,0.35), transparent 70%),
            radial-gradient(70% 50% at 20% 78%, rgba(196,18,47,0.22), transparent 68%)`,
          opacity: 0.9,
        }}
      />
      {/* brilho das luzes da vila, entra e sai lentamente */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(45% 30% at 30% 72%, rgba(255,180,92,${0.16 + breathe * 0.1}), transparent 70%)`,
          mixBlendMode: "screen",
          opacity: warmth,
        }}
      />
      {BOKEH.map((b, i) => {
        const x = b.x + float(frame, fps, 26, b.speed, b.phase / 6);
        const y = b.y + float(frame, fps, 18, b.speed * 0.7, b.phase);
        const scale = 1 + 0.12 * Math.sin((frame / fps) * 0.8 + b.phase);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - b.r / 2,
              top: y - b.r / 2,
              width: b.r,
              height: b.r,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
              opacity: b.o * (0.75 + 0.25 * Math.sin((frame / fps) * 1.1 + i)),
              transform: `scale(${scale})`,
            }}
          />
        );
      })}
      {/* vinheta */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(115% 78% at 50% 46%, transparent 42%, rgba(2,5,14,0.55) 84%, rgba(1,3,9,0.92) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
