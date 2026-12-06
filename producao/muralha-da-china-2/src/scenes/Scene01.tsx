import { PALETTE, SAFE } from "../theme";
import { ScreenTitle, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 1 · gancho (v2): plano geral de dia → dolly-in pela crista. Em "vinte e um mil quilômetros" a régua 2D
// desenha 21.196 km (todas as dinastias); em "Por quê? E como?" as duas perguntas ficam em tela.

const W = 1080;
const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };

/** Régua horizontal esquemática (comprimentos em km) — reutilizada na cena 8 com duas linhas. */
export const KmBar: React.FC<{ x: number; y: number; width: number; progress: number; color: string; label: string; sub: string; ticks?: number }> = ({ x, y, width, progress, color, label, sub, ticks = 20 }) => {
  if (progress <= 0.002) return null;
  const p = clamp(progress, 0, 1);
  return (
    <div style={{ position: "absolute", left: x, top: y, width, opacity: Math.min(1, p * 1.6), pointerEvents: "none" }}>
      <div style={{ position: "relative", height: 12, borderRadius: 6, background: "rgba(255,255,255,0.22)", boxShadow: `0 0 0 3px ${PALETTE.outline}` }}>
        <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, borderRadius: 6, background: color }} />
        {Array.from({ length: ticks + 1 }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: `${(i / ticks) * 100}%`, top: -9, width: 4, height: i % 5 === 0 ? 30 : 16, translate: "-50% 0px", background: "#ffffff", boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 20, marginTop: 16 }}>
        <span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, lineHeight: 1, color, ...stroke }}>{label}</span>
        <span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 24, lineHeight: 1.15, color: "#ffffff", textAlign: "right", maxWidth: 380, ...stroke }}>{sub}</span>
      </div>
    </div>
  );
};

export const PerguntaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { at, vis, frame } = useSceneClock(scene);
    const ruler = clamp(track("ruler.reveal", frame, 0), 0, 1);
    const x = SAFE.side + 40;
    const width = W - 2 * x;
    return (
      <>
        <KmBar x={x} y={1040} width={width} progress={ruler} color={PALETTE.info} label="21.196 km" sub="de muralhas, somando todas as dinastias" />
        <ScreenTitle appear={vis(at(17) - 2, undefined, 6, 10)} text="POR QUÊ?  E COMO?" y={420} color={PALETTE.warning} sub="as duas perguntas deste vídeo" />
      </>
    );
  },
};
