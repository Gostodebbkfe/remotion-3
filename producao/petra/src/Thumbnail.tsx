import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, useVideoConfig } from "remotion";
import { Atmosphere } from "./components/Atmosphere";
import { Background } from "./components/Background";
import { usePose } from "./components/CameraController";
import { Lighting } from "./components/Lighting";
import { World } from "./components/World";
import { CAMERA, PALETTE } from "./theme";

// Capa (thumbnail) do Short: o diorama 3D num quadro escolhido (mesmo mundo e mesmas trilhas do plano no quadro F, mas
// com uma câmera fixa própria — o Tesouro de frente, de baixo, ocupando a metade de cima; sem legendas, sem badges) +
// título na tipografia do vídeo (Montserrat 900, contorno escuro) e o selo de assinatura da série.
const THUMB_POSE = { position: [216, 6, 2], target: [60, 21, -20], fov: CAMERA.fov } as const; // 157 m: a fachada inteira (0–47 m, com a urna) cabe na altura do quadro
const ThumbCamera: React.FC = () => {
  usePose({ position: [...THUMB_POSE.position], target: [...THUMB_POSE.target], fov: THUMB_POSE.fov });
  return null;
};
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
          <ThumbCamera />
          <Lighting />
          <World />
        </ThreeCanvas>
        <Atmosphere />
      </Sequence>

      {/* degradê: escurece o topo (selo) e a base (título) sem esconder o Tesouro */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,12,20,0.55) 0%, rgba(6,12,20,0.12) 20%, rgba(6,12,20,0) 36%, rgba(6,12,20,0) 54%, rgba(6,12,20,0.55) 68%, rgba(6,12,20,0.86) 80%, rgba(6,12,20,0.92) 100%)" }} />

      {/* selo técnico (mesma gramática dos badges do vídeo): a cifra-chave */}
      <div style={{ position: "absolute", left: 96, top: 170, display: "flex", alignItems: "center", gap: 22, padding: "16px 40px 16px 16px", borderRadius: 999, background: "rgba(10,20,32,0.86)", border: `4px solid ${PALETTE.info}`, boxShadow: "0 10px 22px rgba(0,0,0,0.35)" }}>
        <div style={{ width: 78, height: 78, borderRadius: 999, background: PALETTE.info, color: "#ffffff", fontFamily: FONT, fontWeight: 900, fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>i</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#ffffff", letterSpacing: 0.5, whiteSpace: "nowrap", ...stroke(2) }}>39 M · SÉC. I</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: "#ffffff", opacity: 0.92, marginTop: 2, whiteSpace: "nowrap" }}>Al-Khazneh (o Tesouro) · Jordânia</span>
        </div>
      </div>

      {/* título + subtítulo em bloco único (flex) para nunca sobrepor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.06, color: "#ffffff", textAlign: "center", letterSpacing: -1, whiteSpace: "nowrap", textShadow: "0 10px 24px rgba(0,0,0,0.45)", ...stroke(5) }}>
          COMO PETRA FOI
          <br />
          CONSTRUÍDA
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 56, color: PALETTE.accent, whiteSpace: "nowrap", textShadow: "0 8px 18px rgba(0,0,0,0.4)", ...stroke(4) }}>
          — e por que ela ainda está de pé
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
