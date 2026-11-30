import React from "react";
import {COLORS, FONTS} from "../theme";

const TEXT = "Feliz Natal!";
const DURATION = 0.7; // s por letra no brilho

/** letreiro escrito à mão com glitter que percorre as letras */
export const Wordmark: React.FC<{
  frame: number;
  fps: number;
  size?: number;
  /** 0-1: quanto do brilho está ativo */
  sweep?: number;
  style?: React.CSSProperties;
}> = ({frame, fps, size = 200, sweep = 1, style}) => {
  const t = frame / fps;
  const phase = ((t * 0.55) % 1.6) - 0.3;

  return (
    <div style={{position: "relative", display: "inline-block", ...style}}>
      {/* halo quente */}
      <div
        style={{
          position: "absolute",
          inset: "-18% -12%",
          background: `radial-gradient(50% 55% at 50% 50%, rgba(255,214,140,${0.35 * sweep}), transparent 72%)`,
          filter: "blur(14px)",
        }}
      />
      <div
        style={{
          fontFamily: FONTS.script,
          fontSize: size,
          lineHeight: 0.98,
          color: COLORS.goldSoft,
          textShadow: `0 3px 0 ${COLORS.goldDeep}, 0 8px 22px rgba(0,0,0,0.55), 0 0 42px rgba(247,200,96,${0.55 * sweep})`,
          whiteSpace: "nowrap",
          letterSpacing: "0.01em",
        }}
      >
        {TEXT.split("").map((ch, i) => {
          const local = (i / TEXT.length) * DURATION;
          const on = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (phase - local) / 0.28))));
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: on > 0.02 ? `rgb(${255}, ${240 - on * 20}, ${200 + on * 55})` : COLORS.goldSoft,
                textShadow:
                  on > 0.02
                    ? `0 3px 0 ${COLORS.goldDeep}, 0 8px 22px rgba(0,0,0,0.55), 0 0 ${18 + on * 34}px rgba(255,236,180,${0.5 + on * 0.5})`
                    : `0 3px 0 ${COLORS.goldDeep}, 0 8px 22px rgba(0,0,0,0.55)`,
                transform: `translateY(${-on * 4}px)`,
                opacity: ch === " " ? 1 : 1,
              }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** linha de ornamento com losango no meio */
export const Ornament: React.FC<{width: number; opacity?: number}> = ({width, opacity = 1}) => (
  <div style={{display: "flex", alignItems: "center", gap: 14, opacity}}>
    <div
      style={{
        width,
        height: 2,
        background: `linear-gradient(90deg, transparent, ${COLORS.gold}, transparent)`,
      }}
    />
    <div
      style={{
        width: 12,
        height: 12,
        background: COLORS.gold,
        transform: "rotate(45deg)",
        boxShadow: `0 0 14px ${COLORS.gold}`,
      }}
    />
    <div
      style={{
        width,
        height: 2,
        background: `linear-gradient(270deg, transparent, ${COLORS.gold}, transparent)`,
      }}
    />
  </div>
);
