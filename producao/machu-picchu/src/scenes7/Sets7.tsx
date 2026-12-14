// Sets7.tsx — os oito mini-mundos do remake v7 (+ rodada v7.1 de densificação: mais construções,
// depósitos/qollqas, escadarias, pontes, ferramentas, andaimes, canais — cada cena cheia e com
// aparição progressiva de props). Regras (docs/roteiro-v7.md): folgas >= 4 cm entre superfícies,
// nenhum movimento > ~2 Hz, todo objeto móvel tem agente visível antes, trilhas de figuras com
// >= 2,5 m de folga de props, uma câmera lenta por cena.
import { useMemo } from "react";
import { PALETTE } from "../theme";
import { clamp, lerp, rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, UNIT_CONE, segment, type Instance } from "../components/Instanced";
import { track7 } from "../data/scenesV7";
import { CropTufts, G6, Ground, Houses, Llama as LlamaS, MAT, RidgeBackdrop, Trees, Walker, WaterSegment, mat, useGFrame, walkPoint, type HouseSpec } from "../scenes6/setlib";

const shuttleOf = (g: number, period = 240) => 1 - Math.abs(1 - 2 * ((g % period) / period));

/** Lhama estática pastando (setlib Llama). */
const LlamaGraz: React.FC<{ p: [number, number, number]; yaw?: number }> = ({ p, yaw = 0 }) => (
  <LlamaS p={p} yaw={yaw} grazing frame={0} />
);

/* ---------------- helpers v7.1: props reutilizáveis de densificação ---------------- */

/** Depósito circular andino (qollqa): cilindro + teto cônico de palha. Base enterrada 6 cm. */
const Qollqa: React.FC<{ p: Vec3; s?: number; yaw?: number; k?: number }> = ({ p, s = 1, yaw = 0, k = 1 }) => (
  <group position={p} rotation={[0, yaw, 0]} scale={Math.max(k, 0.001) * s}>
    <mesh geometry={UNIT_CYLINDER} material={mat("#c9b280")} position={[0, 0.94, 0]} scale={[1.5, 2.0, 1.5]} castShadow />
    <mesh geometry={UNIT_CONE} material={mat("#8a6a3a")} position={[0, 2.28, 0]} scale={[1.9, 1.1, 1.9]} castShadow />
  </group>
);

/** Escadaria de n degraus subindo de y0 em direção -z, degraus enterrados 5 cm (sem coplanares). */
const StepRun: React.FC<{ x: number; z0: number; y0?: number; n: number; rise?: number; dz?: number; w?: number; tone?: string }> = ({ x, z0, y0 = 0, n, rise = 0.55, dz = 0.55, w = 2.4, tone = "#7a6248" }) => (
  <Instanced
    items={Array.from({ length: n }, (_, i) => ({ p: [x, y0 + ((i + 1) * rise) / 2 - 0.05, z0 - i * dz], s: [w, (i + 1) * rise, dz * 1.15], c: i % 2 ? tone : PALETTE.stoneShade }))}
    geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow
  />
);

/** Miudezas de canteiro: cestos, varas deitadas, rolo de corda. */
const ToolCluster: React.FC<{ p: Vec3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh geometry={UNIT_CONE} material={mat("#8a6a3a")} position={[0, 0.28, 0]} scale={[0.5, 0.56, 0.5]} castShadow />
    <mesh geometry={UNIT_CONE} material={mat("#9a7a4a")} position={[0.9, 0.22, 0.5]} scale={[0.4, 0.44, 0.4]} castShadow />
    <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[0.4, 0.08, -0.7]} rotation={[0, 0, Math.PI / 2]} scale={[0.06, 1.8, 0.06]} />
    <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[0.2, 0.14, -0.4]} rotation={[Math.PI / 2, 0, 0.4]} scale={[0.05, 1.5, 0.05]} />
    <mesh geometry={UNIT_CYLINDER} material={mat("#5a4632")} position={[-0.8, 0.1, 0.4]} scale={[0.34, 0.16, 0.34]} />
  </group>
);

/** Andaime de obra: dois postes + dois pranchões. k = aparição (scale). */
const Scaffold: React.FC<{ p: Vec3; w: number; h: number; yaw?: number; k?: number }> = ({ p, w, h, yaw = 0, k = 1 }) => (
  <group position={p} rotation={[0, yaw, 0]} scale={Math.max(k, 0.001)}>
    {[-w / 2, w / 2].map((x, i) => (
      <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[x, h / 2 - 0.06, 0]} scale={[0.12, h, 0.12]} castShadow />
    ))}
    <mesh geometry={UNIT_BOX} material={mat("#8a6a3a")} position={[0, h * 0.55, 0]} scale={[w + 0.3, 0.12, 0.5]} castShadow />
    <mesh geometry={UNIT_BOX} material={mat("#8a6a3a")} position={[0, h * 0.96, 0]} scale={[w + 0.3, 0.12, 0.5]} castShadow />
  </group>
);

/** Aves planando (silhuetas opacas, ~0,5 Hz de deriva — sem strobe). */
const Birds: React.FC<{ frame: number; n?: number; y?: number; span?: number; rise?: number }> = ({ frame, n = 3, y = 15, span = 64, rise = 0 }) => (
  <Instanced
    items={Array.from({ length: n }, (_, i) => {
      const u = ((frame * 0.42 + i * 23 + rand(`bd${i}`) * 40) % span) / span;
      const bx = -span / 2 + u * span;
      const by = y + Math.sin(u * Math.PI * 2 + i * 2) * 1.1 + i * 1.6 + rise;
      const bz = -26 - i * 5;
      return [
        { p: [bx, by, bz], s: [0.5, 0.12, 0.2], c: "#2f2b26" },
        { p: [bx - 0.42, by + 0.12, bz], s: [0.5, 0.07, 0.16], r: [0, 0, 0.5], c: "#2f2b26" },
        { p: [bx + 0.42, by + 0.12, bz], s: [0.5, 0.07, 0.16], r: [0, 0, -0.5], c: "#2f2b26" },
      ] as Instance[];
    }).flat()}
    geometry={UNIT_BOX} material={mat("#ffffff")} color={null}
  />
);

/** Ponto de fluxo opaco deslizando sobre um canal (a→b), 6 cm acima da lâmina. */
const FlowDot: React.FC<{ a: Vec3; b: Vec3; u: number; s?: number }> = ({ a, b, u, s = 0.55 }) => (
  <mesh geometry={UNIT_BOX} material={mat("#dff3ff")} position={[lerp(a[0], b[0], u), lerp(a[1], b[1], u) + 0.06, lerp(a[2], b[2], u)]} scale={[s, 0.08, s * 1.4]} />
);

/* ---------------------------------------------------------------- 1 · hook: a crista */
export const Hook7: React.FC = () => {
  const frame = useGFrame(0);
  return (
    <group>
      <Ground r={30} skirt={22} />
      <RidgeBackdrop z={-60} seed="h7" />
      <mesh geometry={UNIT_CONE} material={MAT.stone} position={[-12, 0, -16]} scale={[18, 20, 18]} castShadow />
      <mesh geometry={UNIT_CONE} material={MAT.stone} position={[11, 0, -20]} scale={[15, 16, 15]} castShadow />
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.1, -13]} scale={[16, 2.2, 9]} receiveShadow />
      {/* v7.1: anel de terraços descendo da plataforma para o chão */}
      {Array.from({ length: 3 }, (_, i) => (
        <group key={i}>
          <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, (1.5 - i * 0.55) / 2, -8.2 + i * 2.3]} scale={[20 + i * 2.4, 1.5 - i * 0.55, 0.9]} castShadow receiveShadow />
          <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.5 - i * 0.55 + 0.07, -6.8 + i * 2.3]} scale={[20 + i * 2.4, 0.14, 2.6]} receiveShadow />
        </group>
      ))}
      <StepRun x={0} z0={-3} y0={0} n={4} rise={0.55} dz={1.4} w={3} />
      <Houses houses={[{ p: [-4, 2.2, -13], w: 3, d: 2.4, h: 1.6, yaw: 0.2 }, { p: [1, 2.2, -14], w: 2.6, d: 2.2, h: 1.5, yaw: -0.3 }, { p: [5, 2.2, -12.5], w: 3.2, d: 2.4, h: 1.7, yaw: 0.1 }]} roofs={1} seed="h7h" />
      {/* v7.1: fila de qollqas, árvores laterais, lavrador circulando, 3ª lhama, aves */}
      <Qollqa p={[-12.5, 0, -1.5]} yaw={0.5} />
      <Qollqa p={[-10.5, 0, -0.4]} yaw={0.2} s={0.9} />
      <Qollqa p={[11.5, 0, -1.8]} yaw={-0.4} />
      <Trees spots={[[-16, -2], [-19, -8], [16, -3], [19, -9], [-14, 4], [15, 5]]} t={1} seed="h7t" h={5} />
      <Walker pts={[[-8, 2.27, -11.6], [8, 2.27, -11.6]]} u={shuttleOf(frame, 320)} color="#7a4a22" mode="walk" ph={0.3} rate={1.3} />
      <LlamaGraz p={[12, 0, -8]} yaw={-1.1} />
      <Birds frame={frame} y={16} />
      <LlamaGraz p={[-7, 2.2, -11]} yaw={0.8} />
      <LlamaGraz p={[8, 2.2, -11.5]} yaw={-0.6} />
    </group>
  );
};

/* ---------------------------------------------------------------- 2 · mãos humanas */
const PORTER_PATH: Vec3[] = [[-6, 0, 28], [-6, 0, 16], [-6, 0, -10]];
const LLAMA_PATH: Vec3[] = PORTER_PATH.map(([x, y, z]) => [x + 1.8, y, z + 0.9] as Vec3);
const PONCHO = ["#8f3b2c", "#a3562b", "#7a4a22", "#96492f"];

const Llama7: React.FC<{ pts: Vec3[]; u: number; ph: number }> = ({ pts, u, ph }) => {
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
      <mesh geometry={UNIT_BOX} material={mat("#9aa0a6")} position={[0, 1.38, -0.1]} scale={[0.62, 0.5, 0.8]} castShadow />
    </group>
  );
};

export const Maos7: React.FC = () => {
  const frame = useGFrame(1);
  const colWalk = clamp(track7("col.walk", frame, 0), 0, 1);
  const blockOut = clamp(track7("block.out", frame, 0), 0, 1);
  const blockUp = clamp(track7("block.up", frame, 0), 0, 1);
  const stepBuild = clamp(blockUp * 1.8, 0, 1);
  const rampUse = clamp((blockUp - 0.55) / 0.45, 0, 1);
  const blockGo = clamp((rampUse - 0.05) / 0.95, 0, 1); // bloco espera equipe + rampa pronta
  const cropsOn = clamp(track7("crops.on", frame, 0), 0, 1);
  const steps = useMemo<Instance[]>(() => Array.from({ length: 9 }, (_, i) => ({ p: [12, (0.7 + i * 0.75) / 2, 8 - i * 1.9], s: [7, 0.7 + i * 0.75, 1.9], c: i % 2 ? PALETTE.soil : "#7a6248" })), []);
  const blocks = useMemo<Instance[]>(() => Array.from({ length: 5 }, (_, i) => {
    const u = clamp(blockOut * 1.4 - i * 0.12, 0, 1);
    return { p: [lerp(0.5, 5.5 + i * 1.1, u), lerp(2.2, 0.5, u), lerp(-2, 1 + i * 0.9, u)], s: [2.2, 1.3, 1.5], r: [0, 0.2 + i * 0.3, lerp(0.1, 0, u)] } as Instance;
  }), [blockOut]);
  const big = walkPoint([[12, 0.8, 8], [12, 6.1, -7]], blockGo);
  const cropSpots = useMemo(() => Array.from({ length: 26 }, (_, i) => {
    const row = Math.floor(i / 7);
    return [-2.5 + rand(`cx${i}`) * 5, 1.23 + row * 1.1, -0.5 - row * 3.4 + (i % 7) * 0.42] as [number, number, number];
  }), []);
  return (
    <group>
      <Ground r={40} skirt={24} />
      {/* trilha + planície do rio (tops: trilha 0.08 · várzea 0.14 · rio 0.25 — folgas >= 6 cm) */}
      <mesh geometry={UNIT_BOX} material={MAT.path} position={[-6, 0.04, 8.5]} scale={[5.6, 0.08, 40]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[-6, 0.07, 26]} scale={[40, 0.14, 12]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.water} position={[-6, 0.2, 31]} scale={[40, 0.1, 3.4]} receiveShadow />
      {/* v7.1: ponte de troncos sobre o rio, com guarda-corpo */}
      <mesh geometry={UNIT_BOX} material={mat("#6b4a2f")} position={[-6, 0.5, 30.6]} scale={[7, 0.18, 5]} castShadow receiveShadow />
      {[29.6, 31.6].map((z, i) => (
        <mesh key={i} geometry={UNIT_BOX} material={mat("#8a6a3a")} position={[-6, 0.92, z]} scale={[7, 0.5, 0.12]} castShadow />
      ))}
      {[-9, -3].map((x, i) => (
        <group key={i}>
          <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[x, 0.35, 29.6]} scale={[0.12, 0.9, 0.12]} />
          <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[x, 0.35, 31.6]} scale={[0.12, 0.9, 0.12]} />
        </group>
      ))}
      <Instanced
        items={Array.from({ length: 8 }, (_, i) => ({ p: [-22 + i * 5.4 + rand(`vv${i}`) * 2, 0.34, 29.2 + rand(`vw${i}`) * 3.4], s: [0.16, 0.6 + rand(`vh${i}`) * 0.4, 0.16], c: "#4c6b3c" }))}
        geometry={UNIT_BOX} material={MAT.crop} color={null}
      />
      <Instanced
        items={Array.from({ length: 12 }, (_, i) => ({ p: [-9.6 + rand(`r${i}`) * 0.7, 0.18, 14 - i * 2.4], s: [0.62 + rand(`rs${i}`) * 0.5, 0.3, 0.55 + rand(`rt${i}`) * 0.4], r: [0, rand(`ry${i}`) * 3, 0], c: PALETTE.stoneShade }))}
        geometry={UNIT_BOX} material={MAT.rock} color={null} shadow
      />
      {Array.from({ length: 6 }, (_, i) => (
        <Walker key={i} pts={PORTER_PATH} u={clamp(colWalk * 1.25 - i * 0.09, 0, 1)} color={PONCHO[i % 4]} mode="carry" ph={i * 0.37} rate={2.6} />
      ))}
      <Llama7 pts={LLAMA_PATH} u={clamp(colWalk * 1.25 - 0.16, 0, 1)} ph={0.05} />
      <Llama7 pts={LLAMA_PATH} u={clamp(colWalk * 1.25 - 0.3, 0, 1)} ph={0.07} />
      {/* pedreira a oeste: entulho termina 3,5 m antes do fim da trilha */}
      <group position={[-19, 0, -8]}>
        <mesh geometry={UNIT_BOX} material={MAT.rock} position={[2, 3.2, -10]} scale={[18, 6.4, 3.5]} castShadow receiveShadow />
        <mesh geometry={UNIT_BOX} material={MAT.granite} position={[2, 1.1, -8.4]} scale={[18, 2.2, 2.6]} castShadow receiveShadow />
        <mesh geometry={UNIT_BOX} material={mat(PALETTE.stoneShade)} position={[2, 0.7, -7.05]} scale={[18, 0.34, 0.18]} />
        <mesh geometry={UNIT_BOX} material={mat(PALETTE.stoneShade)} position={[2, 1.55, -7.05]} scale={[18, 0.26, 0.18]} />
        <mesh geometry={UNIT_BOX} material={MAT.rock} position={[5, 6.6, -10.4]} scale={[11, 2.2, 2.6]} castShadow />
        <mesh geometry={UNIT_BOX} material={MAT.rock} position={[2, 0.5, -6.6]} scale={[18.6, 1.0, 2.2]} receiveShadow />
        <Instanced items={blocks} geometry={UNIT_BOX} material={MAT.granite} color={null} shadow />
        <Walker pts={[[3.4, 0, -2.4], [3.4, 0, -2.4]]} u={0} color="#5d3a2a" mode="hammer" ph={0.2} moving={blockOut > 0.02 && blockOut < 0.96 ? 1 : 0} rate={1.6} opacity={1 - clamp((blockOut - 0.94) * 12, 0, 1)} />
        {/* v7.1: 2º cinzelador na face + escadaria da pedreira + ferramentas */}
        <Walker pts={[[-2.6, 2.2, -2.2], [-2.6, 2.2, -2.2]]} u={0} color="#96492f" mode="hammer" ph={0.9} moving={blockOut > 0.05 && blockOut < 0.9 ? 1 : 0} rate={1.4} opacity={clamp(blockOut * 5, 0, 1) * (1 - clamp((blockOut - 0.88) * 10, 0, 1))} />
        <StepRun x={-6} z0={-6.1} y0={0} n={4} rise={0.55} dz={0.6} w={2.2} />
        <ToolCluster p={[1.5, 0.02, -4.6]} yaw={0.6} />
        <Instanced
          items={Array.from({ length: 14 }, (_, i) => ({ p: [rand(`q${i}`) * 9 - 2, 0.12, rand(`qz${i}`) * 6 - 1], s: [0.5, 0.24, 0.4], r: [0, rand(`qr${i}`) * 3, 0], c: "#a89e8c" }))}
          geometry={UNIT_BOX} material={mat("#ffffff")} color={null}
        />
      </group>
      {/* v7.1: qollqas do acampamento aparecem no início da cena (scale-in escalonado) */}
      {[[-25, 0, -2], [-23.2, 0, -3.6], [-21.4, 0, -2.6]].map(([x, y, z], i) => (
        <Qollqa key={i} p={[x, y, z]} yaw={0.3 + i * 0.3} s={0.95} k={clamp(colWalk * 4 - i * 0.35, 0, 1)} />
      ))}
      {/* rampas: degraus nascem, depois o bloco sobe COM equipe (puxadores à frente, cordas, estabilizador) */}
      <group>
        <Instanced items={steps.map((st, si) => { const k = clamp(stepBuild * 9 - si, 0, 1); return { ...st, s: [(st.s as number[])[0], (st.s as number[])[1] * k, (st.s as number[])[2]], p: [(st.p as number[])[0], ((st.s as number[])[1] * k) / 2, (st.p as number[])[2]] }; })} geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow />
        <Walker pts={[[12, 0.8, 8], [12, 6.1, -7]]} u={clamp(stepBuild * 1.02, 0, 1)} color="#5d3a2a" mode="hammer" ph={0.25} moving={stepBuild < 0.99 ? 1 : 0.15} rate={1.8} opacity={clamp(stepBuild * 3, 0, 1) * (rampUse < 0.5 ? 1 : 0.4)} />
        <Walker pts={[[13.6, 0.8, 7], [13.6, 6.1, -6]]} u={clamp(stepBuild * 0.9, 0, 1)} color="#8f3b2c" mode="carry" ph={0.7} rate={1.6} opacity={clamp(stepBuild * 3 - 0.4, 0, 1) * (rampUse < 0.5 ? 1 : 0.4)} />
        <mesh geometry={UNIT_BOX} material={MAT.granite} position={[big.p[0], big.p[1] + 0.85, big.p[2]]} scale={[3.4, 1.7, 2.2]} castShadow />
        {[0, 1].map((i) => (
          <Walker key={i} pts={[[12, 0.8, 8], [12, 6.1, -7]]} u={clamp(blockGo + 0.12 + i * 0.05, 0, 1)} color={PONCHO[i + 2]} mode="carry" ph={0.3 + i * 0.5} rate={2.2} opacity={clamp(rampUse * 8, 0, 1)} />
        ))}
        {blockGo > 0.02 ? (
          <Instanced
            items={[0, 1].map((i) => {
              const pu = clamp(blockGo + 0.12 + i * 0.05, 0, 1);
              const w = walkPoint([[12, 0.8, 8], [12, 6.1, -7]], pu);
              const a: Vec3 = [big.p[0] + (i ? 0.9 : -0.9), big.p[1] + 1.2, big.p[2]];
              const b: Vec3 = [w.p[0] + (i ? 0.5 : -0.5), w.p[1] + 1.3, w.p[2]];
              return segment(a, b, 0.06);
            })}
            geometry={UNIT_CYLINDER} material={mat("#5a4632")} color={null}
          />
        ) : null}
        <Walker pts={[[12, 0.8, 8], [12, 6.1, -7]]} u={clamp(blockGo - 0.08, 0, 1)} color="#a3562b" mode="carry" ph={0.8} rate={2.2} opacity={clamp(rampUse * 8, 0, 1)} />
        {/* v7.1: mestre-de-obras no topo aponta quando a rampa entra em uso + ferramentas na base */}
        <Walker pts={[[10.4, 6.8, -7.6], [10.4, 6.8, -7.6]]} u={0} color="#7a4a22" mode="photo" ph={0.5} rate={1} opacity={clamp(rampUse * 4, 0, 1)} />
        <ToolCluster p={[15.4, 0.02, 8.6]} yaw={-0.4} />
      </group>
      {/* topo: terraços-plataforma com cultivos */}
      <group position={[24, 0, -4]}>
        {Array.from({ length: 4 }, (_, i) => (
          <group key={i}>
            <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.55 + i * 1.1, 6 - i * 3.4]} scale={[13, 1.1, 0.9]} castShadow receiveShadow />
            <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.15 + i * 1.1, 4.2 - i * 3.4]} scale={[13, 0.16, 3]} receiveShadow />
          </group>
        ))}
        <CropTufts spots={cropSpots} t={cropsOn} seed="s7c" />
      </group>
    </group>
  );
};

/* ---------------------------------------------------------------- 3 · subsolo */
export const Subsolo7: React.FC = () => {
  const frame = useGFrame(2);
  const wt = clamp(track7("water.t", frame, 0), 0, 1);
  return (
    <group>
      <Ground r={26} skirt={20} top={mat(PALETTE.soil)} />
      {([[ "#6b4a2f", -0.8, 1.6, 16], ["#c9b280", -2.5, 1.8, 14.8], ["#8d9299", -4.4, 2.0, 13.6], ["#4a3a2c", -6.2, 1.6, 12.4]] as [string, number, number, number][]).map(([c, y, h, z], i) => (
        <mesh key={i} geometry={UNIT_BOX} material={mat(c)} position={[0, y, -(16 - z) / 2]} scale={[26, h, z]} />
      ))}
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 0.07, -0.3]} scale={[26, 0.14, 15.4]} receiveShadow />
      {/* v7.1: brita da camada de drenagem pipoca na face de corte (6 cm à frente, opaca) */}
      <Instanced
        items={Array.from({ length: 10 }, (_, i) => {
          const k = clamp(wt * 2.2 - i * 0.14, 0, 1);
          return { p: [-10 + i * 2.2, -4.4 + ((i % 3) - 1) * 0.55, 5.66], s: [0.55 * k, 0.42 * k, 0.3 * k], r: [0, i * 0.7, 0], c: i % 2 ? "#9aa0a6" : "#7d848b" };
        })}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow
      />
      <Instanced
        items={Array.from({ length: 8 }, (_, i) => ({ p: [-10.5 + i * 3, -4.9, 9.6], s: [2.4, 1, 2.6], c: PALETTE.stoneShade }))}
        geometry={UNIT_BOX} material={MAT.stone} color={null} shadow
      />
      {/* dreno aberto: piso + duas paredes; gotas descem devagar dentro do canal */}
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[6, -4.6, 9.6]} scale={[1.4, 0.3, 7]} />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[5.35, -4.2, 9.6]} scale={[0.2, 0.8, 7]} />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[6.65, -4.2, 9.6]} scale={[0.2, 0.8, 7]} />
      {Array.from({ length: 4 }, (_, i) => {
        const u = clamp(wt * 1.25 - i * 0.2, 0, 1);
        return <mesh key={i} geometry={UNIT_BOX} material={MAT.water} position={[6, -4.35, lerp(12.6, 6.6, u)]} scale={[0.9, 0.25, 0.9]} />;
      })}
      {/* gotas de chuva caindo lento até a tampa de relva */}
      {Array.from({ length: 3 }, (_, i) => {
        const v = clamp(wt * 1.1 - i * 0.25, 0, 1);
        if (v >= 1) return null;
        return <mesh key={`d${i}`} geometry={UNIT_BOX} material={MAT.water} position={[-6 + i * 6, lerp(6, 0.4, v), -2 + i * 2]} scale={[0.16, 0.8, 0.16]} />;
      })}
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[-4, 0.74, -2]} scale={[6, 1.2, 0.8]} castShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[3, 0.74, 1]} scale={[4, 1.2, 0.8]} castShadow />
      {/* v7.1: equipe cavando na tampa (some quando a demonstração da água começa), monte de terra crescendo, abrigo, cestos, estacas de marcação */}
      <Walker pts={[[8, 0.14, 4.6], [8, 0.14, 4.6]]} u={0} color="#5d3a2a" mode="hammer" ph={0.2} moving={wt < 0.5 ? 1 : 0} rate={1.5} opacity={clamp(wt * 6, 0, 1) * (1 - clamp((wt - 0.45) * 4, 0, 1))} />
      <Walker pts={[[10.4, 0.14, 5.6], [10.4, 0.14, 5.6]]} u={0} color="#8f3b2c" mode="hammer" ph={0.7} moving={wt < 0.5 ? 1 : 0} rate={1.3} opacity={clamp(wt * 6 - 0.3, 0, 1) * (1 - clamp((wt - 0.45) * 4, 0, 1))} />
      <mesh geometry={UNIT_CONE} material={mat(PALETTE.soil)} position={[-10, 0.14 + 0.7 * clamp(wt * 1.4, 0, 1), 6.4]} scale={[2.4 * clamp(wt * 1.4, 0.06, 1), 1.4 * clamp(wt * 1.4, 0, 1), 2.4 * clamp(wt * 1.4, 0.06, 1)]} castShadow />
      <Houses houses={[{ p: [-6, 0.14, 6.6], w: 2.6, d: 2.2, h: 1.5, yaw: 0.4 }]} roofs={1} seed="s7sh" />
      <ToolCluster p={[-2.4, 0.14, 6.8]} yaw={-0.5} />
      {[-12, -9].map((x, i) => (
        <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[x, 0.62, 7.4]} scale={[0.07, 1.1, 0.07]} />
      ))}
      <Instanced items={[segment([-12, 1.05, 7.4] as Vec3, [-9, 1.05, 7.4] as Vec3, 0.03)]} geometry={UNIT_CYLINDER} material={mat("#5a4632")} color={null} />
    </group>
  );
};

/* ---------------------------------------------------------------- 4 · terraços */
export const Terracos7: React.FC = () => {
  const frame = useGFrame(3);
  const grow = clamp(track7("grow.t", frame, 0), 0, 1);
  const shuttle = shuttleOf(frame, 260);
  const spots = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let lvl = 0; lvl <= 4; lvl++) for (let i = 0; i < 9; i++) out.push([-10 + i * 2.4 + rand(`t7${lvl}${i}`) * 1.2, 1.19 + lvl * 1.05 + 0.07, 6.4 - lvl * 2.6 + (rand(`tz${lvl}${i}`) * 1.2 - 0.6)]);
    return out;
  }, []);
  return (
    <group>
      <Ground r={34} skirt={22} />
      <RidgeBackdrop z={-64} seed="t7" />
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i}>
          <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.525 + i * 1.05, 8 - i * 2.6]} scale={[26, 1.05, 0.9]} castShadow receiveShadow />
          <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.12 + i * 1.05, 6.4 - i * 2.6]} scale={[26, 0.14, 2.4]} receiveShadow />
        </group>
      ))}
      {/* v7.1: alas laterais de terraços (3 níveis cada lado) */}
      {[-1, 1].map((side) =>
        Array.from({ length: 3 }, (_, i) => (
          <group key={`${side}${i}`}>
            <mesh geometry={UNIT_BOX} material={MAT.stone} position={[side * 16.5, 0.525 + i * 1.05, 8 - i * 2.6]} scale={[8, 1.05, 0.9]} castShadow receiveShadow />
            <mesh geometry={UNIT_BOX} material={MAT.grass} position={[side * 16.5, 1.12 + i * 1.05, 6.4 - i * 2.6]} scale={[8, 0.14, 2.4]} receiveShadow />
          </group>
        )),
      )}
      {/* v7.1: escadaria central ligando os níveis */}
      <StepRun x={11.6} z0={8.4} y0={0} n={6} rise={1.05} dz={2.6} w={2.6} />
      <CropTufts spots={spots} t={grow} seed="t7c" />
      <WaterSegment a={[-12, 2.3, 5.9]} b={[12, 2.3, 5.9]} r={0.09} opacity={0.85} />
      {/* v7.1: 2º canal no nível 3 + queda ligando os canais + pontos de fluxo deslizando */}
      <WaterSegment a={[-10, 3.34, 1.4]} b={[10, 3.34, 1.4]} r={0.07} opacity={0.85} />
      <mesh geometry={UNIT_BOX} material={MAT.water} position={[-11.4, 2.85, 3.6]} scale={[0.16, 0.9, 4.6]} />
      <FlowDot a={[-12, 2.4, 5.9]} b={[12, 2.4, 5.9]} u={shuttleOf(frame, 220)} />
      <FlowDot a={[10, 3.4, 1.4]} b={[-10, 3.4, 1.4]} u={shuttleOf(frame + 110, 240)} s={0.45} />
      {/* v7.1: qollqas no topo, 2º lavrador, lhama, árvores laterais */}
      <Qollqa p={[-5, 6.37, -6.4]} yaw={0.3} k={clamp(grow * 2, 0, 1)} />
      <Qollqa p={[-2.8, 6.37, -7]} yaw={-0.2} s={0.85} k={clamp(grow * 2 - 0.3, 0, 1)} />
      <Walker pts={[[10, 1.26, 6.4], [-10, 1.26, 6.4]]} u={shuttle} color="#7a4a22" mode="hammer" ph={0.4} rate={1.4} />
      <Walker pts={[[-9, 3.36, 2.2], [9, 3.36, 2.2]]} u={shuttleOf(frame + 130, 300)} color="#8f3b2c" mode="carry" ph={0.8} rate={1.2} />
      <LlamaGraz p={[8, 0, 10.5]} yaw={-0.9} />
      <Trees spots={[[-20, 2], [-23, -6], [20, 1], [23, -7], [-18, 8], [18, 9]]} t={1} seed="t7t" h={5} />
    </group>
  );
};

/* ---------------------------------------------------------------- 5 · pedras & sismo */
export const Pedras7: React.FC = () => {
  const frame = useGFrame(4);
  const fit = clamp(track7("fit.t", frame, 0), 0, 1);
  const qt = clamp(track7("quake.t", frame, 0), 0, 1);
  const qw = Math.sin(qt * Math.PI); // pulso 0→1→0: blocos dançam e REASSENTAM no fim
  const shuttle = shuttleOf(frame, 200);
  const wall = useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const c = i % 4;
    const r = Math.floor(i / 4);
    return { c, r, jx: (rand(`w${i}`) * 2 - 1) * 0.25, jy: (rand(`wy${i}`) * 2 - 1) * 0.12, rz: (rand(`wr${i}`) * 2 - 1) * 0.05 };
  }), []);
  const scafK = clamp((fit - 0.08) * 5, 0, 1);
  return (
    <group>
      <Ground r={24} skirt={18} />
      {/* v7.1: o painel SOBE fiada a fiada diante da câmera (fit), com mestres em cada etapa */}
      {wall.map((w, i) => {
        const k = clamp(fit * 3.4 - w.r * 0.95, 0, 1);
        if (k <= 0.02) return null;
        const h = (1.46 + w.jy * 0.5) * k;
        const off = Math.sin(frame * 0.55 + w.c * 1.7) * 0.06 * qw;
        const lift = Math.abs(Math.sin(frame * 0.5 + w.c)) * 0.04 * qw;
        return (
          <mesh key={i} geometry={UNIT_BOX} material={[MAT.granite, MAT.stone, mat("#b7a98f"), mat(PALETTE.stoneShade)][i % 4]} castShadow receiveShadow
            position={[-4.6 + w.c * 3.05 + w.jx + off, 0.02 + w.r * 1.48 + h / 2 + w.jy * k + lift, 0]}
            scale={[2.95 - Math.abs(w.jx), h, 2]} rotation={[0, w.jx * 0.5, w.rz * k]} />
        );
      })}
      {/* v7.1: andaime + mestre no pranchão + pau-de-carga com corda na fiada alta */}
      <Scaffold p={[3.6, 0, -1.8]} w={3} h={4.8} yaw={0.18} k={scafK} />
      <Walker pts={[[3.6, 4.72, -1.8], [3.6, 4.72, -1.8]]} u={0} color="#5d3a2a" mode="hammer" ph={0.35} moving={fit > 0.25 && fit < 0.92 ? 1 : 0} rate={1.5} opacity={clamp((fit - 0.2) * 5, 0, 1) * (1 - qw)} />
      {fit > 0.3 && fit < 0.85 ? (
        <group>
          <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[-1.6, 2.5, -2.6]} scale={[0.12, 5, 0.12]} castShadow />
          <Instanced items={[segment([-1.6, 4.9, -2.6] as Vec3, [-1.6, 3.6, -0.2] as Vec3, 0.04)]} geometry={UNIT_CYLINDER} material={mat("#5a4632")} color={null} />
        </group>
      ) : null}
      {/* bancada da pedreira a 4 m do painel */}
      <mesh geometry={UNIT_BOX} material={MAT.rock} position={[-13, 0.8, -4]} scale={[6, 1.6, 4]} castShadow receiveShadow />
      <Walker pts={[[1.2, 0.05, 3.4], [1.2, 0.05, 3.4]]} u={0} color="#5d3a2a" mode="hammer" ph={0.2} moving={fit > 0.02 && fit < 0.95 ? 1 : 0} rate={1.6} opacity={clamp(fit * 4, 0, 1) * (1 - qw)} />
      <Walker pts={[[-14.5, 1.6, -2.5], [-11.5, 1.6, -5.5]]} u={shuttle} color="#96492f" mode="carry" ph={0.6} rate={1.6} opacity={clamp(fit * 4 - 0.2, 0, 1) * (1 - qw)} />
      <Instanced
        items={[0, 1, 2].map((i) => ({ p: [-13 + i * 2.2, 1.9, -4 + (i % 2) * 1.4], s: [1.6, 0.9, 1.2], r: [0, i * 0.5, 0] }))}
        geometry={UNIT_BOX} material={MAT.granite} color={null} shadow
      />
      {/* v7.1: ferramentas + jarra perto do painel, mureta de fundo, árvores */}
      <ToolCluster p={[6.4, 0.02, 3.2]} yaw={0.8} />
      <mesh geometry={UNIT_CONE} material={mat("#8a5a3a")} position={[7.4, 0.34, 3.8]} scale={[0.42, 0.68, 0.42]} castShadow />
      <Instanced
        items={Array.from({ length: 6 }, (_, i) => ({ p: [-9 + i * 3.4, 0.42, -8 - (i % 2) * 0.9], s: [2.6, 0.84, 1.4], r: [0, (i % 3) * 0.12, 0], c: i % 2 ? PALETTE.stoneShade : "#b7a98f" }))}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow
      />
      <Trees spots={[[-16, -4], [-18, 4], [16, -3], [18, 5]]} t={1} seed="p7t" h={5} />
    </group>
  );
};

/* ---------------------------------------------------------------- 6 · água */
export const Agua7: React.FC = () => {
  const frame = useGFrame(5);
  const flow = clamp(track7("flow.t", frame, 0), 0, 1);
  return (
    <group>
      <Ground r={30} skirt={20} />
      <RidgeBackdrop z={-70} seed="a7" />
      <mesh geometry={UNIT_BOX} material={MAT.rock} position={[0, 9.6, -16.5]} scale={[4, 1, 3]} castShadow />
      <mesh geometry={UNIT_BOX} material={MAT.water} position={[0, 10.16, -16.5]} scale={[3, 0.12, 2]} />
      {/* v7.1: abrigo e qollqa guarding the spring (guardas da nascente) */}
      <Houses houses={[{ p: [5.5, 0, -18.5], w: 3, d: 2.4, h: 1.6, yaw: -0.3 }]} roofs={1} seed="a7h" />
      <Qollqa p={[8, 0, -17]} yaw={0.5} s={0.9} />
      {Array.from({ length: 16 }, (_, i) => (
        <group key={i}>
          <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.3 + i * 0.55, 14 - i * 1.9]} scale={[3, 0.6, 1.4]} castShadow receiveShadow />
          <mesh geometry={UNIT_BOX} material={MAT.water} position={[0, 0.62 + i * 0.55, 14 - i * 1.9]} scale={[2.4, 0.1, 1.0]} />
        </group>
      ))}
      {Array.from({ length: 3 }, (_, i) => {
        const u = clamp(flow * 1.15 - i * 0.3, 0, 1);
        return <mesh key={`h${i}`} geometry={UNIT_BOX} material={mat("#cfeaff", { transparent: true, opacity: 0.75 })} position={[0, lerp(9.4, 0.74, u), lerp(-15, 14, u)]} scale={[0.7, 0.12, 0.9]} />;
      })}
      {/* v7.1: dois ramais laterais com fluxo escalonado + pontos de fluxo */}
      <WaterSegment a={[1.7, 3.44, 4.5]} b={[8.5, 3.44, 4.5]} r={0.07} opacity={0.85} />
      <WaterSegment a={[-1.7, 6.19, -5]} b={[-8.5, 6.19, -5]} r={0.07} opacity={0.85} />
      <FlowDot a={[1.7, 3.5, 4.5]} b={[8.5, 3.5, 4.5]} u={clamp(flow * 1.3 - 0.25, 0, 1)} s={0.4} />
      <FlowDot a={[-1.7, 6.25, -5]} b={[-8.5, 6.25, -5]} u={clamp(flow * 1.3 - 0.5, 0, 1)} s={0.4} />
      {/* v7.1: bacia de captação no pé: anel de pedra, lâmina, jarras, aguadeiro, escada lateral, juncos */}
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.3, 15.5]} scale={[4.6, 0.6, 0.5]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.3, 17.6]} scale={[4.6, 0.6, 0.5]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[-2.2, 0.3, 16.55]} scale={[0.5, 0.6, 2.6]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[2.2, 0.3, 16.55]} scale={[0.5, 0.6, 2.6]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.water} position={[0, 0.42, 16.55]} scale={[3.9, 0.1, 1.6]} />
      <mesh geometry={UNIT_CONE} material={mat("#8a5a3a")} position={[3, 0.35, 16.9]} scale={[0.45, 0.7, 0.45]} castShadow />
      <mesh geometry={UNIT_CONE} material={mat("#9a6a4a")} position={[3.5, 0.3, 16.2]} scale={[0.38, 0.6, 0.38]} castShadow />
      <Walker pts={[[2.6, 0.1, 18.4], [2.6, 0.1, 18.4]]} u={0} color="#7a4a22" mode="carry" ph={0.5} rate={1} opacity={clamp((flow - 0.45) * 4, 0, 1)} />
      <StepRun x={2.9} z0={13.6} y0={0} n={8} rise={0.55} dz={1.9} w={1.2} />
      <Instanced
        items={Array.from({ length: 10 }, (_, i) => {
          const k = clamp(flow * 1.6 - i * 0.1, 0, 1);
          return { p: [(i % 2 ? -1 : 1) * (2.6 + (i % 3) * 0.3), 0.3 + 0.45 * k, 15.2 + (i % 4) * 0.9], s: [0.12, 0.9 * k, 0.12], c: "#4c6b3c" };
        })}
        geometry={UNIT_BOX} material={MAT.crop} color={null}
      />
    </group>
  );
};

/* ---------------------------------------------------------------- 7 · abandono */
export const Abandono7: React.FC = () => {
  const frame = useGFrame(6);
  const veg = clamp(track7("veg.t", frame, 0), 0, 1);
  const spots = useMemo(() => Array.from({ length: 18 }, (_, i) => [(rand(`v7${i}`) * 2 - 1) * 16, (rand(`v7z${i}`) * 2 - 1) * 14] as [number, number]), []);
  const tuftSpots = useMemo(() => Array.from({ length: 16 }, (_, i) => [-7 + (i % 8) * 2 + rand(`ab${i}`) * 1.2, 1.19 + Math.floor(i / 8) * 1.1 + 0.07, 8.2 - Math.floor(i / 8) * 3.4 + rand(`abz${i}`) * 1.4] as [number, number, number]), []);
  const exitU = clamp(veg * 1.25 - 0.05, 0, 1);
  const fam = walkPoint([[-12, 0.1, -2], [-12, 0.1, 26]] as Vec3[], clamp(exitU - 0.22, 0, 1));
  return (
    <group>
      <Ground r={30} skirt={22} />
      <RidgeBackdrop z={-66} seed="r7" landmark />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[-6, 1.2, -2]} scale={[8, 2.4, 1]} rotation={[0, 0.2, 0]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[4, 0.9, 2]} scale={[6, 1.8, 1]} rotation={[0, -0.3, 0]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[-2, 0.5, 6]} scale={[5, 1, 1]} rotation={[0, 0.5, 0.35]} castShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[8, 1.4, -6]} scale={[4, 2.8, 1]} castShadow receiveShadow />
      {/* v7.1: vigas do teto caídas sobre as paredes + entulho junto ao muro tombado */}
      <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[-6, 2.5, -1.4]} rotation={[0, 0.2, 1.35]} scale={[0.14, 3.6, 0.14]} castShadow />
      <mesh geometry={UNIT_CYLINDER} material={mat("#7a5a3a")} position={[4, 1.9, 2.5]} rotation={[0, -0.3, 1.2]} scale={[0.12, 3, 0.12]} castShadow />
      <Instanced
        items={Array.from({ length: 8 }, (_, i) => ({ p: [-3 + rand(`rb${i}`) * 5, 0.16 + rand(`ry2${i}`) * 0.3, 6.8 + rand(`rz${i}`) * 1.6], s: [0.5 + rand(`rs2${i}`) * 0.5, 0.32, 0.44], r: [0, rand(`rr${i}`) * 3, 0], c: i % 2 ? PALETTE.stoneShade : "#b7a98f" }))}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow
      />
      {Array.from({ length: 2 }, (_, i) => (
        <group key={i}>
          <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.55 + i * 1.1, 10 - i * 3.4]} scale={[16, 1.1, 0.9]} receiveShadow />
          <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.15 + i * 1.1, 8.2 - i * 3.4]} scale={[16, 0.16, 3]} receiveShadow />
        </group>
      ))}
      <CropTufts spots={tuftSpots} t={veg} seed="ab7c" />
      <Trees spots={spots} t={veg} seed="r7t" h={5} />
      {/* v7.1: a última família sai andando (gente + lhama de carga), aves sobem */}
      <Walker pts={[[-12, 0.1, -2], [-12, 0.1, 26]]} u={exitU} color="#7a4a22" mode="carry" ph={0.3} rate={1.4} />
      <Walker pts={[[-13.4, 0.1, -2], [-13.4, 0.1, 26]]} u={clamp(exitU - 0.1, 0, 1)} color="#8f3b2c" mode="walk" ph={0.7} rate={1.3} />
      <group position={[fam.p[0], fam.p[1], fam.p[2]]} rotation={[0, fam.yaw, 0]}>
        <LlamaS p={[0, 0, 0]} yaw={0} grazing={false} frame={frame} cargo />
      </group>
      <Birds frame={frame} n={3} y={11} rise={veg * 7} />
    </group>
  );
};

/* ---------------------------------------------------------------- 8 · hoje */
export const Hoje7: React.FC = () => {
  const g = useGFrame(7);
  const local = g - G6[7]; // frame local da cena 8
  const houses: HouseSpec[] = [
    { p: [-6, 4.34, -3.2], w: 4, d: 3, h: 2.2, yaw: 0.3 },
    { p: [1, 4.34, -4.6], w: 3.4, d: 2.8, h: 2, yaw: -0.2 },
    { p: [7, 4.34, -2.4], w: 4.4, d: 3.2, h: 2.4, yaw: 0.1 },
  ];
  const treeSpots = useMemo(() => Array.from({ length: 10 }, (_, i) => [(i % 2 ? 1 : -1) * (13 + rand(`h8${i}`) * 11), 18 + rand(`h8z${i}`) * 8] as [number, number]), []);
  return (
    <group>
      <Ground r={34} skirt={22} />
      <RidgeBackdrop z={-66} seed="h8" landmark />
      {Array.from({ length: 4 }, (_, i) => (
        <group key={i}>
          <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.55 + i * 1.05, 4 - i * 2.6]} scale={[24, 1.05, 0.9]} castShadow receiveShadow />
          <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.15 + i * 1.05, 2.4 - i * 2.6]} scale={[24, 0.14, 2.4]} receiveShadow />
        </group>
      ))}
      <Houses houses={houses} roofs={1} seed="h8h" />
      {/* v7.1: andaime de restauração na casa do meio (conservação ativa) */}
      <Scaffold p={[1, 4.34, -3]} w={4} h={3.4} yaw={-0.2} k={clamp((local - 20) / 40, 0, 1)} />
      <mesh geometry={UNIT_BOX} material={MAT.path} position={[0, 0.05, 12]} scale={[30, 0.1, 6]} receiveShadow />
      <Walker pts={[[14, 0.1, 12], [-14, 0.1, 12]]} u={clamp(local / 380, 0, 1)} color="#38507a" mode="walk" ph={0.2} rate={1.6} />
      <Walker pts={[[14, 0.1, 13.4], [-14, 0.1, 13.4]]} u={clamp(local / 420 - 0.12, 0, 1)} color="#7a3850" mode="walk" ph={0.6} rate={1.5} />
      {/* v7.1: casal de visitantes + guia, lhamas soltas, placas do circuito, escada ao terraço */}
      <Walker pts={[[-14, 0.1, 10.8], [14, 0.1, 10.8]]} u={clamp(local / 400 - 0.3, 0, 1)} color="#3a6a5a" mode="walk" ph={0.9} rate={1.4} />
      <Walker pts={[[-14, 0.1, 14.4], [14, 0.1, 14.4]]} u={clamp(local / 430 - 0.42, 0, 1)} color="#5a4a6a" mode="walk" ph={0.15} rate={1.3} />
      <Walker pts={[[-14, 0.1, 14.9], [14, 0.1, 14.9]]} u={clamp(local / 430 - 0.47, 0, 1)} color="#6a5a3a" mode="walk" ph={0.5} rate={1.3} />
      <Walker pts={[[2, 0.1, 10.6], [2, 0.1, 10.6]]} u={0} color="#507a38" mode="photo" ph={0.4} rate={1} opacity={clamp((local - 40) / 30, 0, 1)} />
      <LlamaGraz p={[-10, 0.1, 8.6]} yaw={0.7} />
      <LlamaGraz p={[11, 0.1, 7.6]} yaw={-0.8} />
      {[[-8, 10.2], [6, 15.2]].map(([x, z], i) => (
        <group key={i}>
          <mesh geometry={UNIT_CYLINDER} material={mat("#7a5a2f")} position={[x, 0.8, z]} scale={[0.07, 1.5, 0.07]} />
          <mesh geometry={UNIT_BOX} material={mat("#e8e4da")} position={[x + 0.35, 1.35, z]} scale={[0.8, 0.5, 0.06]} />
        </group>
      ))}
      <StepRun x={-11.4} z0={9.4} y0={0.1} n={4} rise={0.3} dz={1.1} w={2} />
      <Trees spots={treeSpots} t={1} seed="h8t" h={5} />
      <mesh geometry={UNIT_CYLINDER} material={mat("#e8e4da")} position={[12, 1.3, 9]} scale={[0.09, 2.6, 0.09]} />
      <mesh geometry={UNIT_BOX} material={mat("#2f6db3")} position={[12.5, 2.3, 9]} scale={[1.1, 0.7, 0.06]} />
    </group>
  );
};
