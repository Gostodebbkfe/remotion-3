import { AbsoluteFill, Sequence } from "remotion";
import { usePose } from "./components/CameraController";
import { SsaaCanvas } from "./components/SsaaCanvas";
import { PALETTE } from "./theme";
import { Background6, Lighting6 } from "./scenes6/common6";
import { Set08 } from "./scenes6/Set08";

// Capa v6: o set 8 (ruínas + turistas + fantasma da cidade original) num quadro escolhido, com
// câmera fixa própria e o mesmo título/gramática da capa do v5. O quadro F é visto pelos
// componentes através de <Sequence from={-F}>: no quadro 0 da composição o frame local vale F.

const THUMB_POSE6 = { position: [10.5, 15.6, -45.8], target: [0, 3, -2] as [number, number, number], fov: 30 } as const;

const ThumbCamera6: React.FC = () => {
  usePose({ position: [...THUMB_POSE6.position], target: THUMB_POSE6.target, fov: THUMB_POSE6.fov });
  return null;
};

const FONT = "Montserrat";
const stroke = (px: number) => ({ WebkitTextStroke: `${px}px ${PALETTE.outline}`, paintOrder: "stroke fill" as const });

export const ThumbnailStill6: React.FC<{ frame: number }> = ({ frame }) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#9cc0e2" }}>
      <Background6 />
      <Sequence from={-frame} durationInFrames={frame + 1} name="set">
        <SsaaCanvas>
          <ThumbCamera6 />
          <Lighting6 />
          <Set08 />
        </SsaaCanvas>
      </Sequence>

      {/* degradê: escurece o topo (selo) e a base (título) sem esconder as ruínas */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,12,20,0.55) 0%, rgba(6,12,20,0.12) 20%, rgba(6,12,20,0) 36%, rgba(6,12,20,0) 54%, rgba(6,12,20,0.55) 68%, rgba(6,12,20,0.86) 80%, rgba(6,12,20,0.92) 100%)" }} />

      {/* selo técnico */}
      <div style={{ position: "absolute", left: 96, top: 170, display: "flex", alignItems: "center", gap: 22, padding: "16px 40px 16px 16px", borderRadius: 999, background: "rgba(10,20,32,0.86)", border: `4px solid ${PALETTE.info}`, boxShadow: "0 10px 22px rgba(0,0,0,0.35)" }}>
        <div style={{ width: 78, height: 78, borderRadius: 999, background: PALETTE.info, color: "#ffffff", fontFamily: FONT, fontWeight: 900, fontSize: 48, display: "flex", alignItems: "center", justifyContent: "center" }}>i</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 60, color: "#ffffff", letterSpacing: 0.5, whiteSpace: "nowrap", ...stroke(2) }}>2.430 M · ~1450</span>
          <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 30, color: "#ffffff", opacity: 0.92, marginTop: 2, whiteSpace: "nowrap" }}>Machu Picchu · Cusco, Peru</span>
        </div>
      </div>

      {/* título + subtítulo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1090, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.06, color: "#ffffff", textAlign: "center", letterSpacing: -1, whiteSpace: "nowrap", textShadow: "0 10px 24px rgba(0,0,0,0.45)", ...stroke(5) }}>
          COMO MACHU PICCHU
          <br />
          FOI CONSTRUÍDA
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 52, color: PALETTE.accent, whiteSpace: "nowrap", textShadow: "0 8px 18px rgba(0,0,0,0.4)", ...stroke(4) }}>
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
