import React from "react";
import {Easing, Img, interpolate, staticFile} from "remotion";
import {COLORS, PANEL, SCENE_RATIO, SCENE_SRC} from "../theme";

type StageProps = {
  /** zoom do cenário (1 = enquadramento cheio) */
  zoom: number;
  /** deslocamento horizontal em px, no espaço do cenário */
  panX: number;
  panY: number;
  /** tamanho do painel */
  width: number;
  height: number;
  x: number;
  y: number;
  radius: number;
  /** rotação 3D suave do postal */
  tilt?: number;
  turn?: number;
  glow?: number;
  frame: number;
  fps: number;
  children?: React.ReactNode;
};

export const Stage: React.FC<StageProps> = ({
  zoom,
  panX,
  panY,
  width,
  height,
  x,
  y,
  radius,
  tilt = 0,
  turn = 0,
  glow = 1,
  frame,
  fps,
  children,
}) => {
  // o cenário preenche o painel inteiro (cover): a parte mostrada depende do zoom
  const panelAspect = width / height;
  const baseW = panelAspect > SCENE_RATIO ? width : height * SCENE_RATIO;
  const baseH = baseW / SCENE_RATIO;
  const w = baseW * zoom;
  const h = baseH * zoom;
  const left = -(w - width) / 2 + panX;
  const top = -(h - height) / 2 + panY;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        borderRadius: radius,
        overflow: "hidden",
        transform: `perspective(2200px) rotateX(${tilt}deg) rotateY(${turn}deg)`,
        transformOrigin: "50% 50%",
        boxShadow: `0 40px 120px rgba(0,0,0,0.65), 0 0 0 ${3}px rgba(247,200,96,0.55), 0 0 70px rgba(247,200,96,${0.18 * glow})`,
      }}
    >
      <div style={{position: "absolute", left, top, width: w, height: h}}>
        <Img
          src={staticFile(SCENE_SRC)}
          style={{width: "100%", height: "100%", objectFit: "cover", display: "block"}}
        />
        {/* luz quente vinda da casa */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(58% 70% at 86% 30%, rgba(255,190,110,0.20), transparent 62%), linear-gradient(180deg, rgba(4,10,26,0.16), rgba(4,10,26,0.34))",
          }}
        />
      </div>
      {/* brilho que varre o vidro do postal */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(${105 + Math.sin((frame / fps) * 0.4) * 12}deg, rgba(255,255,255,0.16) 0%, transparent 32%, transparent 68%, rgba(255,255,255,0.07) 100%)`,
          mixBlendMode: "screen",
          opacity: 0.55,
        }}
      />
      {children}
      {/* moldura interna */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          boxShadow: `inset 0 0 0 2px rgba(255,247,234,0.28), inset 0 0 70px rgba(0,0,0,0.55)`,
        }}
      />
    </div>
  );
};

export const panelEnter = (frame: number, delay = 0): {scale: number; opacity: number} => ({
  scale: interpolate(frame, [delay, delay + 26], [0.86, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }),
  opacity: interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  }),
});

export const DEFAULT_PANEL = {...PANEL, glow: 1, baseColor: COLORS.gold};
