import React from "react";
import {COLORS, FONTS, TEXT} from "../theme";
import {fade, mix, pop} from "../utils/anim";

/** legenda elegante: chamada curta + frase em serifada itálica */
export const Caption: React.FC<{
  frame: number;
  fps: number;
  kicker: string;
  text: string;
  /** frames em que aparece some */
  inAt?: number;
  outAt: number;
  color?: string;
}> = ({frame, fps, kicker, text, inAt = 6, outAt, color = COLORS.gold}) => {
  const visible = fade(frame, inAt, outAt, 10, 10);
  if (visible <= 0.001) {
    return null;
  }
  const kickerSpring = pop(frame, fps, inAt, {damping: 13, stiffness: 130});
  const textSpring = pop(frame, fps, inAt + 6, {damping: 14, stiffness: 120});

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: TEXT.captionY,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        opacity: visible,
        transform: `translateY(${mix(24, 0, textSpring)}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          opacity: kickerSpring,
          transform: `scale(${mix(0.9, 1, kickerSpring)})`,
        }}
      >
        <span style={{width: 34, height: 2, background: color, opacity: 0.7}} />
        <span
          style={{
            fontFamily: FONTS.heavy,
            fontWeight: 700,
            fontSize: 26,
            letterSpacing: "0.28em",
            color,
            textTransform: "uppercase",
          }}
        >
          {kicker}
        </span>
        <span style={{width: 34, height: 2, background: color, opacity: 0.7}} />
      </div>
      <div
        style={{
          fontFamily: FONTS.serif,
          fontStyle: "italic",
          fontWeight: 500,
          fontSize: 58,
          lineHeight: 1.16,
          color: COLORS.cream,
          textAlign: "center",
          maxWidth: 900,
          textShadow: "0 2px 0 rgba(0,0,0,0.35), 0 12px 30px rgba(0,0,0,0.75)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
