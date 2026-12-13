import { useMemo } from "react";
import { PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";
import { Instanced, UNIT_BOX, type Instance } from "../components/Instanced";
import { track6 } from "../data/scenesV6";
import { Ground, Houses, Llama, MAT, RidgeBackdrop, Trees, Walker, mat, useGFrame, walkPoint } from "./setlib";
import { CITY_HOUSES, lowWalls } from "./Set01";

// SET 7 · floresta — "mito seis: acaso": a mesma cidade do set 1, agora como ruínas sem telhados,
// vista no momento em que o império a esvazia DE PROPÓSITO (~1550). A coluna de moradores desce
// pelo caminho norte e desaparece na borda do set (people.leave, ~9 s — nunca em 1,8 s); a
// tempestade passa (storm), os telhados caem (roofs.out) e a floresta de nuvem cobre tudo
// (trees.on). A câmera só se afasta um pouco e sobe (52→58 m): nada sai do quadro.

const EXIT_PATH = [
  [1.5, 0, 4],
  [0, 0, 9],
  [-2, 0, 14],
  [-3, -3.2, 18],
] as [number, number, number][];

const PONCHO = ["#8f3b2c", "#a3562b", "#7a4a22", "#5d3a2a", "#96492f", "#6d4028", "#8f3b2c", "#a3562b", "#7a4a22", "#5d3a2a", "#96492f", "#6d4028"];

/** Posições das árvores (fora do miolo das casas; cobrem a cidade de fora para dentro). */
const TREE_SPOTS: Array<[number, number]> = (() => {
  const out: Array<[number, number]> = [];
  let i = 0;
  for (const [x, z] of [
    [-19, -10], [-18, 3], [-20, 11], [-15, 16], [-8, 18], [0, 18.5], [8, 18], [15, 15], [19, 8], [20, -1], [18, -10], [12, -15],
    [3, -16.5], [-7, -15], [-12, -6], [-10, 4], [-4, 12.5], [5.5, 14], [12.5, 8], [15, 1.5], [9.5, -7], [-1.5, -9.5], [-5.5, 1.5], [1.5, 5.5], [7, 1.5],
  ]) {
    if (z > 5 && Math.abs(x) < 13) continue; // câmera vem do sul: setor sul sem árvores
    out.push([x + rand(`jx${i}`) * 1.4 - 0.7, z + rand(`jz${i}`) * 1.4 - 0.7]);
    i++;
  }
  return out;
})();

export const Set07: React.FC = () => {
  const frame = useGFrame(6);
  const leave = clamp(track6("people.leave", frame, 0), 0, 1);
  const roofs = 1 - clamp(track6("roofs.out", frame, 0), 0, 1);
  const trees = clamp(track6("trees.on", frame, 0), 0, 1);

  // muros baixos viram ruínas: encolhem e se inclinam um pouco conforme os telhados caem
  const ruinWalls = useMemo<Instance[]>(
    () =>
      lowWalls("s1").map((w, i) => ({
        ...w,
        s: [(w.s as number[])[0], (w.s as number[])[1] * (1 - 0.32 * (1 - roofs)), (w.s as number[])[2]],
        p: [w.p[0], ((w.s as number[])[1] * (1 - 0.32 * (1 - roofs))) / 2, w.p[2]],
        r: [0, (w.r as number[])[1], (rand(`rw${i}`) - 0.5) * 0.05 * (1 - roofs)],
      })),
    [roofs],
  );

  return (
    <group>
      <RidgeBackdrop z={-46} seed="s7"  landmark />
      <Ground r={21} skirt={16} />
      <Houses houses={CITY_HOUSES} roofs={roofs} seed="s1" />
      <Instanced items={ruinWalls} geometry={UNIT_BOX} material={MAT.stone} color={null} shadow />
      <mesh geometry={UNIT_BOX} material={MAT.path} position={[1.5, 0.04, 3]} scale={[14, 0.08, 11]} receiveShadow />
      {/* caminho de saída (norte) */}
      <mesh geometry={UNIT_BOX} material={MAT.path} position={[-0.5, 0.05, 10]} scale={[4, 0.1, 16]} rotation={[0, 0.1, 0]} receiveShadow />
      {/* coluna do êxodo: 12 pessoas escalonadas, passo na cadência real (~1,1 m/s) */}
      {leave > 0.005 && leave < 0.999
        ? PONCHO.map((c, i) => {
            const u = clamp(leave * 1.18 - i * 0.045, 0, 1);
            const fade = u > 0.9 ? 1 - (u - 0.9) / 0.1 : 1;
            if (u <= 0.001 || fade <= 0.02) return null;
            return <Walker key={i} pts={EXIT_PATH} u={u} color={c} mode={i % 2 === 1 ? "carry" : "walk"} ph={i * 0.31} rate={2.6} opacity={fade} />;
          })
        : null}
      {/* lhamas cargueiras fechando a coluna (ajuste do usuário v6.7) */}
      {leave > 0.005 && leave < 0.999
        ? [0, 1, 2].map((i) => {
            const u = clamp(leave * 1.18 - 0.5 - i * 0.05, 0, 1);
            const fade = u > 0.9 ? 1 - (u - 0.9) / 0.1 : 1;
            if (u <= 0.001 || fade <= 0.02) return null;
            const wp = walkPoint(EXIT_PATH, u);
            return <Llama key={i} p={wp.p} yaw={wp.yaw} frame={frame} grazing={false} cargo sc={0.9} tone={i % 2 ? "#c09a6a" : undefined} />;
          })
        : null}
      {/* floresta de nuvem cobrindo as ruínas */}
      <Trees spots={TREE_SPOTS} t={trees} seed="s7" h={5.4} />
      {/* névoa baixa permanente da selva (fixa — não depende de trilha) */}
      <Instanced
        items={Array.from({ length: 5 }, (_, i) => ({ p: [-14 + i * 7, 0.6 + rand(`m${i}`) * 0.5, 12 + rand(`mz${i}`) * 5], s: [9, 1.2, 4.5] }))}
        geometry={UNIT_BOX}
        material={mat(PALETTE.mist, { transparent: true, opacity: 0.16, depthWrite: false })}
        color={null}
      />
    </group>
  );
};
