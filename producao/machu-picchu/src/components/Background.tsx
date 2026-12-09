import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { PALETTE, SKY } from "../theme";
import { clamp } from "../utils/animation";
import { track } from "../data/scenes";

// Fundo atrás do diorama (canvas transparente): céu do deserto — dia claro ↔ noite de lua pela trilha
// night.amount (cena 7); tempestade de inverno pela trilha storm.amount (cena 3); estrelas e a lua só de noite.
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const night = clamp(track("night.amount", frame), 0, 1);
  const storm = clamp(track("storm.amount", frame, 0), 0, 1);
  const day = SKY.surface.map((col, i) => interpolateColors(storm, [0, 1], [col, SKY.storm[i]]));
  const nightCol = day.map((col, i) => interpolateColors(night, [0, 1], [col, SKY.night[i]]));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${nightCol[0]} 0%, ${nightCol[1]} 52%, ${nightCol[2]} 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 48%, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0) 55%, rgba(4,10,22,0.28) 100%)" }} />
      {/* estrelas */}
      <AbsoluteFill style={{ opacity: night * 0.9, backgroundImage: "radial-gradient(1.5px 1.5px at 12% 8%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 28% 18%, #fff 60%, transparent 100%), radial-gradient(2px 2px at 44% 6%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 63% 14%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 78% 9%, #fff 60%, transparent 100%), radial-gradient(2px 2px at 90% 20%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 18% 28%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 52% 26%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 86% 34%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 6% 40%, #fff 60%, transparent 100%), radial-gradient(2px 2px at 36% 36%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 70% 42%, #fff 60%, transparent 100%), radial-gradient(1.2px 1.2px at 8% 14%, #fff 60%, transparent 100%), radial-gradient(1.2px 1.2px at 96% 6%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 60% 4%, #fff 60%, transparent 100%), radial-gradient(1.2px 1.2px at 22% 4%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 74% 28%, #fff 60%, transparent 100%), radial-gradient(1.2px 1.2px at 40% 20%, #fff 60%, transparent 100%), radial-gradient(1.2px 1.2px at 94% 40%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 14% 46%, #fff 60%, transparent 100%)" }} />
      {/* lua crescente com halo, alto à direita */}
      <AbsoluteFill style={{ opacity: night, background: "radial-gradient(circle at 76% 15%, rgba(243,240,220,0.28) 0%, rgba(243,240,220,0.10) 7%, rgba(243,240,220,0) 16%)" }} />
      <div style={{ position: "absolute", left: 762, top: 246, width: 86, height: 86, borderRadius: 43, background: PALETTE.moon, opacity: night, boxShadow: "0 0 40px rgba(243,240,220,0.35)" }} />
      <div style={{ position: "absolute", left: 744, top: 236, width: 86, height: 86, borderRadius: 43, background: SKY.night[0], opacity: night }} />
      {/* brilho quente no horizonte (areia iluminada), só de noite */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 18% at 62% 58%, rgba(255,150,70,0.14) 0%, rgba(255,150,70,0) 100%)", opacity: night }} />
    </AbsoluteFill>
  );
};
