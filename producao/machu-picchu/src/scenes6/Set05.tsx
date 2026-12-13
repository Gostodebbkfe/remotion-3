import { useMemo } from "react";
import { PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";
import { Instanced, UNIT_BOX, type Instance } from "../components/Instanced";
import { track6 } from "../data/scenesV6";
import { Ground, MAT, Walker, mat, useGFrame } from "./setlib";

// SET 5 · encaixe — "mito quatro: cola secreta": painel de muro poligonal em close (a câmera a
// 17-22 m, o muro ocupa o quadro inteiro). Blocos irregulares polidos, sem argamassa; no sismo
// (quake.on) eles "dançam" — micro-deslocamentos determinísticos — e reassentam no lugar exato
// quando stones.dance volta a zero. Dois canteiros talham pedra à frente do muro.

const ROWS = 5;
const PANEL_W = 16;
const PANEL_H = 7.5;

/** Topo do painel (soma das fiadas) — determinístico, ancora coroamento e nichos. */
const PANEL_TOP = (() => {
  let y = 0;
  for (let r = 0; r < ROWS; r++) y += (PANEL_H / ROWS) * (0.82 + rand(`bh${r}`) * 0.36);
  return y;
})();

/** Blocos do painel: pseudo-aleatórios mas determinísticos (rand com seed fixa). Na "dança" cada
    bloco desloca/gira um pouquinho (semente própria) e volta EXATAMENTE ao lugar quando dance→0. */
const useBlocks = (dance: number, built: number) =>
  useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    const K = 34; // aprox.; o pop usa a ordem de geração (fiada a fiada, bloco a bloco)
    let k = 0;
    let yBase = 0;
    for (let r = 0; r < ROWS; r++) {
      const h = (PANEL_H / ROWS) * (0.82 + rand(`bh${r}`) * 0.36);
      let x = -PANEL_W / 2;
      while (x < PANEL_W / 2 - 0.4) {
        const w = Math.min(PANEL_W / 2 - x, 2.4 + rand(`bw${k}`) * 2.2);
        const dx = dance * (rand(`dx${k}`) - 0.5) * 0.34;
        const dy = dance * (rand(`dy${k}`) - 0.5) * 0.16;
        const rot = dance * (rand(`dr${k}`) - 0.5) * 0.05;
        const pop = clamp(built * K - k, 0, 1);
        if (pop > 0.02)
        out.push({
          p: [x + w / 2 + dx, yBase + h / 2 + dy + (1 - pop) * 1.6, rand(`dz${k}`) * 0.5 - 0.25],
          s: [(w - 0.04) * (0.7 + 0.3 * pop), (h - 0.04) * pop, 2.6 + rand(`dd${k}`) * 0.7],
          r: [0, (rand(`ry2${k}`) - 0.5) * 0.02, rot + (rand(`rz2${k}`) - 0.5) * 0.012],
          c: [PALETTE.granite, PALETTE.stone, PALETTE.stoneShade, PALETTE.granite][k % 4],
        });
        x += w;
        k++;
      }
      yBase += h;
    }
    return out;
  }, [dance, built]);

export const Set05: React.FC = () => {
  const frame = useGFrame(4);
  const quake = clamp(track6("quake.on", frame, 0), 0, 1);
  const dance = clamp(track6("stones.dance", frame, 0), 0, 1) * quake;
  // bloco por bloco: o painel sobe fiada a fiada no começo da cena (ajuste do usuário v6.7)
  const built = clamp((frame - 1511) / 110, 0, 1);
  const blocks = useBlocks(dance, built);
  const placing = blocks.length ? blocks[Math.max(0, blocks.length - 1)] : null;
  const shake = quake > 0.01 ? Math.sin(frame * 1.4) * 0.05 * quake : 0;

  return (
    <group position={[shake, 0, 0]}>
      <Ground r={26} skirt={16} top={MAT.path} />
      {/* painel de muro poligonal */}
      <Instanced items={blocks} geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow />
      {/* topo do muro + nicho trapezoidal (marca inca) — só quando o painel fecha,
          senão a coroação flutua sobre as fiadas que ainda não subiram (ajuste v6.7) */}
      {built > 0.98 ? (
        <group>
          <mesh geometry={UNIT_BOX} material={mat(PALETTE.stoneShade)} position={[0, PANEL_TOP + 0.35, 0]} scale={[PANEL_W + 1.2, 0.7, 3.2]} castShadow />
          <mesh geometry={UNIT_BOX} material={mat("#3d362c")} position={[-4.6, PANEL_TOP * 0.6, 1.45]} scale={[1.1, 1.7, 0.3]} />
          <mesh geometry={UNIT_BOX} material={mat("#3d362c")} position={[4.6, PANEL_TOP * 0.6, 1.45]} scale={[1.1, 1.7, 0.3]} />
        </group>
      ) : null}
      {/* canteiros: dois trabalhadores talhando um bloco no chão */}
      <mesh geometry={UNIT_BOX} material={MAT.granite} position={[-4, 0.6, 6]} scale={[3, 1.2, 1.8]} castShadow />
      <Walker pts={[[-6.4, 0, 6.6], [-6.4, 0, 6.6]]} u={0} color="#5d3a2a" mode="hammer" ph={0.15} moving={1} rate={1.7} />
      <Walker pts={[[-1.6, 0, 6.6], [-1.6, 0, 6.6]]} u={0} color="#7a4a22" mode="hammer" ph={0.55} moving={1} rate={1.7} />
      {/* o assentador: acompanha o último bloco colocado, fiada por fiada */}
      {placing && built < 0.999 ? (
        <Walker pts={[[ (placing.p as number[])[0], 0, (placing.p as number[])[2] + 2.2], [(placing.p as number[])[0], 0, (placing.p as number[])[2] + 2.2]]} u={0} color="#96492f" mode="hammer" ph={0.35} moving={1} rate={2.1} />
      ) : null}
      {/* lascas no piso */}
      <Instanced
        items={Array.from({ length: 10 }, (_, i) => ({ p: [-6 + rand(`kx${i}`) * 5, 0.1, 4.6 + rand(`kz${i}`) * 3.4], s: [0.4, 0.2, 0.34], r: [0, rand(`kr${i}`) * 3, 0], c: PALETTE.chips }))}
        geometry={UNIT_BOX}
        material={mat("#ffffff")}
        color={null}
      />
    </group>
  );
};
