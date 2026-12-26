import type React from "react";
import { useCurrentFrame } from "remotion";
import { FONT } from "../fonts";
import { PALETTE } from "../theme";
import { clamp, easeOut, sec } from "../timeline";

export type CaptionDef = { from: number; to: number; lines: string[]; hl?: string[] };

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Legenda em blocos curtos, centralizada em y ≈ 1418 px (área segura de Shorts). */
export const Caption: React.FC<{ def: CaptionDef }> = ({ def }) => {
  const frame = useCurrentFrame();
  const start = sec(def.from);
  const end = sec(def.to);
  if (frame < start || frame >= end) return null;
  const inP = clamp((frame - start) / 8);
  const outP = clamp((end - frame) / 6);
  const opacity = Math.min(inP, outP);
  const slide = (1 - easeOut(inP)) * 26;
  const hl = new Set((def.hl ?? []).map(norm));
  return (
    <div
      style={{
        position: "absolute",
        left: 90,
        width: 900,
        top: 1418,
        transform: `translateY(calc(-50% + ${slide}px))`,
        opacity,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 64,
        lineHeight: 1.16,
        color: "#ffffff",
        WebkitTextStroke: "14px #1b120c",
        paintOrder: "stroke fill",
        textShadow: "0 8px 0 rgba(0,0,0,0.35)",
      }}
    >
      {def.lines.map((line, i) => (
        <div key={i}>
          {line.split(" ").map((w, j) => (
            <span key={j} style={{ color: hl.has(norm(w)) ? PALETTE.warning : "#ffffff" }}>
              {j > 0 ? " " : ""}
              {w}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
};

