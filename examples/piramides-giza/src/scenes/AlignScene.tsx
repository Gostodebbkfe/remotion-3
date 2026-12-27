import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { FONT, PALETTE } from "../theme";
import { clamp } from "../utils/animation";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 8: rosa dos ventos 2D (norte verdadeiro) + rótulo da água de nível.

export const AlignScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pose = usePose();
  const water = interpolate(frame, [wordLocal("s8", 4), wordLocal("s8", 4) + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const north = interpolate(frame, [wordLocal("s8", 11), wordLocal("s8", 11) + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const spin = interpolate(frame, [0, 90], [0.6, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <WorldLabel pose={pose} point={[3.2, 0.35, 3.25]} text="água parada = nível" appear={water} accent={PALETTE.teal} size={30} offset={[-190, -120]} />
      <div
        style={{
          position: "absolute",
          right: 54,
          top: 300,
          width: 150,
          height: 150,
          opacity: clamp(north, 0, 1),
          scale: String(spin),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ position: "absolute", width: 140, height: 140, borderRadius: 70, border: `5px solid ${PALETTE.teal}`, opacity: 0.5 }} />
        <div style={{ position: "absolute", width: 5, height: 120, background: PALETTE.teal, borderRadius: 3 }} />
        <div style={{ position: "absolute", width: 120, height: 5, background: PALETTE.teal, borderRadius: 3, opacity: 0.5 }} />
        <div style={{ position: "absolute", top: -34, fontFamily: FONT, fontWeight: 900, fontSize: 52, color: "#ffffff", WebkitTextStroke: `10px ${PALETTE.outline}`, paintOrder: "stroke fill" }}>N</div>
      </div>
      {fps ? null : null}
    </>
  );
};
