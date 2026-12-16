import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { SKY } from "../theme";
import { clamp, rand } from "../utils/animation";

// Fundo noturno em degradê dirigido pela trilha `space.bg` (0 = rua, 0.45 = gancho 30s, 1 = espaço)
// com camada sutil de nebulosa e estrelas 2D distantes determinísticas para profundidade rica.

const BG_STARS = Array.from({ length: 75 }, (_, i) => ({
  x: rand(`bgs-x-${i}`) * 100,
  y: rand(`bgs-y-${i}`) * 78,
  r: 1.2 + rand(`bgs-r-${i}`) * 2.2,
  phase: rand(`bgs-p-${i}`) * Math.PI * 2,
  speed: 0.04 + rand(`bgs-s-${i}`) * 0.06,
  tint: i % 5 === 0 ? "#ffe9b5" : i % 3 === 0 ? "#cce8ff" : "#ffffff",
}));

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const bg = clamp(track("space.bg", frame, 0), 0, 1);

  const c = [0, 1, 2].map((i) =>
    bg <= 0.45
      ? interpolateColors(bg, [0, 0.45], [SKY.night[i], SKY.hook30[i]])
      : interpolateColors(bg, [0.45, 1], [SKY.hook30[i], SKY.space[i]]),
  );

  // Horizonte urbano suave some no espaço
  const horizonGlow = clamp(1 - bg * 1.4, 0, 1);
  // Nebulosa azul-violeta aparece no espaço e no gancho dos 30s
  const nebulaOp = clamp((bg - 0.15) * 0.55, 0, 0.42);
  const starBoost = 0.42 + bg * 0.58;

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${c[0]} 0%, ${c[1]} 52%, ${c[2]} 100%)` }} />
      {horizonGlow > 0.01 ? (
        <AbsoluteFill
          style={{
            opacity: horizonGlow,
            background:
              "radial-gradient(ellipse 90% 42% at 50% 68%, rgba(72, 118, 178, 0.28) 0%, rgba(25, 50, 92, 0.08) 55%, rgba(0,0,0,0) 100%)",
          }}
        />
      ) : null}
      {nebulaOp > 0.01 ? (
        <AbsoluteFill
          style={{
            opacity: nebulaOp,
            background:
              "radial-gradient(ellipse 75% 45% at 28% 34%, rgba(64, 132, 245, 0.26) 0%, rgba(0,0,0,0) 65%), radial-gradient(ellipse 68% 42% at 74% 62%, rgba(139, 92, 246, 0.22) 0%, rgba(0,0,0,0) 65%)",
          }}
        />
      ) : null}
      <svg
        width="1080"
        height="1920"
        viewBox="0 0 100 177.78"
        preserveAspectRatio="none"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
      >
        {BG_STARS.map((st, idx) => {
          const twinkle = 0.55 + 0.45 * Math.sin(frame * st.speed + st.phase);
          return (
            <circle
              key={idx}
              cx={st.x}
              cy={st.y * 1.7778}
              r={st.r * 0.095}
              fill={st.tint}
              opacity={starBoost * twinkle}
            />
          );
        })}
      </svg>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 88% 66% at 50% 46%, rgba(255,255,255,0.04) 0%, rgba(0,0,0,0) 58%, rgba(2,6,16,0.48) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
