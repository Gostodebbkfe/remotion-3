import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { SKY } from "../theme";
import { nightAt } from "../utils/sky";

// Fundo 2D atrás do diorama: céu de fim de tarde no deserto, com sol baixo, halo quente
// e vinheta. A cena 8 escurece o céu (as estrelas 3D entram nele) e a cena final
// devolve o dourado — a mudança é contínua, sem corte de cor.
//
// DIREÇÃO: o "sol" era um radial-gradient de 300 px de raio, inteiramente bege e sem
// núcleo — na tela lia como dedo na lente (e caía atrás de badges e do ápice branco).
// Agora são três camadas: disco pequeno e luminoso, coroa de 190 px e brilho largo de
// horizonte. O escurecimento final passou a ser responsabilidade só do FadeOut
// (MainSequence), que cobre também o 3D e as legendas.

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const t = nightAt(frame);
  const warm = SKY.high.map((c, i) => interpolateColors(t, [0, 1], [c, SKY.low[i]]));
  const night = SKY.high.map((c, i) => interpolateColors(t, [0, 1], [c, SKY.night[i]]));
  const colors = warm.map((c, i) => interpolateColors(t, [0, 0.85], [c, night[i]]));
  const sunY = 26 + t * 16;
  const sun = 0.92 - t * 0.55;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${colors[0]} 0%, ${colors[1]} 50%, ${colors[2]} 100%)` }} />
      {/* brilho largo de fim de tarde no horizonte (atmosfera, sem forma definida) */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 130% 40% at 62% 76%, rgba(255,190,112,${0.46 * (1 - t * 0.55)}) 0%, rgba(255,176,104,0) 72%)`,
        }}
      />
      {/* coroa do sol: 190 px, quente, ainda difusa */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle 190px at 76% ${sunY}%, rgba(255,226,164,${0.55 * sun}) 0%, rgba(255,206,132,${0.22 * sun}) 52%, rgba(255,190,120,0) 78%)`,
        }}
      />
      {/* disco solar: pequeno e luminoso — é o que dá a direção da luz-chave */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle 74px at 76% ${sunY}%, rgba(255,252,238,${0.95 * sun}) 0%, rgba(255,246,214,${0.9 * sun}) 46%, rgba(255,232,182,${0.35 * sun}) 74%, rgba(255,226,170,0) 100%)`,
        }}
      />
      {/* vinheta para fechar as bordas do quadro vertical */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 62% at 50% 46%, rgba(0,0,0,0) 42%, rgba(48,24,8,0.34) 100%)" }} />
    </AbsoluteFill>
  );
};
