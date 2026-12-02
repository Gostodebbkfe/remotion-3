import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { SKY } from "../theme";
import { clamp } from "../utils/animation";

// Fundo atmosférico reativo às trilhas do vídeo:
// céu diurno carioca -> sol intenso âmbar -> tempestade elétrica -> entardecer dourado.
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const heat = clamp(track("heat.stress", frame, 0), 0, 1);
  const storm = clamp(track("sky.storm", frame, 0), 0, 1);
  const golden = clamp(track("sun.goldenHour", frame, 0), 0, 1);
  const boltFlash = Math.max(track("bolt1.flash", frame, 0), track("bolt2.conduct", frame, 0) > 0.02 && track("bolt2.conduct", frame, 0) < 0.25 ? 0.55 : 0);

  const stops = [0, 1, 2].map((i) => {
    let col: string = SKY.day[i];
    if (heat > 0.001) col = interpolateColors(heat, [0, 1], [col, SKY.heat[i]]);
    if (storm > 0.001) col = interpolateColors(storm, [0, 1], [col, SKY.storm[i]]);
    if (golden > 0.001) col = interpolateColors(golden, [0, 1], [col, SKY.golden[i]]);
    return col;
  });

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${stops[0]} 0%, ${stops[1]} 54%, ${stops[2]} 100%)` }} />
      {boltFlash > 0.01 ? (
        <AbsoluteFill style={{ background: `rgba(185, 240, 255, ${(boltFlash * 0.28).toFixed(3)})` }} />
      ) : null}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 88% 64% at 50% 48%, rgba(255,255,255,0.08) 0%, rgba(0,0,0,0) 58%, rgba(4,10,22,0.34) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
