import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { SKY } from "../theme";
import { clamp } from "../utils/animation";
import { cameraPoseAt } from "./CameraController";
import { track } from "../data/scenes";

// Fundo atrás do diorama: céu de fim de tarde com a câmera acima do sol, azul profundo quando ela mergulha
// (ou fica de cabeça para baixo no corte), e céu noturno (trilha night.amount) nas cenas 7–8, com estrelas
// e o brilho quente da cidade no horizonte.
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const camY = cameraPoseAt(frame).position[1];
  const t = clamp((1.2 - camY) / 4.2, 0, 1);
  const night = clamp(track("night.amount", frame), 0, 1);
  const c = SKY.surface.map((top, i) => interpolateColors(t, [0, 1], [top, SKY.underground[i]]));
  const nightCol = c.map((col, i) => interpolateColors(night, [0, 1], [col, SKY.night[i]]));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${nightCol[0]} 0%, ${nightCol[1]} 52%, ${nightCol[2]} 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 48%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 55%, rgba(4,10,22,0.32) 100%)" }} />
      {/* brilho da cidade no horizonte, só de noite */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 22% at 50% 66%, rgba(255,170,80,0.28) 0%, rgba(255,170,80,0) 100%)", opacity: night }} />
      {/* estrelas */}
      <AbsoluteFill style={{ opacity: night * 0.9, backgroundImage: "radial-gradient(1.5px 1.5px at 12% 8%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 28% 18%, #fff 60%, transparent 100%), radial-gradient(2px 2px at 44% 6%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 63% 14%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 78% 9%, #fff 60%, transparent 100%), radial-gradient(2px 2px at 90% 20%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 18% 28%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 52% 26%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 86% 34%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 6% 40%, #fff 60%, transparent 100%), radial-gradient(2px 2px at 36% 36%, #fff 60%, transparent 100%), radial-gradient(1.5px 1.5px at 70% 42%, #fff 60%, transparent 100%)" }} />
    </AbsoluteFill>
  );
};
