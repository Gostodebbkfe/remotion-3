import React from "react";
import {COLORS} from "../theme";

/** lápis de carvão que escreve e risca a lista */
export const Pencil: React.FC<{
  x: number;
  y: number;
  length: number;
  angle: number;
  opacity?: number;
}> = ({x, y, length, angle, opacity = 1}) => {
  const w = length * 0.11;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: length,
        height: w,
        transform: `rotate(${angle}deg)`,
        transformOrigin: "0% 50%",
        opacity,
        filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.45))",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: length * 0.78,
          height: w,
          borderRadius: `${w * 0.12}px ${w * 0.12}px ${w * 0.12}px ${w * 0.12}px`,
          background: "linear-gradient(180deg, #E3A93F 0%, #C98A24 45%, #9C6413 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: length * 0.78,
          top: 0,
          width: length * 0.06,
          height: w,
          background: "linear-gradient(180deg, #D8DEE6, #8F99A6)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: length * 0.84,
          top: 0,
          width: length * 0.16,
          height: w,
          clipPath: "polygon(0 0, 100% 50%, 0 100%)",
          background: "linear-gradient(180deg, #3a3a3a, #111)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: length * 0.1,
          height: w,
          borderRadius: w * 0.5,
          background: COLORS.red,
        }}
      />
    </div>
  );
};
