import { useMemo } from "react";
import { PALETTE } from "../theme";
import { clamp, lerp, rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, segment, type Instance } from "../components/Instanced";
import { track6 } from "../data/scenesV6";
import { CropTufts, Ground, MAT, Walker, mat, useGFrame, walkPoint } from "./setlib";

// SET 2 · mãos humanas — as QUATRO ETAPAS da obra, cada uma um mini-diorama próprio dentro do
// set (a câmera corta de uma para outra casada com a narração; entre as etapas o trilho anda em
// linha reta curta). Nada se move entre zonas: cada zona tem chão, props e figuras ancorados nela.
//   zona trilha   x -20..-6  (cargueiros + lhamas sobem do rio, ~1,1 m/s de passo)
//   zona pedreira x -4..10   (bloco sai da face rochosa, "a cem passos da obra")
//   zona rampas   x 6..20    (bloco vence a ladeira degrau por degrau, equipe puxando)
//   zona topo     x 12..26   (terraços-plataforma prontos, com cultivos)

const PORTER_PATH: Vec3[] = [
  [-19, 0, 10],
  [-16, 0.8, 4],
  [-13, 1.6, -1],
  [-10, 2.4, -6],
  [-8.5, 3.0, -4.5],
];

const LLAMA_PATH: Vec3[] = PORTER_PATH.map(([x, y, z]) => [x + 1.6, y, z + 1.2] as Vec3);

const PONCHO = ["#8f3b2c", "#a3562b", "#7a4a22", "#96492f"];

const Llama: React.FC<{ pts: Vec3[]; u: number; ph: number }> = ({ pts, u, ph }) => {
  const frame = useGFrame(1);
  const { p, yaw } = walkPoint(pts, clamp(u - ph, 0, 1));
  const bob = Math.abs(Math.sin(frame * 0.22 + ph * 9)) * 0.04;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, yaw, 0]}>
      <mesh geometry={UNIT_BOX} material={MAT.granite} position={[0, 0.95, 0]} scale={[0.55, 0.6, 1.5]} castShadow />
      <mesh geometry={UNIT_BOX} material={MAT.granite} position={[0, 1.45, 0.72]} scale={[0.26, 0.72, 0.26]} castShadow />
      <mesh geometry={UNIT_BOX} material={MAT.granite} position={[0, 1.82, 0.8]} scale={[0.22, 0.26, 0.4]} />
      {[[-0.18, 0.55], [0.18, 0.55], [-0.18, -0.55], [0.18, -0.55]].map(([x, z], i) => (
        <mesh key={i} geometry={UNIT_CYLINDER} material={MAT.granite} position={[x, 0.35, z]} scale={[0.11, 0.7, 0.11]} />
      ))}
      {/* carga amarrada */}
      <mesh geometry={UNIT_BOX} material={mat("#9aa0a6")} position={[0, 1.38, -0.1]} scale={[0.62, 0.5, 0.8]} castShadow />
    </group>
  );
};

export const Set02: React.FC = () => {
  const frame = useGFrame(1);
  const colWalk = clamp(track6("col.walk", frame, 0), 0, 1); // etapa 1: trilha
  const blockOut = clamp(track6("block.out", frame, 0), 0, 1); // etapa 2: pedreira
  const blockUp = clamp(track6("block.up", frame, 0), 0, 1); // etapa 3: rampas
  const cropsOn = clamp(track6("crops.on", frame, 0), 0, 1); // etapa 4: terraços do topo

  // degraus da rampa (sobe para o norte, z 8 -> -8, 0..6 m)
  const steps = useMemo<Instance[]>(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        p: [12, (0.7 + i * 0.75) / 2, 8 - i * 1.9],
        s: [7, 0.7 + i * 0.75, 1.9],
        c: i % 2 ? PALETTE.soil : "#7a6248",
      })),
    [],
  );
  // blocos extraídos da pedreira (fila do paredão até o canteiro)
  const blocks = useMemo<Instance[]>(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const u = clamp(blockOut * 1.4 - i * 0.12, 0, 1);
        return {
          p: [lerp(1.5, 6.5 + i * 1.1, u), lerp(2.2, 0.5, u), lerp(-2, 1 + i * 0.9, u)],
          s: [2.2, 1.3, 1.5],
          r: [0, 0.2 + i * 0.3, lerp(0.1, 0, u)],
        };
      }),
    [blockOut],
  );
  // bloco grande subindo a rampa
  const big = walkPoint(
    [
      [12, 0.8, 8],
      [12, 6.1, -7],
    ],
    blockUp,
  );
  const cropSpots = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const row = Math.floor(i / 7);
        return [-2.5 + rand(`cx${i}`) * 5, 1.23 + row * 1.1, -0.5 - row * 3.4 + (i % 7) * 0.42] as [number, number, number];
      }),
    [],
  );

  return (
    <group>
      <Ground r={40} skirt={24} />
      {/* ---- zona 1: trilha do rio ---- */}
      <group>
        <mesh geometry={UNIT_BOX} material={MAT.path} position={[-13.5, 0.03, 1]} scale={[5.6, 0.1, 24]} rotation={[0, 0.32, 0]} receiveShadow />
        {/* rochas da beira */}
        <Instanced
          items={Array.from({ length: 12 }, (_, i) => ({ p: [-21 + rand(`r${i}`) * 5, 0.18, 13 - rand(`rz${i}`) * 26], s: [0.62 + rand(`rs${i}`) * 0.5, 0.3, 0.55 + rand(`rt${i}`) * 0.4], r: [0, rand(`ry${i}`) * 3, 0], c: PALETTE.stoneShade }))}
          geometry={UNIT_BOX}
          material={MAT.rock}
          color={null}
          shadow
        />
        {Array.from({ length: 4 }, (_, i) => (
          <Walker key={i} pts={PORTER_PATH} u={clamp(colWalk * 1.25 - i * 0.09, 0, 1)} color={PONCHO[i]} mode="carry" ph={i * 0.37} rate={2.6} />
        ))}
        <Llama pts={LLAMA_PATH} u={clamp(colWalk * 1.25 - 0.16, 0, 1)} ph={0.05} />
        <Llama pts={LLAMA_PATH} u={clamp(colWalk * 1.25 - 0.3, 0, 1)} ph={0.07} />
      </group>
      {/* ---- zona 2: pedreira ---- */}
      <group>
        {/* paredão escalonado */}
        <mesh geometry={UNIT_BOX} material={MAT.rock} position={[2, 3.2, -10]} scale={[18, 6.4, 3.5]} castShadow receiveShadow />
        <mesh geometry={UNIT_BOX} material={MAT.granite} position={[2, 1.1, -8.4]} scale={[18, 2.2, 2.6]} castShadow receiveShadow />
        {/* estratos horizontais + segundo topo: a face deixa de ser um slab liso (review v6.3) */}
        <mesh geometry={UNIT_BOX} material={mat(PALETTE.stoneShade)} position={[2, 0.7, -7.05]} scale={[18, 0.34, 0.18]} />
        <mesh geometry={UNIT_BOX} material={mat(PALETTE.stoneShade)} position={[2, 1.55, -7.05]} scale={[18, 0.26, 0.18]} />
        <mesh geometry={UNIT_BOX} material={MAT.rock} position={[5, 6.6, -10.4]} scale={[11, 2.2, 2.6]} castShadow />
        <mesh geometry={UNIT_BOX} material={MAT.rock} position={[2, 0.5, -6.6]} scale={[18.6, 1.0, 2.2]} receiveShadow />
        <Instanced items={blocks} geometry={UNIT_BOX} material={MAT.granite} color={null} shadow />
        <Walker pts={[[3.4, 0, -2.4], [3.4, 0, -2.4]]} u={0} color="#5d3a2a" mode="hammer" ph={0.2} moving={blockOut > 0.02 && blockOut < 0.99 ? 1 : 0.15} rate={1.6} />
        <Walker pts={[[5.6, 0, -1.6], [5.6, 0, -1.6]]} u={0} color="#7a4a22" mode="hammer" ph={0.6} moving={blockOut > 0.02 && blockOut < 0.99 ? 1 : 0.15} rate={1.6} />
        {/* lascas no chão */}
        <Instanced
          items={Array.from({ length: 14 }, (_, i) => ({ p: [rand(`q${i}`) * 9 - 2, 0.12, rand(`qz${i}`) * 6 - 1], s: [0.5, 0.24, 0.4], r: [0, rand(`qr${i}`) * 3, 0], c: "#a89e8c" }))}
          geometry={UNIT_BOX}
          material={mat("#ffffff")}
          color={null}
        />
      </group>
      {/* ---- zona 3: rampas ---- */}
      <group>
        <Instanced items={steps} geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow />
        {/* bloco grande sobre a rampa */}
        <mesh geometry={UNIT_BOX} material={MAT.granite} position={[big.p[0], big.p[1] + 0.85, big.p[2]]} scale={[3.4, 1.7, 2.2]} castShadow />
        {/* equipe puxando (dois à frente do bloco, com cordas) */}
        {[0, 1].map((i) => (
          <Walker key={i} pts={[[12, 0.8, 8], [12, 6.1, -7]]} u={clamp(blockUp + 0.045 + i * 0.02, 0, 1)} color={PONCHO[i + 2]} mode="carry" ph={0.3 + i * 0.5} rate={2.2} />
        ))}
        <Instanced
          items={[0, 1].map((i) => {
            const pu = clamp(blockUp + 0.045 + i * 0.02, 0, 1);
            const w = walkPoint([[12, 0.8, 8], [12, 6.1, -7]], pu);
            const a: Vec3 = [big.p[0] + (i ? 0.9 : -0.9), big.p[1] + 1.2, big.p[2]];
            const b: Vec3 = [w.p[0] + (i ? 0.5 : -0.5), w.p[1] + 1.3, w.p[2]];
            return segment(a, b, 0.06);
          })}
          geometry={UNIT_CYLINDER}
          material={mat("#5a4632")}
          color={null}
        />
        {/* equipe atrás estabilizando */}
        <Walker pts={[[12, 0.8, 8], [12, 6.1, -7]]} u={clamp(blockUp - 0.05, 0, 1)} color="#a3562b" mode="carry" ph={0.8} rate={2.2} />
      </group>
      {/* ---- zona 4: terraços do topo ---- */}
      <group position={[24, 0, -4]}>
        {Array.from({ length: 4 }, (_, i) => (
          <group key={i}>
            <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.55 + i * 1.1, 6 - i * 3.4]} scale={[13, 1.1, 0.9]} castShadow receiveShadow />
            <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.15 + i * 1.1, 4.2 - i * 3.4]} scale={[13, 0.16, 3]} receiveShadow />
          </group>
        ))}
        <CropTufts spots={cropSpots} t={cropsOn} seed="s2c" />
      </group>
    </group>
  );
};
