import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { SKY } from "../theme";
import { clamp } from "../utils/animation";
import { DURATION, VO_START } from "../utils/timing";

// Fundo 2D atrás do diorama: céu de fim de tarde no deserto, com sol baixo, halo quente
// e vinheta. A cena 8 escurece o céu (as estrelas 3D entram nele) e a cena final
// devolve o dourado — a mudança é contínua, sem corte de cor.

const duskAt = (frame: number) => {
  // 0 = dia dourado, 1 = céu noturno do plano do alinhamento (só na cena 8)
  const start = VO_START.s8 * 30 + 30;
  const end = VO_START.s8 * 30 + 140;
  const out = VO_START.s9 * 30 - 30;
  const inNight = clamp((frame - start) / (end - start), 0, 1);
  const outNight = 1 - clamp((frame - out) / 40, 0, 1);
  return inNight * outNight;
};

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = duskAt(frame);
  const warm = SKY.high.map((c, i) => interpolateColors(t, [0, 1], [c, SKY.low[i]]));
  const night = SKY.high.map((c, i) => interpolateColors(t, [0, 1], [c, SKY.night[i]]));
  const colors = warm.map((c, i) => interpolateColors(t, [0, 0.85], [c, night[i]]));
  const sunY = 24 + t * 12;
  const sunOpacity = 0.95 - t * 0.35;
  const endFade = clamp((frame - (DURATION - 4)) / 4, 0, 1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 48%, ${colors[2]} 100%)` }} />
      {/* sol baixo, à direita (mesma direção da luz-chave 3D) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle 300px at 76% ${sunY}%, rgba(255,246,214,${0.95 * sunOpacity}) 0%, rgba(255,214,140,${0.75 * sunOpacity}) 34%, rgba(255,190,120,0) 72%)`,
        }}
      />
      {/* halo quente amplo no horizonte */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 120% 45% at 60% 78%, rgba(255,196,120,${0.42 * (1 - t * 0.5)}) 0%, rgba(255,183,110,0) 70%)`,
        }}
      />
      {/* vinheta para fechar as bordas do quadro vertical */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 62% at 50% 46%, rgba(0,0,0,0) 42%, rgba(48,24,8,0.34) 100%)" }} />
      {endFade > 0.001 ? <AbsoluteFill style={{ background: "#1a0f06", opacity: endFade }} /> : null}
    </AbsoluteFill>
  );
};
