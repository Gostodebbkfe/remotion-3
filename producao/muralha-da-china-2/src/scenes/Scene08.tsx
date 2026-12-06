import { PALETTE, SAFE } from "../theme";
import { KmBar } from "./Scene01";
import { useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 8 · fecho: plano geral com névoa leve; em "8.850 quilômetros" a régua desenha a muralha Ming (Hushan →
// Jiayuguan) e, em "21 mil", a segunda linha (todas as dinastias); em "Agora você sabe" o brilho dourado e o fade.

const W = 1080;

export const FechoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { at, frame } = useSceneClock(scene);
    const ruler = clamp(track("ruler.reveal", frame, 0), 0, 1);
    const glow = clamp(track("final.glow", frame, 0), 0, 1);
    const total = clamp((frame - (at(11) + 2)) / 26, 0, 1);
    const x = SAFE.side + 40;
    const width = W - 2 * x;
    return (
      <>
        <KmBar x={x} y={880} width={width} progress={ruler} color={PALETTE.info} label="8.850 km" sub="só na dinastia Ming, de Hushan a Jiayuguan" ticks={18} />
        <KmBar x={x} y={1090} width={width} progress={total} color={PALETTE.warning} label="21.196 km" sub="todas as dinastias, em dois mil anos" ticks={21} />
        {glow > 0.002 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 760, opacity: glow * 0.7, background: "radial-gradient(ellipse 60% 55% at 50% 40%, rgba(248,200,21,0.5) 0%, rgba(248,200,21,0) 70%)", pointerEvents: "none" }} />
        ) : null}
      </>
    );
  },
};
