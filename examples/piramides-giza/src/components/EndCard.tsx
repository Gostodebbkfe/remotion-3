import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT, PALETTE, SAFE } from "../theme";
import { DURATION } from "../utils/timing";
import { clamp } from "../utils/animation";
import { TechnicalBadge } from "./TechnicalBadge";

// Fecho: o quadro escurece e o texto da tese fica sobre o preto — em vez do fade antigo de
// 4 frames (0,13 s) que engolia o último badge junto com a imagem, sem dar tempo de ler.
// Renderizado DEPOIS do FadeOut, então sobrevive ao escurecimento (é o "título final").

const START = DURATION - 82; // 87,3 s — entra junto com a última frase
const SIGN_START = DURATION - 52;

export const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < START) return null;
  const enter = spring({ frame: frame - START, fps, config: { damping: 12, stiffness: 120, mass: 0.8 } });
  const sign = clamp((frame - SIGN_START) / 14, 0, 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: SAFE.badgeTop, display: "flex", justifyContent: "center" }}>
        <TechnicalBadge text="4.500 ANOS DE PÉ" subtitle="A maior pirâmide da história" variant="positive" size="large" enter={enter} exit={0} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: SAFE.badgeTop + 168,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          opacity: sign,
          translate: `0px ${interpolate(sign, [0, 1], [10, 0])}px`,
        }}
      >
        <div style={{ width: 96, height: 5, borderRadius: 3, background: PALETTE.gold, opacity: 0.85 }} />
        <span
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 34,
            letterSpacing: 6,
            color: "#f3e6cf",
            textTransform: "uppercase",
          }}
        >
          Gizé · Egito · ~2.565 a.C.
        </span>
      </div>
    </AbsoluteFill>
  );
};
