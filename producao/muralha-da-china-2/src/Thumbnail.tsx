import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { Atmosphere } from "./components/Atmosphere";
import { Background } from "./components/Background";
import { CameraController } from "./components/CameraController";
import { Lighting } from "./components/Lighting";
import { World } from "./components/World";
import { CAMERA, PALETTE } from "./theme";

// Thumbnail (capa) do Short: o diorama 3D num quadro escolhido (mesmo mundo, mesma câmera do plano — sem legendas,
// sem badges) + título na mesma tipografia do vídeo (Montserrat 900, contorno escuro) e o selo de assinatura da série.
// O quadro F é visto pelos componentes através de <Sequence from={-F} durationInFrames={F+1}>: no quadro 0 da composição
// o frame local dentro dela vale F (a sequência precisa cobrir o quadro 0, senão nada é desenhado).

const FONT = "Montserrat";
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px ${PALETTE.outline}`, paintOrder: "stroke fill" as const });

export const ThumbnailStill: React.FC<{ frame: number }> = ({ frame }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: "#9cc0e2" }}>
      <Sequence from={-frame} durationInFrames={frame + 1} name="mundo">
        <Background />
        <ThreeCanvas width={width} height={height} gl={{ antialias: true }} shadows="percentage" flat camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far, position: [8, 6, 30] }}>
          <CameraController />
          <Lighting />
          <World />
        </ThreeCanvas>
        <Atmosphere />
      </Sequence>

      {/* degradê: escurece o topo (selo) e a metade de baixo (título) sem esconder o portão e a turma */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,12,20,0.55) 0%, rgba(6,12,20,0.12) 18%, rgba(6,12,20,0) 34%, rgba(6,12,20,0.10) 44%, rgba(6,12,20,0.62) 60%, rgba(6,12,20,0.86) 76%, rgba(6,12,20,0.92) 100%)" }} />

      {/* selo técnico (mesma gramática dos badges do vídeo): a cifra-chave */}
      <div style={{ position: "absolute", left: 96, top: 300, display: "flex", alignItems: "center", gap: 22, padding: "18px 40px 18px 18px", borderRadius: 999, background: "rgba(10,20,32,0.86)", border: `4px solid ${PALETTE.warning}`, boxShadow: "0 10px 22px rgba(0,0,0,0.35)" }}>
        <div style={{ width: 78, height: 78, borderRadius: 999, background: PALETTE.warning, color: "#1a1407", fontFamily: FONT, fontWeight: 900, fontSize: 54, display: "flex", alignItems: "center", justifyContent: "center" }}>!</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, color: "#ffffff", letterSpacing: 0.5, ...stroke(2) }}>21.196 KM</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 34, color: "#ffffff", opacity: 0.92, marginTop: 2 }}>de muro · mais de 2.000 anos de obra</span>
        </div>
      </div>

      {/* título + subtítulo em bloco único (flex) para nunca sobrepor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1080, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.06, color: "#ffffff", textAlign: "center", letterSpacing: -1, whiteSpace: "nowrap", textShadow: "0 10px 24px rgba(0,0,0,0.45)", ...stroke(5) }}>
          COMO A MURALHA
          <br />
          DA CHINA FOI
          <br />
          CONSTRUÍDA
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, color: PALETTE.accent, whiteSpace: "nowrap", textShadow: "0 8px 18px rgba(0,0,0,0.4)", ...stroke(4) }}>
          — e por que ela existiu
        </div>
      </div>

      {/* assinatura da série */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1545, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "14px 36px", borderRadius: 999, background: "rgba(10,20,32,0.86)", border: `3px solid ${PALETTE.positive}`, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#ffffff", letterSpacing: 1.5, boxShadow: "0 10px 22px rgba(0,0,0,0.35)" }}>
          AGORA VOCÊ SABE
        </div>
      </div>
    </AbsoluteFill>
  );
};
