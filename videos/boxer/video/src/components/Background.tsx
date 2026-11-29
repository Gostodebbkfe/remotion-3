import { AbsoluteFill, random } from "remotion";
import { SKY } from "../theme";

// Fundo de estúdio: degradê frio, "piso" sugerido por uma faixa mais escura e partículas de
// poeira metálica determinísticas. Fica atrás do canvas 3D (que é transparente).

const DUST = new Array(70).fill(0).map((_, i) => ({
  x: random(`bx-${i}`) * 100,
  y: random(`by-${i}`) * 100,
  r: 0.8 + random(`br-${i}`) * 1.9,
  o: 0.12 + random(`bo-${i}`) * 0.35,
}));

export const Background: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 85% at 50% 6%, ${SKY.top} 0%, #0a1220 52%, ${SKY.bottom} 100%)` }}>
    {DUST.map((d, i) => (
      <div
        key={i}
        style={{
          position: "absolute",
          left: `${d.x}%`,
          top: `${d.y}%`,
          width: d.r * 2,
          height: d.r * 2,
          borderRadius: "50%",
          background: "#cfe4ff",
          opacity: d.o,
        }}
      />
    ))}
    {/* vinheta */}
    <AbsoluteFill style={{ background: "radial-gradient(78% 60% at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)" }} />
  </AbsoluteFill>
);
