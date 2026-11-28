import { AbsoluteFill, random } from "remotion";
import { SKY } from "../theme";

// Fundo do espaço: degradê azul-noite + estrelas determinísticas (função pura da semente).
// Fica atrás do canvas 3D; a cena 3D tem fundo transparente quando possível — aqui garantimos
// o look por baixo mesmo que o WebGL pinte preto.

const STARS = new Array(110).fill(0).map((_, i) => ({
  x: random(`sx-${i}`) * 100,
  y: random(`sy-${i}`) * 100,
  r: 0.9 + random(`sr-${i}`) * 2.2,
  o: 0.25 + random(`so-${i}`) * 0.6,
  tw: random(`st-${i}`) * Math.PI * 2,
}));

export const Background: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(120% 90% at 50% 8%, ${SKY.top} 0%, #070d22 55%, ${SKY.bottom} 100%)` }}>
    <AbsoluteFill>
      {STARS.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.r * 2,
            height: s.r * 2,
            borderRadius: "50%",
            background: "#ffffff",
            opacity: s.o,
            boxShadow: `0 0 ${s.r * 3}px rgba(180, 220, 255, 0.8)`,
          }}
        />
      ))}
    </AbsoluteFill>
    {/* vinheta suave para dar profundidade */}
    <AbsoluteFill style={{ background: "radial-gradient(80% 60% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
  </AbsoluteFill>
);
