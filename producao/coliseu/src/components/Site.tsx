// Canteiro de obras (cena 3): guindastes de roda (treadwheel cranes), andaimes, operários e carroças de travertino
// chegando pela Via Tiburtina — e o trabalho na jazida de Tívoli (guindaste no topo do morro, winch na borda do poço,
// aparelhadores nos bancos, carroça carregada no pé da rampa). Tudo some quando a cena sai (on → 0) — nada fica de pé
// nas cenas seguintes.
import { useMemo } from "react";
import * as THREE from "three";
import { Bar } from "./Bar";
import { FigureSet, type FigurePose } from "./Figure";
import { MATTE } from "../theme";
import { rand, type Vec3 } from "../utils/animation";
import { COLOSSEUM_A, COLOSSEUM_B, QUARRY, QUARRY_FOOT, QUARRY_LEVELS, ell, ellNormal } from "./siteConstants";

export type SiteProps = { on: number; carts: number; frame: number };

const CRANES = [150, 200, 250].map((d) => (d * Math.PI) / 180);
const ROAD_A: Vec3 = [QUARRY_FOOT[0], 0, QUARRY_FOOT[2]]; // as carroças saem do pé da rampa da jazida
const ROAD_B: Vec3 = [118, 0, -58];
/** Eixo da estrada (para os carregadores ficarem de frente para a carroça parada). */
const ROAD_YAW = Math.atan2(-(ROAD_B[2] - ROAD_A[2]), ROAD_B[0] - ROAD_A[0]);

const mat = (color: string) => new THREE.MeshStandardMaterial({ color, ...MATTE });
const wood = mat("#7a5a38");
const stone = mat("#ddd2b8");
const rope = "#c9b48a";
/** Marteladas: ângulo do braço em ciclos curtos (operário batendo o cinzel). */
const hammer = (frame: number, phase: number) => 0.6 + 0.7 * Math.abs(Math.sin(frame * 0.32 + phase));

export const Site: React.FC<SiteProps> = ({ on, carts, frame }) => {
  const visible = on > 0.02;

  /** Um guindaste: tripé de madeira, roda de 4,8 m que gira, lança para a fachada e bloco pendurado. */
  const Crane: React.FC<{ at: Vec3; yaw: number; phase: number }> = ({ at, yaw, phase }) => {
    const bob = 4 * Math.sin(frame * 0.07 + phase);
    return (
      <group position={at} rotation={[0, yaw, 0]}>
        <Bar a={[-2.6, 0, 0]} b={[0, 11.5, 0]} r={0.22} color="#7a5a38" />
        <Bar a={[2.6, 0, 0]} b={[0, 11.5, 0]} r={0.22} color="#7a5a38" />
        <Bar a={[-1.3, 5.8, 0]} b={[1.3, 5.8, 0]} r={0.16} color="#7a5a38" />
        <Bar a={[0, 11.5, 0]} b={[0, 22, 8]} r={0.24} color="#7a5a38" />
        <Bar a={[0, 11.5, 0]} b={[0, 6, 4]} r={0.12} color="#7a5a38" />
        <group position={[0, 9.5, 0]} rotation={[0, 0, frame * 0.12 + phase]}>
          <mesh material={wood} castShadow>
            <torusGeometry args={[2.4, 0.32, 6, 12]} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <Bar key={k} a={[0, 0, 0]} b={[Math.cos((k * Math.PI) / 3) * 2.4, Math.sin((k * Math.PI) / 3) * 2.4, 0]} r={0.1} color="#7a5a38" />
          ))}
        </group>
        <Bar a={[0, 22, 8]} b={[0, 22, 8 + 0]} r={0.05} color={rope} />
        <Bar a={[0, 22, 8]} b={[0, 9 + bob, 8]} r={0.05} color={rope} />
        <mesh position={[0, 8.4 + bob, 8]} material={stone} castShadow>
          <boxGeometry args={[2.6, 1.2, 1.6]} />
        </mesh>
      </group>
    );
  };

  const craneYaw = (t: number) => {
    const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
    return Math.atan2(-n[0], -n[2]); // +z local = para dentro (a fachada)
  };

  /** Operários: carregadores na base da fachada, dois aparelhadores no estoque de blocos, dois no andaime. */
  const workers: FigurePose[] = useMemo(() => {
    if (!visible) return [];
    const out: FigurePose[] = [];
    CRANES.forEach((t, c) => {
      const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
      const tangent: Vec3 = [-n[2], 0, n[0]];
      for (let k = 0; k < 6; k++) {
        const r = 4 + 10 * rand(`w-r-${c}-${k}`);
        const p = ell(COLOSSEUM_A + r, COLOSSEUM_B + r, t);
        const walk = Math.sin(frame * 0.18 + k * 1.7 + c) * 3.5;
        const yawIn = Math.atan2(-n[0], -n[2]);
        const toward = k % 2 ? 0 : Math.PI;
        out.push({
          x: p[0] + tangent[0] * walk, y: 0.05, z: p[2] + tangent[2] * walk, yaw: yawIn + toward, scale: 2.5, robe: k % 4, bare: true, accent: k % 3,
          bend: 0.1, stride: 0.5, walk: frame * 0.18 + k,
        });
      }
      void tangent;
    });
    // aparelhadores (dupla: um segura o cinzel, o outro bate) junto aos blocos do guindaste do meio
    const tm = CRANES[1];
    const nm = ellNormal(COLOSSEUM_A, COLOSSEUM_B, COLOSSEUM_B * 0 + tm);
    const base = ell(COLOSSEUM_A + 5, COLOSSEUM_B + 5, tm);
    out.push({ x: base[0] + nm[2] * 0.9, y: 0.05, z: base[2] - nm[0] * 0.9, yaw: Math.atan2(-nm[0], -nm[2]) + 0.2, scale: 2.5, robe: 2, bare: true, bend: 0.35, lArm: 0.9, lTool: 4 });
    out.push({ x: base[0] + nm[2] * 2.1, y: 0.05, z: base[2] - nm[0] * 2.1, yaw: Math.atan2(-nm[0], -nm[2]) - 0.3, scale: 2.5, robe: 5, bare: true, bend: 0.25, lArm: 0.6 + 0.6 * Math.abs(Math.sin(frame * 0.25)), lTool: 1 });
    // no andaime (dois, no nível 1)
    const ts = CRANES[2];
    const ns = ellNormal(COLOSSEUM_A, COLOSSEUM_B, ts);
    const ps = ell(COLOSSEUM_A + 2.4, COLOSSEUM_B + 2.4, ts, 10.6);
    out.push({ x: ps[0], y: 10.6, z: ps[2], yaw: Math.atan2(ns[0], ns[2]), scale: 2.5, robe: 1, bare: true, bend: 0.2, rArm: 1.1, rTool: 5 });
    out.push({ x: ps[0] + ns[2] * 2.2, y: 10.6, z: ps[2] - ns[0] * 2.2, yaw: Math.atan2(ns[0], ns[2]), scale: 2.5, robe: 4, bare: true, bend: 0.3, rArm: 0.9, rTool: 1 });
    return out;
  }, [visible, frame]);

  /** Jazida: duplas de aparelhadores nos bancos 1 e 2 e no fundo do poço; um no guindaste; dois no winch. */
  const quarryCrew: FigurePose[] = useMemo(() => {
    if (!visible) return [];
    const [y1, y2, y3] = QUARRY_LEVELS;
    const pit = y3 - 5;
    const base: FigurePose[] = [
      // banco 1 (sul): dupla aparelhando um bloco
      { x: -12, y: y1, z: 12.2, yaw: Math.PI, scale: 2.5, robe: 2, bare: true, bend: 0.35, lArm: 0.9, lTool: 4 },
      { x: -9.6, y: y1, z: 12.6, yaw: Math.PI - 0.5, scale: 2.5, robe: 5, bare: true, bend: 0.25, rArm: hammer(frame, 0), rTool: 1 },
      { x: 6, y: y1, z: 12.4, yaw: Math.PI + 0.2, scale: 2.5, robe: 1, bare: true, bend: 0.3, rArm: hammer(frame, 1.3), rTool: 1 },
      { x: 8.2, y: y1, z: 12.1, yaw: Math.PI - 0.1, scale: 2.5, robe: 4, bare: true, bend: 0.4, lArm: 0.8, lTool: 4 },
      // banco 1 (oeste): carregador andando com bloco
      { x: -22.5, y: y1, z: -2, yaw: Math.PI / 2, scale: 2.5, robe: 6, bare: true, bend: 0.15, load: 1, stride: 0.4, walk: frame * 0.15 },
      // banco 2: dupla + um medindo
      { x: -6, y: y2, z: 7.4, yaw: Math.PI, scale: 2.5, robe: 3, bare: true, bend: 0.35, lArm: 0.9, lTool: 4 },
      { x: -3.6, y: y2, z: 7.8, yaw: Math.PI - 0.5, scale: 2.5, robe: 0, bare: true, bend: 0.25, rArm: hammer(frame, 0.7), rTool: 1 },
      { x: 4, y: y2, z: 5.6, yaw: 2.4, scale: 2.5, robe: 5, bare: true, rArm: 1.0, rTool: 3 },
      // no guindaste (topo, leste do poço)
      { x: 7.5, y: y3, z: 2.6, yaw: -Math.PI / 2 + 0.4, scale: 2.5, robe: 1, bare: true, bend: -0.1, rArm: 1.6 + 0.3 * Math.sin(frame * 0.16) },
      // no winch: dois homens girando a manivela
      { x: 9.6, y: y3, z: 4.9, yaw: -Math.PI / 2, scale: 2.5, robe: 4, bare: true, bend: 0.2, rArm: 1.0 + 0.4 * Math.sin(frame * 0.25), lArm: 1.0 - 0.4 * Math.sin(frame * 0.25) },
      // fundo do poço: dupla cortando o bloco
      { x: -1.6, y: pit, z: 3.0, yaw: Math.PI, scale: 2.5, robe: 2, bare: true, bend: 0.4, lArm: 0.9, lTool: 4 },
      { x: 0.6, y: pit, z: 3.4, yaw: Math.PI - 0.5, scale: 2.5, robe: 6, bare: true, bend: 0.3, rArm: hammer(frame, 2.1), rTool: 1 },
    ];
    return base;
  }, [visible, frame]);

  /** Carregadores no pé da rampa: um em cima da carroça, um entregando bloco, um vindo da rampa. */
  const loaders: FigurePose[] = useMemo(() => {
    if (!visible) return [];
    const fx = QUARRY_FOOT[0] - 9;
    const fz = QUARRY_FOOT[2] + 2;
    const c = Math.cos(ROAD_YAW);
    const s = Math.sin(ROAD_YAW);
    const at = (lx: number, lz: number): [number, number] => [fx + lx * c + lz * s, fz - lx * s + lz * c];
    const [ax, az] = at(0.2, 0.1);
    const [bx, bz] = at(2.6, 1.4);
    const [cx, cz] = at(-6.5, 2.2);
    return [
      { x: ax, y: 2.15, z: az, yaw: ROAD_YAW + Math.PI, scale: 2.5, robe: 3, bare: true, bend: 0.3, rArm: 1.2, lArm: 1.0 },
      { x: bx, y: 0.05, z: bz, yaw: ROAD_YAW + Math.PI - 0.7, scale: 2.5, robe: 1, bare: true, bend: 0.45, rArm: 1.1, lArm: 1.1 },
      { x: cx, y: 0.05, z: cz, yaw: ROAD_YAW + 0.1, scale: 2.5, robe: 6, bare: true, bend: 0.12, load: 1, stride: 0.45, walk: frame * 0.16 },
    ];
  }, [visible, frame]);

  /** Carroças: dois trenós com bloco de travertino puxados por dois homens, da jazida ao canteiro. */
  const cartItems = useMemo(() => {
    if (!visible || carts <= 0) return [];
    return [0, 0.5].map((off) => {
      const u = (carts * 1.4 + off) % 1;
      const x = ROAD_A[0] + (ROAD_B[0] - ROAD_A[0]) * u;
      const z = ROAD_A[2] + (ROAD_B[2] - ROAD_A[2]) * u;
      const yaw = Math.atan2(-(ROAD_B[2] - ROAD_A[2]), ROAD_B[0] - ROAD_A[0]);
      return { x, z, yaw, key: off };
    });
  }, [visible, carts]);

  if (!visible) return null;
  return (
    <group scale={[1, Math.min(1, on * 1.5), 1]}>
      {CRANES.map((t, i) => {
        const p = ell(COLOSSEUM_A + 9, COLOSSEUM_B + 9, t);
        return <Crane key={i} at={p} yaw={craneYaw(t)} phase={i * 1.9} />;
      })}
      {/* andaime no vão do terceiro guindaste */}
      {(() => {
        const t = CRANES[2];
        const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
        const tg: Vec3 = [-n[2], 0, n[0]];
        const p = ell(COLOSSEUM_A + 2.4, COLOSSEUM_B + 2.4, t);
        const at = (k: number, y: number): Vec3 => [p[0] + tg[0] * k, y, p[2] + tg[2] * k];
        return (
          <group>
            {[-4, -1.3, 1.3, 4].map((k) => (
              <Bar key={"sv" + k} a={at(k, 0)} b={at(k, 12.5)} r={0.12} color="#7a5a38" />
            ))}
            {[3, 6, 9, 12.5].map((y) => (
              <Bar key={"sh" + y} a={at(-4.4, y)} b={at(4.4, y)} r={0.1} color="#7a5a38" />
            ))}
            {[3, 6, 9].map((y) => (
              <Bar key={"sd" + y} a={at(-4, y)} b={at(-1.3, y + 3)} r={0.08} color="#7a5a38" />
            ))}
            <Bar a={at(-4.4, 12.5)} b={at(-4.4, 0)} r={0.1} color="#7a5a38" />
          </group>
        );
      })()}
      {/* estoque de blocos junto ao guindaste do meio */}
      {[0, 1, 2, 3, 4].map((k) => {
        const t = CRANES[1];
        const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
        const p = ell(COLOSSEUM_A + 6.5 + (k % 2) * 3.2, COLOSSEUM_B + 6.5 + (k % 2) * 3.2, t + (k - 2) * 0.012);
        void n;
        return (
          <mesh key={"blk" + k} position={[p[0], 0.8 + (k === 4 ? 1.7 : 0), p[2]]} material={stone} castShadow receiveShadow>
            <boxGeometry args={[2.6, 1.6, 1.8]} />
          </mesh>
        );
      })}
      <FigureSet poses={workers} />
      {/* carroças na estrada (da jazida ao canteiro) */}
      {cartItems.map((c) => (
        <group key={c.key} position={[c.x, 0, c.z]} rotation={[0, c.yaw, 0]}>
          <Cart frame={frame} />
        </group>
      ))}
      {/* jazida de Tívoli: guindaste no topo, winch na borda do poço, aparelhadores nos bancos, carroça sendo carregada */}
      <group position={[QUARRY[0], 0, QUARRY[2]]}>
        <group position={[10, QUARRY_LEVELS[2], 0]} rotation={[0, -Math.PI / 2, 0]} scale={0.62}>
          <Crane at={[0, 0, 0]} yaw={0} phase={2.3} />
        </group>
        {/* winch: tambor em dois cavaletes, na borda leste do poço */}
        <group position={[8.4, QUARRY_LEVELS[2], 3.4]} rotation={[0, Math.PI / 2, 0]}>
          <Bar a={[-1.6, 0, 0]} b={[-1.2, 2.2, 0]} r={0.12} color="#7a5a38" />
          <Bar a={[1.6, 0, 0]} b={[1.2, 2.2, 0]} r={0.12} color="#7a5a38" />
          <Bar a={[-1.5, 2.2, 0]} b={[1.5, 2.2, 0]} r={0.1} color="#7a5a38" />
          <mesh position={[0, 1.7, 0]} rotation={[0, 0, Math.PI / 2]} material={wood} castShadow>
            <cylinderGeometry args={[0.45, 0.45, 2.4, 10]} />
          </mesh>
          <group position={[0, 1.7, 0]} rotation={[frame * 0.25, 0, 0]}>
            <Bar a={[1.3, 0, 0]} b={[1.3, 1.1, 0]} r={0.07} color="#7a5a38" />
          </group>
          <Bar a={[0, 2.15, 0]} b={[0, 0.4, -3.2]} r={0.05} color={rope} />
        </group>
        <FigureSet poses={quarryCrew} />
      </group>
      {/* carroça parada no pé da rampa, sendo carregada */}
      <group position={[QUARRY_FOOT[0] - 9, 0, QUARRY_FOOT[2] + 2]} rotation={[0, ROAD_YAW, 0]}>
        <Cart frame={frame} parked />
      </group>
      <FigureSet poses={loaders} />
    </group>
  );
};

/** Carroça (trenó de dois rodados com bloco de travertino e duas varas); com `parked` não tem os puxadores. */
const Cart: React.FC<{ frame: number; parked?: boolean }> = ({ frame, parked }) => (
  <>
    <mesh position={[0, 0.5, 0]} material={wood} castShadow>
      <boxGeometry args={[3.0, 0.3, 1.8]} />
    </mesh>
    <mesh position={[0, 1.4, 0]} material={stone} castShadow>
      <boxGeometry args={[2.6, 1.5, 1.6]} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={"wh" + s} position={[0.2, 0.7, s * 1.05]} rotation={[Math.PI / 2, 0, 0]} material={wood}>
        <cylinderGeometry args={[0.7, 0.7, 0.25, 10]} />
      </mesh>
    ))}
    {[-0.6, 0.6].map((z) => (
      <Bar key={"pole" + z} a={[-1.5, 0.9, z]} b={[-4.6, 0.9, z * 1.6]} r={0.09} color="#7a5a38" />
    ))}
    {parked ? null : (
      <FigureSet
        poses={[
          { x: -5.2, y: 0.05, z: -1.1, yaw: -Math.PI / 2 + 0.1, scale: 2.5, robe: 3, bare: true, bend: 0.3, rArm: 1.2, lArm: 1.2, stride: 0.5, walk: frame * 0.18 },
          { x: -5.2, y: 0.05, z: 1.1, yaw: -Math.PI / 2 - 0.1, scale: 2.5, robe: 6, bare: true, bend: 0.3, rArm: 1.2, lArm: 1.2, stride: 0.5, walk: frame * 0.18 + 1.5 },
        ]}
      />
    )}
  </>
);

export const siteRoadPoint = (u: number): Vec3 => [ROAD_A[0] + (ROAD_B[0] - ROAD_A[0]) * u, 0, ROAD_A[2] + (ROAD_B[2] - ROAD_A[2]) * u];
