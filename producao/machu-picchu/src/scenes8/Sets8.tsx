// Sets8.tsx — v8 "A jornada de uma pedra": oito mini-mundos contando a viagem de UM bloco
// de granito (pedra-herói, tom claro #cfc4ae) da pedreira até a parede que o mundo fotografa.
// Regras do projeto: só materiais opacos, folgas >= 4 cm, bases enterradas, agente visível
// antes de qualquer prop móvel, ciclos <= ~0,5 Hz, 1º plano escuro p/ profundidade.
import { PALETTE } from "../theme";
import { clamp, lerp, rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, UNIT_CONE, segment, type Instance } from "../components/Instanced";
import { track8 } from "../data/scenesV8";
import { CropTufts, Ground, Houses, Llama, MAT, Trees, Walker, mat, useGFrame, walkPoint, type HouseSpec } from "../scenes6/setlib";

const HERO = "#cfc4ae";
const HERO_DARK = "#b3a68d";
const shuttleOf = (g: number, period = 240) => 1 - Math.abs(1 - 2 * ((g % period) / period));

/** Silhueta escura de 1º plano (capim/rocha) para profundidade — estática e opaca. */
const Foreground8: React.FC<{ seed: string }> = ({ seed }) => (
  <Instanced
    items={Array.from({ length: 7 }, (_, i) => ({
      p: [(i % 2 ? -1 : 1) * (9 + rand(`${seed}x${i}`) * 4), -1.4 - rand(`${seed}y${i}`) * 0.4, 7 + rand(`${seed}z${i}`) * 2],
      s: [1.4 + rand(`${seed}s${i}`) * 1.2, 2 + rand(`${seed}h${i}`) * 1.4, 1],
      r: [0.2, rand(`${seed}r${i}`) * 3, 0.3],
      c: i % 3 === 2 ? "#20301c" : "#182614",
    }))}
    geometry={UNIT_CONE} material={mat("#ffffff")} color={null}
  />
);

/** Cristais de montanha em 3 planos com perspectiva aérea (mais claro = mais longe). */
const LayerRidges8: React.FC = () => (
  <group>
    {([["#6f8f5e", -34, 16], ["#8fae83", -50, 20], ["#b4c9ab", -68, 24]] as [string, number, number][]).map(([c, z, h], i) => (
      <group key={i} position={[0, 0, z]}>
        {[-30, -10, 12, 30].map((x, k) => (
          <mesh key={k} geometry={UNIT_CONE} material={mat(c)} position={[x + (k % 2) * 6, h / 2 - 1, (k % 2) * 6]} scale={[16 + k * 3, h + (k % 2) * 5, 14]} />
        ))}
      </group>
    ))}
  </group>
);

/** A pedra-herói: bloco claro com faixa escura (identidade visual através das cenas). */
const HeroBlock8: React.FC<{ p: Vec3; r?: Vec3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={UNIT_BOX} material={mat(HERO)} position={[0, 0, 0]} scale={[2.6, 1.6, 1.8]} castShadow receiveShadow />
    <mesh geometry={UNIT_BOX} material={mat(HERO_DARK)} position={[0, 0.2, 0.93]} scale={[1.7, 0.5, 0.06]} />
  </group>
);

const Birds8: React.FC<{ frame: number; n?: number; y?: number }> = ({ frame, n = 3, y = 14 }) => (
  <Instanced
    items={Array.from({ length: n }, (_, i) => {
      const u = ((frame * 0.4 + i * 23 + rand(`b8${i}`) * 40) % 60) / 60;
      const bx = -30 + u * 60;
      const by = y + Math.sin(u * Math.PI * 2 + i * 2) * 1.1 + i * 1.5;
      return [
        { p: [bx, by, -24 - i * 4], s: [0.5, 0.12, 0.2], c: "#2f2b26" },
        { p: [bx - 0.42, by + 0.12, -24 - i * 4], s: [0.5, 0.07, 0.16], r: [0, 0, 0.5], c: "#2f2b26" },
        { p: [bx + 0.42, by + 0.12, -24 - i * 4], s: [0.5, 0.07, 0.16], r: [0, 0, -0.5], c: "#2f2b26" },
      ] as Instance[];
    }).flat()}
    geometry={UNIT_BOX} material={mat("#ffffff")} color={null}
  />
);

const ToolCluster8: React.FC<{ p: Vec3; yaw?: number }> = ({ p, yaw = 0 }) => (
  <group position={p} rotation={[0, yaw, 0]}>
    <mesh geometry={UNIT_CONE} material={mat("#8a6a3a")} position={[0, 0.28, 0]} scale={[0.5, 0.56, 0.5]} castShadow />
    <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[0.4, 0.08, -0.7]} rotation={[0, 0, Math.PI / 2]} scale={[0.06, 1.8, 0.06]} />
    <mesh geometry={UNIT_CYLINDER} material={mat("#5a4632")} position={[-0.8, 0.1, 0.4]} scale={[0.34, 0.16, 0.34]} />
  </group>
);

/* ------------------------------------------------------------ 1 · a crista */
export const Crista8: React.FC = () => {
  const frame = useGFrame(0);
  const cityOn = clamp(track8("city.on", frame, 0), 0, 1);
  const houses: HouseSpec[] = [
    { p: [-3.4, 2.2, -13], w: 3.6, d: 2.9, h: 2.0, yaw: 0.2 },
    { p: [1, 2.2, -14.2], w: 3.2, d: 2.7, h: 1.8, yaw: -0.3 },
    { p: [4.6, 2.2, -12.6], w: 3.9, d: 2.9, h: 2.1, yaw: 0.1 },
  ];
  return (
    <group>
      <Ground r={30} skirt={22} />
      <LayerRidges8 />
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.1, -13]} scale={[14, 2.2, 8]} receiveShadow castShadow />
      {Array.from({ length: 3 }, (_, i) => (
        <group key={i}>
          <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, (1.4 - i * 0.45) / 2, -8.4 + i * 2.1]} scale={[17 + i * 2, 1.4 - i * 0.45, 0.8]} castShadow receiveShadow />
          <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 1.4 - i * 0.45 + 0.07, -7.1 + i * 2.1]} scale={[17 + i * 2, 0.14, 2.4]} receiveShadow />
        </group>
      ))}
      <group position={[0, 2.2, 0]}>
        {houses.map((h, i) => {
          const k = clamp(cityOn * 3 - i * 0.5, 0, 1);
          return k > 0.02 ? <Houses key={i} houses={[{ ...h, h: h.h * k }]} roofs={1} seed={`c8h${i}`} /> : null;
        })}
      </group>
      {cityOn > 0.4 ? (
        <group>
          <mesh geometry={UNIT_CYLINDER} material={mat("#c9b280")} position={[-6.4, 3.1, -12]} scale={[1.2, 1.8, 1.2]} castShadow />
          <mesh geometry={UNIT_CONE} material={mat("#8a6a3a")} position={[-6.4, 4.45, -12]} scale={[1.5, 0.9, 1.5]} castShadow />
          <Llama p={[-5, 2.27, -11]} yaw={0.8} grazing frame={frame} />
          <Llama p={[6, 2.27, -11.4]} yaw={-0.6} grazing frame={frame} />
        </group>
      ) : null}
      <Walker pts={[[-6, 2.27, -10.2], [6, 2.27, -10.2]]} u={shuttleOf(frame, 340)} color="#7a4a22" mode="walk" ph={0.3} rate={1.2} opacity={clamp(cityOn * 6, 0, 1)} />
          <Walker pts={[[-6.4, 2.27, -10.9], [-1.5, 2.27, -11.1]]} u={shuttleOf(frame + 90, 260)} color="#8f3b2c" mode="carry" ph={0.7} rate={1.0} skin="#8a5a30" opacity={clamp((frame - 110) / 20, 0, 1)} />
      <Birds8 frame={frame} y={15} n={3} />
      <Foreground8 seed="c8f" />
    </group>
  );
};

/* ------------------------------------------------------------ 2 · pedreira */
export const Pedreira8: React.FC = () => {
  const frame = useGFrame(1);
  const cut = clamp(track8("cut.t", frame, 0), 0, 1);
  const rollers = clamp(track8("rollers.t", frame, 0), 0, 1);
  const hx = lerp(-1.5, 1.6, cut); // a pedra-herói se separa da face
  return (
    <group>
      <Ground r={26} skirt={18} />
      <LayerRidges8 />
      {/* face de rocha com estratos */}
      <mesh geometry={UNIT_BOX} material={MAT.rock} position={[-4, 3.4, -9]} scale={[13, 6.8, 5]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={mat(PALETTE.stoneShade)} position={[-4, 2.2, -6.42]} scale={[13, 0.3, 0.16]} />
      <mesh geometry={UNIT_BOX} material={mat(PALETTE.stoneShade)} position={[-4, 4.4, -6.42]} scale={[13, 0.24, 0.16]} />
      <mesh geometry={UNIT_BOX} material={MAT.granite} position={[-4, 1.0, -7.2]} scale={[13, 2.0, 2.4]} castShadow receiveShadow />
      {/* a pedra-herói desliza para fora da rocha-mãe */}
      <HeroBlock8 p={[-2.2 + hx, 0.85, -5.4]} r={[0, 0.25, 0]} />
      {/* três cinzeladores (visíveis desde o 1º quadro) + mestre apontando */}
      <Walker pts={[[-0.6, 0.05, -4.0], [-0.6, 0.05, -4.0]]} u={0} color="#5d3a2a" mode="hammer" ph={0.2} moving={1} rate={0.5} />
      <Walker pts={[[0.9, 0.05, -4.0], [0.9, 0.05, -4.0]]} u={0} color="#8f3b2c" mode="hammer" ph={0.6} moving={1} rate={0.5} skin="#8a5a30" />
      {/* cunhas cravadas na face + lascas que saltam a cada golpe */}
      <Instanced
        items={[-0.6, 0.9, 0.1].map((hx2) => ({ p: [hx2, 1.15, -4.5], s: [0.1, 0.3, 0.1], c: "#9aa0a6" }))}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null}
      />
      <Instanced
        items={[0, 1, 2].map((i) => {
          const hx2 = [-0.6, 0.9, 0.1][i];
          const rt = [0.5, 0.5, 0.45][i];
          const ph2 = [0.2, 0.6, 0.9][i];
          const pop = Math.max(0, Math.sin((frame * rt / 30 + ph2) * Math.PI * 2));
          return { p: [hx2 + 0.3, 1.2 - 0.55 * pop, -4.35 + 0.25 * pop], s: [0.12 + 0.16 * pop, 0.12 + 0.16 * pop, 0.1 + 0.14 * pop], r: [pop * 2, i, pop], c: "#c9bfa8" };
        })}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null}
      />
      <Walker pts={[[-1.4, 0.05, -3.0], [-7.6, 0.05, 0.8]]} u={shuttleOf(frame + 130, 230)} color="#96492f" mode="carry" ph={0.9} rate={0.95} skin="#c98d5a" opacity={clamp(cut * 4 - 0.3, 0, 1)} />
      <Walker pts={[[2.6, 0.05, -3.4], [2.6, 0.05, -3.4]]} u={0} color="#7a4a22" mode="photo" ph={0.4} rate={0.4} opacity={clamp(cut * 4, 0, 1)} />
      <Walker pts={[[-11, 0.05, 6.5], [11, 0.05, 7.5]]} u={clamp(frame / 360, 0, 1)} color="#4a3a2a" mode="walk" ph={0.15} rate={1.1} />
      {/* lascas pipocam no corte; pó opaco sobe e some */}
      <Instanced
        items={Array.from({ length: 5 }, (_, i) => {
          const k = clamp(cut * 4 - i * 0.5, 0, 1);
          const kk = k * (1 - clamp((cut - 0.6) * 3, 0, 1));
          return { p: [-1.4 + i * 0.5, 0.5 + kk * 1.1, -4.6 + (i % 2) * 0.5], s: [0.26 * kk, 0.26 * kk, 0.26 * kk], r: [0, i, 0], c: "#a89e8c" };
        })}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null}
      />
      {cut > 0.15 && cut < 0.8 ? (
        <Instanced
          items={[0, 1, 2].map((i) => ({ p: [-1.2 + i * 0.7, 0.4 + cut * 1.6 + i * 0.3, -4.9], s: [0.5 - cut * 0.3, 0.5 - cut * 0.3, 0.5 - cut * 0.3], c: "#c9bfa8" }))}
          geometry={UNIT_CONE} material={mat("#ffffff")} color={null}
        />
      ) : null}
      {/* retireiros: levam blocos soltos da face até a pilha, ida e volta, sincronizados com o corte */}
      {[0, 1].map((i) => {
        const w = clamp((cut - 0.18 - i * 0.38) / 0.42, 0, 1);
        const u = 1 - Math.abs(1 - 2 * w);
        const pt = walkPoint(RETIRO, u);
        const indo = w < 0.5;
        return (
          <group key={`ret${i}`}>
            <Walker pts={RETIRO} u={u} color={i ? "#4a3a5a" : "#3a5a4a"} mode="carry" ph={0.2 + i * 0.5} rate={1.0} opacity={clamp((cut - 0.16 - i * 0.38) * 12, 0, 1)} />
            {indo && w > 0.02 ? <mesh geometry={UNIT_BOX} material={mat("#c9bfa8")} position={[pt.p[0], pt.p[1] + 1.95, pt.p[2]]} scale={[0.55, 0.45, 0.5]} castShadow /> : null}
          </group>
        );
      })}
      {/* pilha de blocos retirados cresce conforme os retireiros completam a ida */}
      <Instanced
        items={[0, 1, 2].map((i) => {
          const k = clamp((cut - 0.39 - i * 0.19) * 8, 0, 1);
          return { p: [-6.6 + (i % 2) * 0.9, 0.25 * k, 1.6 + Math.floor(i / 2) * 0.8], s: [0.8 * k, 0.5 * k, 0.7 * k], r: [0, i * 0.7, 0], c: "#c9bfa8" };
        })}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow
      />
      {/* fim da cena: equipe prepara os roletes (agentes antes do movimento da cena 3) */}
      {Array.from({ length: 3 }, (_, i) => {
        const k = clamp(rollers * 3 - i * 0.6, 0, 1);
        return (
          <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} rotation={[0, 0, Math.PI / 2]}
            position={[-0.6 + i * 1.1, 0.16, lerp(-2.4, -3.9, k)]} scale={[0.16, 2.2, 0.16]} castShadow />
        );
      })}
      <Walker pts={[[1.4, 0.05, -2.6], [1.4, 0.05, -2.6]]} u={0} color="#a3562b" mode="carry" ph={0.5} rate={1.4} opacity={clamp(rollers * 4, 0, 1)} />
      <Walker pts={[[0.2, 0.05, -2.2], [0.2, 0.05, -2.2]]} u={0} color="#7a4a22" mode="carry" ph={0.8} rate={1.3} opacity={clamp(rollers * 4 - 0.5, 0, 1)} />
      <ToolCluster8 p={[3.4, 0.02, -4.6]} yaw={0.6} />
      <Birds8 frame={frame} y={13} />
      <Foreground8 seed="p8f" />
    </group>
  );
};

/* ------------------------------------------------------------ 3 · a viagem */
const BRIDGE_N: Vec3[] = [[-12, 0.15, -1.1], [-8, 0.15, -1.1], [-7.6, 0.55, -1.1], [-3.4, 0.55, -1.1], [-3, 0.15, -1.1], [1, 0.15, -1.1]];
const BRIDGE_S: Vec3[] = [[1, 0.15, 1.1], [-3, 0.15, 1.1], [-3.4, 0.55, 1.1], [-7.6, 0.55, 1.1], [-8, 0.15, 1.1], [-12, 0.15, 1.1]];
const RETIRO: Vec3[] = [[-1.2, 0.05, -3.4], [-4.2, 0.05, -1.4], [-6.6, 0.05, 1.6]];
const DRAG: Vec3[] = [
  [-16, 0.35, 0], [-13, 0.35, 0], [-10, 0.35, 0], [-7, 0.35, 0],
  [-4, 0.35, 0], [-1, 0.35, 0], [2, 0.35, 0], [5, 0.35, 0],
  [8, 0.35, -0.2],
  [8.6, 0.55, -0.64], [9.2, 0.55, -1.08],
  [9.8, 1.15, -1.52], [10.4, 1.15, -1.96],
  [11.0, 1.75, -2.4], [11.6, 1.75, -2.84],
  [12.2, 2.35, -3.28], [12.8, 2.35, -3.72],
  [13.4, 2.95, -4.16], [14.0, 2.95, -4.6],
  [16.5, 3.2, -5.4], [18.5, 3.4, -5.8],
];
export const Viagem8: React.FC = () => {
  const frame = useGFrame(2);
  const bridge = clamp(track8("bridge.t", frame, 0), 0, 1);
  const ramp = clamp(track8("ramp.t", frame, 0), 0, 1);
  const drag = clamp(track8("drag.t", frame, 0), 0, 1);
  const hero = walkPoint(DRAG, drag);
  const PP = [0, 1, 2, 3].map((i) => walkPoint(DRAG, clamp(drag + 0.05 + i * 0.035, 0, 1)));
  const PE = [0, 1].map((i) => walkPoint(DRAG, clamp(drag - 0.12 - i * 0.04 - 0.04 * clamp((drag - 0.32) / 0.12, 0, 1), 0, 1)));
  const ropeFade = clamp((drag - 0.02) * 40, 0, 1) * (1 - clamp((drag - 0.9) * 10, 0, 1));
  const cY = Math.cos(hero.yaw);
  const sY = Math.sin(hero.yaw);
  return (
    <group>
      <Ground r={34} skirt={20} />
      <LayerRidges8 />
      {/* leito do rio + margens; ponte construída no início POR dois operários */}
      <mesh geometry={UNIT_BOX} material={MAT.water} position={[-5.5, -0.15, 0]} scale={[4.4, 0.1, 10]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[-13, 0.06, 0]} scale={[12, 0.12, 12]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[3, 0.06, 0]} scale={[16, 0.12, 12]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={mat("#6b4a2f")} position={[-5.5, lerp(-1.4, 0.42, bridge), 0]} scale={[4.8, 0.2, 2.4]} castShadow receiveShadow />
      {bridge > 0.5 ? (
        <group>
          <mesh geometry={UNIT_BOX} material={mat("#8a6a3a")} position={[-5.5, 0.85, -1.1]} scale={[4.8, 0.45, 0.12]} castShadow />
          <mesh geometry={UNIT_BOX} material={mat("#8a6a3a")} position={[-5.5, 0.85, 1.1]} scale={[4.8, 0.45, 0.12]} castShadow />
        </group>
      ) : null}
      <Walker pts={BRIDGE_N} u={shuttleOf(frame + 30, 300)} color="#5d3a2a" mode="carry" ph={0.2} rate={1.0} skin="#8a5a30" opacity={clamp(bridge * 6 - 1, 0, 1)} />
      <Walker pts={BRIDGE_S} u={shuttleOf(frame + 180, 340)} color="#8f3b2c" mode="walk" ph={0.6} rate={0.95} skin="#c98d5a" opacity={clamp(bridge * 6 - 1, 0, 1)} />
      <Instanced
        items={[(() => {
          const bp = walkPoint(BRIDGE_S, shuttleOf(frame + 180, 340));
          const dx = Math.cos(bp.yaw);
          const dz = -Math.sin(bp.yaw);
          return segment([bp.p[0] - dx, bp.p[1] + 1.45, bp.p[2] - dz] as Vec3, [bp.p[0] + dx, bp.p[1] + 1.45, bp.p[2] + dz] as Vec3, 0.09);
        })()]}
        geometry={UNIT_CYLINDER} material={mat("#8a6a3a")} color={null}
      />
      {/* rampa a leste: nasce antes do bloco chegar */}
      <Instanced
        items={Array.from({ length: 5 }, (_, i) => {
          const k = clamp(ramp * 5 - i, 0, 1);
          return { p: [8 + i * 1.2, ((i + 1) * 0.6 * k) / 2 - 0.05, -1.2 - i * 0.7], s: [3.4, (i + 1) * 0.6 * k, 1.6], c: i % 2 ? PALETTE.soil : "#7a6248" };
        })}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow
      />
      <Walker pts={[[9, 0.1, 1.6], [12, 0.1, 1.6]]} u={shuttleOf(frame, 240)} color="#96492f" mode="carry" ph={0.4} rate={1.0} opacity={clamp(ramp * 5, 0, 1) * (1 - clamp((ramp - 0.95) * 20, 0, 1))} />
      {/* trenó + roletes girando + pedra-herói */}
      <group position={[hero.p[0], hero.p[1], hero.p[2]]} rotation={[0, hero.yaw, 0]}>
        <mesh geometry={UNIT_BOX} material={mat("#6b4a2f")} position={[0, -0.12, 0]} scale={[3.2, 0.16, 2.2]} castShadow />
        {[-0.9, 0, 0.9].map((z, i) => (
          <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#8a6a3a")} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.3, z]} scale={[0.14, 2.6, 0.14]} />
        ))}
        <HeroBlock8 p={[0, 0.85, 0]} />
        {/* cordas até os puxadores */}
        <Instanced
          items={[0, 1].map((i) => segment([1.4, 0.9, i ? 0.6 : -0.6] as Vec3, [3.2 + i * 0.6, 1.0, i ? 0.9 : -0.9] as Vec3, 0.05))}
          geometry={UNIT_CYLINDER} material={mat("#5a4632")} color={null}
        />
      </group>
      {/* varas de empurre atrás do trenó */}
      <Instanced
        items={[0, 1].map((i) =>
          segment(
            [hero.p[0] - 1.5 * cY + (i ? 0.5 : -0.5) * sY, hero.p[1] + 0.8, hero.p[2] - 1.5 * sY + (i ? 0.5 : -0.5) * cY] as Vec3,
            [PE[i].p[0], PE[i].p[1] + 1.05, PE[i].p[2]] as Vec3,
            0.045,
          ),
        )}
        geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} color={null}
      />
      {/* cordas esticadas do trenó até as mãos de cada puxador */}
      <Instanced
        items={[0, 1, 2, 3].map((i) =>
          segment(
            [hero.p[0] + 1.5 * cY + (i < 2 ? -0.5 : 0.5) * sY, hero.p[1] + 0.85, hero.p[2] + 1.5 * sY + (i < 2 ? -0.5 : 0.5) * cY] as Vec3,
            [PP[i].p[0], PP[i].p[1] + 1.05, PP[i].p[2]] as Vec3,
            0.035,
          ),
        )}
        geometry={UNIT_CYLINDER} material={mat("#5a4632")} color={null}
      />
      {/* 4 puxadores à frente (2 com bloco na cabeça, 2 com fardo nas costas), 2 empurradores atrás */}
      {[0, 1, 2, 3].map((i) => (
        <group key={i}>
          <Walker pts={DRAG} u={clamp(drag + 0.05 + i * 0.035, 0, 1)} color={["#8f3b2c", "#a3562b", "#7a4a22", "#96492f"][i]} skin={["#b5793f", "#8a5a30", "#c98d5a", "#9c6b3a"][i]} mode={i % 2 ? "walk" : "carry"} ph={i * 0.4} rate={1.1} opacity={ropeFade} />
          {i % 2 === 1 ? (
            <mesh geometry={UNIT_BOX} material={mat(i === 1 ? "#a8823f" : "#8f6a35")} position={[PP[i].p[0] - 0.22 * sY, PP[i].p[1] + 1.42, PP[i].p[2] - 0.22 * cY]} rotation={[0.22, PP[i].yaw, 0.08]} scale={[0.5, 0.62, 0.34]} castShadow />
          ) : null}
        </group>
      ))}
      {/* ultimeiro sobe com a cena já fechando e espera no topo (para de andar ao chegar) */}
      <Walker pts={DRAG} u={clamp(drag * 1.53 - 0.68, 0, 0.85)} color="#7a3850" mode="carry" ph={0.15} rate={0.8} skin="#b5793f" opacity={clamp((drag - 0.68) * 30, 0, 1)} />
      {[0, 1].map((i) => (
        <Walker key={`e${i}`} pts={DRAG} u={clamp(drag - 0.12 - i * 0.04 - 0.04 * clamp((drag - 0.32) / 0.12, 0, 1), 0, 1)} color={["#5d3a2a", "#7a3850"][i]} skin={i ? "#c98d5a" : "#8a5a30"} mode="carry" ph={0.3 + i * 0.5} rate={1.1} opacity={clamp((drag - 0.08) * 40, 0, 1) * (1 - clamp((drag - 0.9) * 10, 0, 1))} />
      ))}
      <Llama p={[6, 0.12, 5]} yaw={-0.9} grazing frame={0} />
      <Birds8 frame={frame} y={12} />
      <Foreground8 seed="v8f" />
    </group>
  );
};

/* ------------------------------------------------------------ 4 · o subsolo */
export const Subsolo8: React.FC = () => {
  const frame = useGFrame(3);
  const layers = clamp(track8("layers.t", frame, 0), 0, 1);
  const pour = clamp(track8("pour.t", frame, 0), 0, 1);
  const LAY: [string, number][] = [["#6b4a2f", 0], ["#c9b280", 1], ["#8d9299", 2], ["#4a3a2c", 3]];
  return (
    <group>
      {/* cut-away: laje distante (topo 0) + degrau do lado da câmera (topo -5,2); trincheira aberta entre eles */}
      <mesh geometry={UNIT_BOX} material={mat(PALETTE.soil)} position={[0, -4, -13.6]} scale={[48, 8, 20.8]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 0.07, -6.1]} scale={[36, 0.14, 5.8]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={mat(PALETTE.soil)} position={[0, -11.2, 13.6]} scale={[48, 8, 20.8]} receiveShadow />
      {/* piso da trincheira */}
      <mesh geometry={UNIT_BOX} material={mat(PALETTE.soil)} position={[0, -7.3, -0.4]} scale={[20, 0.7, 7.2]} receiveShadow />
      {/* camadas deslizam para dentro, de baixo para cima */}
      {LAY.map(([c, i]) => {
        const k = clamp(layers * 4.5 - (3 - i) * 0.85, 0, 1);
        const x = lerp(-12, 0, k);
        return (
          <mesh key={i} geometry={UNIT_BOX} material={mat(c)} position={[x, -0.9 - i * 1.5, -1]} scale={[18, 1.4, 6]} receiveShadow />
        );
      })}
      {/* brita vertida sobre as camadas (cai e assenta) */}
      <Instanced
        items={Array.from({ length: 12 }, (_, i) => {
          const u = clamp(pour * 1.6 - i * 0.08, 0, 1);
          const y = lerp(0.4, -3.6 - (i % 3) * 0.35, u);
          return { p: [-3.5 + (i % 6) * 1.4 + rand(`g8${i}`) * 0.5, y, -2.4 + (i % 2) * 1.2], s: [0.5, 0.4, 0.4], r: [0, i * 0.6, 0], c: i % 2 ? "#9aa0a6" : "#7d848b" };
        })}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow
      />
      {/* dreno na base: canal de pedra aparelhada (fiadas alternadas), leito de brita e água contínua */}
      <mesh geometry={UNIT_BOX} material={mat("#3a2f26")} position={[0, -6.98, 2.6]} scale={[16, 0.12, 1.3]} />
      <Instanced
        items={[0, 1].flatMap((row) =>
          Array.from({ length: 10 }, (_, i) => ({
            p: [-7.6 + i * 1.7 + (row ? 0.85 : 0), -6.62, row ? 3.18 : 2.02],
            s: [1.55, 0.55, 0.34],
            c: (i + row) % 2 ? "#8d9299" : "#7d848b",
          })),
        )}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow
      />
      <Instanced
        items={Array.from({ length: 9 }, (_, i) => ({
          p: [-6.8 + i * 1.7 + rand(`gb${i}`) * 0.6, -6.86, 2.6 + rand(`gz${i}`) * 0.5],
          s: [0.34, 0.16, 0.3],
          r: [0, rand(`gr${i}`) * 3, 0],
          c: i % 2 ? "#9aa0a6" : "#6f767c",
        }))}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null}
      />
      <mesh geometry={UNIT_BOX} material={MAT.water} position={[0, -6.72, 2.6]} scale={[15.4, 0.16, 0.9]} />
      {[0, 1, 2].map((i) => {
        const u = (frame * 0.01 + i / 3) % 1;
        return <mesh key={i} geometry={UNIT_BOX} material={mat("#dff3ff")} position={[lerp(-7.5, 7.5, u), -6.62, 2.6]} scale={[0.9, 0.08, 0.6]} />;
      })}
      {/* sapê: dois operários socam as camadas, em pé no degrau do lado da câmera */}
      <Walker pts={[[-2.5, -7.15, 6.0], [-2.5, -7.15, 6.0]]} u={0} color="#5d3a2a" mode="hammer" ph={0.2} moving={1} rate={0.45} opacity={clamp(layers * 5, 0, 1)} />
      <Walker pts={[[2.5, -7.15, 6.0], [2.5, -7.15, 6.0]]} u={0} color="#8f3b2c" mode="hammer" ph={0.7} moving={1} rate={0.4} opacity={clamp(pour * 5, 0, 1)} />
      {/* a pedra-herói espera no trenó, sobre a laje distante, com um guardião */}
      <group position={[3, 0.05, -5]}>
        <mesh geometry={UNIT_BOX} material={mat("#6b4a2f")} position={[0, 0.1, 0]} scale={[3.2, 0.16, 2.2]} />
        <HeroBlock8 p={[0, 1.05, 0]} r={[0, -0.4, 0]} s={0.9} />
        <Walker pts={[[2.4, 0.05, 1.4], [2.4, 0.05, 1.4]]} u={0} color="#7a4a22" mode="walk" ph={0.5} rate={1} moving={0} />
      </group>
      {/* estacas + corda e ferramentas no degrau */}
      {[-3, 0].map((x, i) => (
        <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[x, -6.6, 5.2]} scale={[0.07, 1.1, 0.07]} />
      ))}
      <Instanced items={[segment([-3, -5.98, 5.2] as Vec3, [0, -5.98, 5.2] as Vec3, 0.03)]} geometry={UNIT_CYLINDER} material={mat("#5a4632")} color={null} />
      <ToolCluster8 p={[-3, -7.06, 6.4]} yaw={-0.4} />
      <Foreground8 seed="s8f" />
    </group>
  );
};

/* ------------------------------------------------------------ parede-paramétrica (cenas 5 e 8) */
const WallPanel8: React.FC<{ place?: number; qw?: number; hero?: boolean; rows?: number; cols?: number; p?: Vec3; sc?: number }> = ({ place = 1, qw = 0, hero = false, rows = 3, cols = 4, p = [0, 0, 0], sc = 1 }) => {
  const HERO_C = 1;
  const HERO_R = 2;
  return (
    <group position={p} scale={sc}>
      {Array.from({ length: rows * cols }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const isHero = hero && c === HERO_C && r === HERO_R;
        const k = isHero ? clamp((place - 0.55) / 0.45, 0, 1) : clamp(place * 3.4 - r * 0.95, 0, 1);
        if (k <= 0.02) return null;
        const h = 1.46 * k;
        const off = Math.sin((place * 40 + qw * 12) * 0.55 + c * 1.7) * 0.06 * qw;
        const lift = Math.abs(Math.sin((place * 40 + qw * 12) * 0.5 + c)) * 0.04 * qw;
        return (
          <mesh key={i} geometry={UNIT_BOX}
            material={isHero ? mat(HERO) : [MAT.granite, MAT.stone, mat("#b7a98f"), mat(PALETTE.stoneShade)][i % 4]}
            castShadow receiveShadow
            position={[-4.6 + c * 3.05 + off, 0.02 + r * 1.48 + h / 2 + lift, 0]}
            scale={[2.95, h, 2]} />
        );
      })}
      {/* pedra-herói sobe pelo pau-de-carga até o vão */}
      {hero && place < 0.999 ? (
        <group>
          <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[-8.4, 2.6, -1.6]} scale={[0.14, 5.2, 0.14]} castShadow />
          <mesh geometry={UNIT_BOX} material={mat("#6b4a2f")} position={[-6.4, 5.1, -0.8]} rotation={[0, 0, 0.18]} scale={[4.6, 0.16, 0.16]} castShadow />
          <HeroBlock8 p={[-1.55, lerp(0.9, 0.02 + 2 * 1.48 + 0.73, clamp((place - 0.55) / 0.45, 0, 1)) - 0.8 + 0.8, 0]} s={0.98} />
          <Instanced items={[segment([-4.6, 5.05, -0.6] as Vec3, [-1.55, lerp(0.9, 3.71, clamp((place - 0.55) / 0.45, 0, 1)) + 0.8, 0] as Vec3, 0.04)]} geometry={UNIT_CYLINDER} material={mat("#5a4632")} color={null} />
        </group>
      ) : null}
    </group>
  );
};

/* ------------------------------------------------------------ 5 · a parede */
export const Parede8: React.FC = () => {
  const frame = useGFrame(4);
  const place = clamp(track8("place.t", frame, 0), 0, 1);
  const qt = clamp(track8("quake.t", frame, 0), 0, 1);
  const qw = Math.sin(qt * Math.PI);
  return (
    <group>
      <Ground r={22} skirt={16} />
      <LayerRidges8 />
      <WallPanel8 place={place} qw={qw} hero />
      {/* guias nas laterais do vão + homem do pau-de-carga (agentes da subida) */}
      <Walker pts={[[-0.2, 0.05, 0.95], [-0.2, 0.05, 0.95]]} u={0} color="#5d3a2a" mode="hammer" ph={0.2} moving={1} rate={0.45} skin="#8a5a30" opacity={1 - qw} />
      <Walker pts={[[3.2, 0.05, 0.95], [3.2, 0.05, 0.95]]} u={0} color="#8f3b2c" mode="hammer" ph={0.7} moving={1} rate={0.4} skin="#c98d5a" opacity={1 - qw} />
      {/* cunhas + lascas pulsando no ritmo das marteladas */}
      <Instanced
        items={[0, 1].map((i) => {
          const mx = [-0.2, 3.2][i];
          const pop = Math.max(0, Math.sin((frame * [0.45, 0.4][i] / 30 + [0.2, 0.7][i]) * Math.PI * 2));
          return { p: [mx + 0.25, 1.15 - 0.5 * pop, 0.45 + 0.2 * pop], s: [0.1 + 0.14 * pop, 0.1 + 0.14 * pop, 0.09 + 0.12 * pop], r: [pop * 2, i, pop], c: "#c9bfa8" };
        })}
        geometry={UNIT_BOX} material={mat("#ffffff")} color={null}
      />
      {/* carreteiro entrega o bloco: ele entra na fiada quando o portador chega */}
      <Walker pts={[[-8.4, 0.05, 1.6], [-1.4, 0.05, 1.1]]} u={clamp((place - 0.45) * 2.4, 0, 1)} color="#96492f" mode="carry" ph={0.4} rate={1.1} skin="#9c6b3a" opacity={clamp((place - 0.45) * 6, 0, 1) * (1 - clamp((place - 0.86) * 14, 0, 1)) * (1 - qw)} />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[-1.4, 1.05, 0.35]} scale={[0.95 * clamp((place - 0.86) * 10, 0, 1), 0.55 * clamp((place - 0.86) * 10, 0, 1), 0.5 * clamp((place - 0.86) * 10, 0, 1)]} castShadow />
      <ToolCluster8 p={[6.6, 0.02, 3]} yaw={0.8} />
      <mesh geometry={UNIT_CONE} material={mat("#8a5a3a")} position={[7.6, 0.34, 3.6]} scale={[0.42, 0.68, 0.42]} castShadow />
      <Foreground8 seed="w8f" />
    </group>
  );
};

/* ------------------------------------------------------------ 6/7 · a cidade respira / o silêncio */
const CityCore8: React.FC<{ frame: number; veg: number; abandono: boolean; flow: number; grow: number }> = ({ frame, veg, abandono, flow, grow }) => (
  <group>
    {/* terraços à esquerda */}
    {Array.from({ length: 5 }, (_, i) => (
      <group key={i}>
        <mesh geometry={UNIT_BOX} material={MAT.stone} position={[-11, 0.525 + i * 1.05, 2 - i * 2.4]} scale={[14, 1.05, 0.9]} castShadow receiveShadow />
        <mesh geometry={UNIT_BOX} material={MAT.grass} position={[-11, 1.12 + i * 1.05, 0.6 - i * 2.4]} scale={[14, 0.14, 2.2]} receiveShadow />
      </group>
    ))}
    <CropTufts
      spots={Array.from({ length: 24 }, (_, i) => [-16 + (i % 8) * 1.6 + rand(`cc${i}`) * 0.8, 1.19 + Math.floor(i / 8) * 1.05 + 0.07, 0.6 - Math.floor(i / 8) * 2.4 + rand(`cz${i}`) * 1.0] as [number, number, number])}
      t={abandono ? 1 : grow} seed="cc8"
    />
    {/* cascata central de 10 degraus com água + fluxo */}
    {Array.from({ length: 10 }, (_, i) => (
      <group key={i}>
        <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.3 + i * 0.55, 10 - i * 1.8]} scale={[3, 0.6, 1.3]} castShadow receiveShadow />
        <mesh geometry={UNIT_BOX} material={MAT.water} position={[0, 0.62 + i * 0.55, 10 - i * 1.8]} scale={[2.4, 0.1, 0.9]} />
      </group>
    ))}
    {[0, 1].map((i) => {
      const u = clamp(flow * 1.2 - i * 0.35, 0, 1);
      return <mesh key={i} geometry={UNIT_BOX} material={mat("#dff3ff")} position={[0, lerp(0.8, 5.6, u) + 0.12, lerp(10, -6.2, u)]} scale={[0.55, 0.08, 0.8]} />;
    })}
    {/* fileira de fontes à direita */}
    {Array.from({ length: 5 }, (_, i) => (
      <group key={i}>
        <mesh geometry={UNIT_BOX} material={MAT.stone} position={[5 + i * 0.4, 0.35, 8 - i * 3.2]} scale={[1.6, 0.5, 1.6]} castShadow receiveShadow />
        <mesh geometry={UNIT_BOX} material={MAT.water} position={[5 + i * 0.4, 0.62, 8 - i * 3.2]} scale={[1.1, 0.1, 1.1]} />
      </group>
    ))}
    {/* miolo urbano: fileira de casas entre a cascata e a parede (a "cidade" que esvazia) */}
    <Houses
      houses={[
        { p: [4.2, 0, -1.8], w: 3.0, d: 2.5, h: 1.8, yaw: 0.5 },
        { p: [7.0, 0, -2.6], w: 3.4, d: 2.7, h: 2.0, yaw: 0.35 },
        { p: [4.8, 0, -5.2], w: 2.8, d: 2.4, h: 1.7, yaw: 0.6 },
        { p: [7.6, 0, -0.4], w: 3.2, d: 2.6, h: 1.9, yaw: 0.2 },
      ]}
      roofs={1 - clamp((veg - 0.35) / 0.4, 0, 1)}
      seed="cc8h"
    />
    {/* a parede da pedra-herói, ao fundo à direita (continuidade) */}
    <WallPanel8 place={1} hero p={[9, 0, -6]} sc={0.9} />
    {abandono ? (
      <group>
        <Trees spots={Array.from({ length: 16 }, (_, i) => [(rand(`v8${i}`) * 2 - 1) * 16, (rand(`v8z${i}`) * 2 - 1) * 12] as [number, number])} t={veg} seed="v8t" h={4} />
        <mesh geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[-11, 2.4, -3.4]} rotation={[0, 0.2, 1.3]} scale={[0.13, 3.4, 0.13]} castShadow />
        {/* últimos moradores vão embora carregando o que resta — e somem antes do fim */}
        <Walker pts={[[-5, 0.1, 3], [-16, 0.1, 13]]} u={clamp(veg * 1.1, 0, 1)} color="#7a4a22" mode="carry" ph={0.3} rate={0.9} skin="#8a5a30" opacity={clamp(veg * 10, 0, 1) * (1 - clamp((veg - 0.5) * 6, 0, 1))} />
        <Walker pts={[[-3.5, 0.1, 5], [-15, 0.1, 15]]} u={clamp(veg * 1.1 - 0.14, 0, 1)} color="#8f3b2c" mode="walk" ph={0.7} rate={0.85} skin="#c98d5a" opacity={clamp(veg * 10 - 0.6, 0, 1) * (1 - clamp((veg - 0.55) * 6, 0, 1))} />
        <Llama p={[-13.5, 0.1, 10.5]} yaw={0.5} grazing frame={frame} />
      </group>
    ) : (
      <group>
        <Llama p={[-4, 0.12, 7]} yaw={-0.9} grazing frame={frame} />
        <Llama p={[-6.5, 0.12, 8.4]} yaw={-0.4} grazing frame={0} />
        <Walker pts={[[-4, 1.26, 0.6], [-16, 1.26, 0.6]]} u={shuttleOf(frame, 280)} color="#7a4a22" mode="hammer" ph={0.4} rate={1.3} />
        <Walker pts={[[3.5, 0.12, 0.5], [7.5, 0.12, -2.6]]} u={shuttleOf(frame + 90, 320)} color="#8f3b2c" mode="carry" ph={0.8} rate={1.1} skin="#8a5a30" />
      </group>
    )}
  </group>
);

export const Cidade8: React.FC = () => {
  const frame = useGFrame(5);
  const flow = clamp(track8("flow.t", frame, 0), 0, 1);
  const grow = clamp(track8("grow.t", frame, 0), 0, 1);
  return (
    <group>
      <Ground r={34} skirt={22} />
      <LayerRidges8 />
      <CityCore8 frame={frame} veg={0} abandono={false} flow={flow} grow={grow} />
      <Walker pts={[[-8, 0.05, 8], [8, 0.05, 9]]} u={clamp(frame / 330, 0, 1)} color="#5a4a6a" mode="walk" ph={0.5} rate={1.0} />
      <Birds8 frame={frame} y={16} />
      <Foreground8 seed="c8g" />
    </group>
  );
};

export const Silencio8: React.FC = () => {
  const frame = useGFrame(6);
  const veg = clamp(track8("veg.t", frame, 0), 0, 1);
  const exit = clamp(track8("exit.t", frame, 0), 0, 1);
  return (
    <group>
      <Ground r={34} skirt={22} />
      <LayerRidges8 />
      <CityCore8 frame={frame} veg={veg} abandono flow={1} grow={1} />
      <Birds8 frame={frame} n={3} y={12 + veg * 6} />
      {/* êxodo: últimos moradores descem o caminho, perto da câmera */}
      <Walker pts={[[-4, 0.05, 9], [12, 0.05, 13]]} u={clamp(exit * 1.2 - 0.05, 0, 1)} color="#6a4a3a" mode="walk" ph={0.1} rate={1.1} opacity={clamp(exit * 6, 0, 1)} />
      <Walker pts={[[-6, 0.05, 11], [10, 0.05, 15]]} u={clamp(exit * 1.2 - 0.25, 0, 1)} color="#4a3a5a" mode="walk" ph={0.6} rate={1.0} opacity={clamp(exit * 6 - 1, 0, 1)} />
      <Llama p={[-2, 0.05, 12]} yaw={1.2} grazing={false} frame={frame} />
      <Foreground8 seed="s8g" />
    </group>
  );
};

/* ------------------------------------------------------------ 8 · hoje */
export const Hoje8: React.FC = () => {
  const g = useGFrame(7);
  const local = g - scenes8Start7();
  const crowd = clamp(track8("crowd.t", g, 0), 0, 1);
  return (
    <group>
      <Ground r={26} skirt={18} />
      <LayerRidges8 />
      <WallPanel8 place={1} hero p={[-4.5, 0, -4]} />
      {/* terraços de postal à esquerda */}
      {Array.from({ length: 4 }, (_, i) => (
        <group key={`t8${i}`}>
          <mesh geometry={UNIT_BOX} material={MAT.stone} position={[-12, 0.525 + i * 1.05, 1 - i * 2.4]} scale={[12, 1.05, 0.9]} castShadow receiveShadow />
          <mesh geometry={UNIT_BOX} material={MAT.grass} position={[-12, 1.12 + i * 1.05, -0.4 - i * 2.4]} scale={[12, 0.14, 2.2]} receiveShadow />
        </group>
      ))}
      {/* o miolo urbano hoje: paredes de pedra sem telhado (ruína preservada) */}
      <Houses
        houses={[
          { p: [4.0, 0, -5.2], w: 2.8, d: 2.4, h: 1.5, yaw: 0.06 },
          { p: [6.8, 0, -5.4], w: 3.0, d: 2.5, h: 1.7, yaw: -0.04 },
          { p: [9.6, 0, -5.2], w: 2.6, d: 2.3, h: 1.2, yaw: 0.08 },
          { p: [4.6, 0, -8.4], w: 2.6, d: 2.2, h: 1.1, yaw: -0.06 },
          { p: [7.4, 0, -8.6], w: 3.0, d: 2.5, h: 1.6, yaw: 0.05 },
          { p: [10.2, 0, -8.2], w: 2.4, d: 2.1, h: 0.9, yaw: -0.08 },
          { p: [5.8, 0, -11.4], w: 2.8, d: 2.3, h: 1.3, yaw: 0.04 },
          { p: [8.6, 0, -11.6], w: 2.6, d: 2.2, h: 1.0, yaw: -0.05 },
        ]}
        roofs={0}
        wall="#b7ab93"
        seed="h8r"
      />
      {/* restauração ativa: andaime + restauradora */}
      <group position={[6.2, 0, -6.2]} rotation={[0, -0.35, 0]}>
        {[-1.6, 1.6].map((x, i) => (
          <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#6b4a2f")} position={[x, 1.7, 0]} scale={[0.1, 3.4, 0.1]} castShadow />
        ))}
        <mesh geometry={UNIT_BOX} material={mat("#8a6a3a")} position={[0, 2.4, 0]} scale={[3.5, 0.1, 0.5]} castShadow />
        <Walker pts={[[0, 0.05, 1.2], [0, 0.05, 1.2]]} u={0} color="#38507a" mode="hammer" ph={0.3} moving={1} rate={0.45} skin="#c98d5a" opacity={clamp((local - 6) / 40, 0, 1)} />
      </group>
      {/* fila de visitantes passando + fotógrafo mirando a parede */}
      {[0, 1, 2, 3, 4].map((i) => {
        const uq = clamp(0.2 + crowd * 0.9 - i * 0.09, 0, 1);
        return (
          <Walker key={i} pts={[[-6, 0.05, 7 - (i % 2) * 1.0], [7.5, 0.05, -0.5 - (i % 2) * 0.8]]} u={uq} color={["#38507a", "#7a3850", "#3a6a5a", "#5a4a6a", "#6a5a3a"][i]} mode={uq > 0.93 ? "photo" : "walk"} ph={i * 0.35} rate={1.2} skin={["#b5793f", "#8a5a30", "#c98d5a", "#9c6b3a", "#b5793f"][i]} />
        );
      })}
      <Walker pts={[[4, 0.05, 7.6], [4, 0.05, 7.6]]} u={0} color="#507a38" mode="photo" ph={0.4} rate={0.4} opacity={clamp((local - 18) / 40, 0, 1)} />
      <Llama p={[-9, 0.05, 6]} yaw={0.7} grazing frame={local} />
      {[[-7, 8.4], [8, 9.2]].map(([x, z], i) => (
        <group key={i}>
          <mesh geometry={UNIT_CYLINDER} material={mat("#7a5a2f")} position={[x, 0.75, z]} scale={[0.07, 1.5, 0.07]} />
          <mesh geometry={UNIT_BOX} material={mat("#e8e4da")} position={[x + 0.35, 1.3, z]} scale={[0.8, 0.5, 0.06]} />
        </group>
      ))}
      <Trees spots={[[-16, 2], [-18, -6], [16, 1], [18, -7]]} t={1} seed="h8t" h={5} />
      <Foreground8 seed="h8f" />
    </group>
  );
};

// início da cena 8 em frames globais (para tempos locais do hoje)
import { scenes8 as scenes8List } from "../data/scenesV8";
const scenes8Start7 = () => scenes8List[7].startFrame;
