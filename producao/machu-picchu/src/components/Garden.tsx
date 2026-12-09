import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { rand, randRange } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CONE, UNIT_CYLINDER, type Instance } from "./Instanced";
import { CROSS_Z, GARDEN, GATEWAY, JAWAB, MOSQUE, PLINTH, TANK, TERRACE } from "./siteConstants";

// Jardim e edifícios de arenito: o pedestal de mármore (sobe na cena 3), o portão ao sul, a mesquita e o jawab (cena 6) e
// o charbagh — quatro quadrantes de canteiros murados com árvores, o canal transversal e o espelho d'água no eixo, que
// enche pela trilha garden.pool (o domo se reflete nele).

const T = TERRACE.top;

/** Cúpulas de mármore pequenas (mesquita, jawab, portão, chhatris): meia-esfera achatada. */
export const SmallDome: React.FC<{ x: number; y: number; z: number; r: number; scale?: number }> = ({ x, y, z, r, scale = 1 }) => (
  <mesh position={[x, y, z]} scale={[scale, scale, scale]} castShadow>
    <sphereGeometry args={[r, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
    <meshStandardMaterial color={PALETTE.marble} {...MATTE} />
  </mesh>
);

/** Edifício de arenito com três cúpulas (mesquita a oeste, jawab a leste — idênticos: a simetria). */
const SandstoneHall: React.FC<{ x: number; z: number; w: number; d: number; h: number; on: number }> = ({ x, z, w, d, h, on }) => {
  if (on <= 0.002) return null;
  const k = Math.min(1, on);
  return (
    <group position={[x, T, z]} scale={[1, k, 1]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={PALETTE.sandstone} {...MATTE} />
      </mesh>
      {/* portal central escuro (voltado para o pedestal) e nichos */}
      <mesh position={[-Math.sign(x) * (w / 2 + 0.05), h * 0.42, 0]} rotation={[0, Math.sign(x) * Math.PI / 2, 0]}>
        <boxGeometry args={[d * 0.35, h * 0.7, 0.2]} />
        <meshStandardMaterial color={PALETTE.basalt} {...MATTE} />
      </mesh>
      <mesh position={[0, h + 0.4, 0]} castShadow>
        <boxGeometry args={[w * 0.9, 0.8, d * 0.9]} />
        <meshStandardMaterial color={PALETTE.marbleShade} {...MATTE} />
      </mesh>
      {[-w * 0.32, 0, w * 0.32].map((dx, i) => (
        <group key={i} position={[dx, h + 0.8, 0]}>
          <mesh position={[0, 2, 0]} castShadow>
            <cylinderGeometry args={[3.6, 3.8, 4, 10]} />
            <meshStandardMaterial color={PALETTE.marble} {...MATTE} />
          </mesh>
          <SmallDome x={0} y={4} z={0} r={3.9} scale={i === 1 ? 1.15 : 1} />
        </group>
      ))}
    </group>
  );
};

export const Garden: React.FC = () => {
  const frame = useCurrentFrame();
  const plinth = Math.min(1, Math.max(0, track("plinth.build", frame, 1)));
  const gateway = Math.min(1, Math.max(0, track("gateway.build", frame, 1)));
  const mosque = Math.min(1, Math.max(0, track("mosque.on", frame, 1)));
  const jawab = Math.min(1, Math.max(0, track("jawab.on", frame, 1)));
  const layout = Math.min(1, Math.max(0, track("garden.canals", frame, 1)));
  const pool = Math.min(1, Math.max(0, track("garden.pool", frame, 1)));

  // canteiros dos quatro quadrantes: cercas vivas (sebes baixas) e árvores — função pura (sem Math.random)
  const beds = useMemo(() => {
    const hedges: Instance[] = [];
    const trunks: Instance[] = [];
    const crowns: Instance[] = [];
    const quads: [number, number, number, number][] = [
      [GARDEN.x0 + 16, -14, 16, CROSS_Z - 10],
      [14, GARDEN.x1 - 16, 16, CROSS_Z - 10],
      [GARDEN.x0 + 16, -14, CROSS_Z + 10, GARDEN.z1 - 12],
      [14, GARDEN.x1 - 16, CROSS_Z + 10, GARDEN.z1 - 12],
    ];
    quads.forEach(([x0, x1, z0, z1], q) => {
      // moldura de sebes do canteiro
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      const w = x1 - x0;
      const d = z1 - z0;
      hedges.push({ p: [cx, T + 0.5, z0], s: [w, 1, 1.2], c: PALETTE.gardenDark }, { p: [cx, T + 0.5, z1], s: [w, 1, 1.2], c: PALETTE.gardenDark });
      hedges.push({ p: [x0, T + 0.5, cz], s: [1.2, 1, d], c: PALETTE.gardenDark }, { p: [x1, T + 0.5, cz], s: [1.2, 1, d], c: PALETTE.gardenDark });
      // fileiras internas de sebes (canteiros mogóis)
      for (let z = z0 + 18; z < z1 - 8; z += 18) hedges.push({ p: [cx, T + 0.4, z], s: [w - 6, 0.8, 1], c: PALETTE.gardenDark });
      // árvores nas esquinas e ao longo das bordas
      for (let i = 0; i < 26; i++) {
        const k = `t${q}-${i}`;
        const x = x0 + 4 + randRange(`${k}x`, 0, w - 8);
        const z = z0 + 4 + randRange(`${k}z`, 0, d - 8);
        if (Math.abs(x - cx) < 10 && rand(`${k}c`) < 0.6) continue; // deixa o canteiro central respirar
        const h = 5 + randRange(`${k}h`, 0, 4);
        trunks.push({ p: [x, T + h / 2, z], s: [0.6, h, 0.6], c: PALETTE.trunk });
        crowns.push({ p: [x, T + h + 3.2, z], s: [5.5, 8 + randRange(`${k}r`, 0, 3), 5.5], c: rand(`${k}d`) < 0.5 ? PALETTE.garden : PALETTE.gardenDark });
      }
    });
    return { hedges, trunks, crowns };
  }, []);

  const greenMat = useMemo(() => new THREE.MeshStandardMaterial({ ...MATTE }), []);
  const lawnMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.garden, ...MATTE }), []);
  const walkMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.walk, ...MATTE }), []);
  const waterMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.pool, roughness: 0.25, metalness: 0.15 }), []);

  return (
    <group>
      {/* pedestal de mármore (95 m, 7 m): sobe em três camadas de mármore (2,33 m cada) na cena 3 */}
      {[0, 1, 2].map((i) => {
        const p = Math.min(1, Math.max(0, plinth * 3 - i));
        if (p <= 0.002) return null;
        const h = 7 / 3;
        return (
          <mesh key={i} position={[0, T + h * i + (h * p) / 2, PLINTH.z]} scale={[1, p, 1]} castShadow receiveShadow>
            <boxGeometry args={[PLINTH.half * 2, h, PLINTH.half * 2]} />
            <meshStandardMaterial color={i % 2 ? PALETTE.marble : PALETTE.marbleShade} {...MATTE} />
          </mesh>
        );
      })}
      {/* espelho d'água: tanque elevado de mármore; a água sobe pela trilha garden.pool */}
      {layout > 0.5 ? (
        <>
          <mesh position={[0, T + 0.6, (TANK.z0 + TANK.z1) / 2]} receiveShadow>
            <boxGeometry args={[TANK.halfW * 2 + 3, 1.2, TANK.z1 - TANK.z0]} />
            <meshStandardMaterial color={PALETTE.marbleShade} {...MATTE} />
          </mesh>
          <mesh position={[0, T + 0.9 + 0.1 * pool, (TANK.z0 + TANK.z1) / 2]} scale={[1, Math.max(0.001, pool), 1]} receiveShadow>
            <boxGeometry args={[TANK.halfW * 2, 0.3, TANK.z1 - TANK.z0]} />
            <primitive object={waterMat} attach="material" />
          </mesh>
          {/* canal transversal */}
          <mesh position={[0, T + 0.5, CROSS_Z]} scale={[1, Math.max(0.001, pool), 1]} receiveShadow>
            <boxGeometry args={[GARDEN.x1 - GARDEN.x0 - 32, 0.3, 8]} />
            <primitive object={waterMat} attach="material" />
          </mesh>
          <mesh position={[0, T + 0.3, CROSS_Z]} receiveShadow>
            <boxGeometry args={[GARDEN.x1 - GARDEN.x0 - 30, 0.6, 10]} />
            <meshStandardMaterial color={PALETTE.marbleShade} {...MATTE} />
          </mesh>
        </>
      ) : null}
      {/* caminhos e gramados dos quadrantes */}
      {layout > 0.5 ? (
        <>
          <mesh position={[0, T + 0.08, (GARDEN.z0 + GARDEN.z1) / 2]} receiveShadow>
            <boxGeometry args={[GARDEN.x1 - GARDEN.x0, 0.16, GARDEN.z1 - GARDEN.z0]} />
            <primitive object={walkMat} attach="material" />
          </mesh>
          {/* gramados 6 cm acima dos caminhos (topo T+0.22 vs T+0.16): topos coplanares
              causavam z-fighting — o "pisca"/listras do chão do jardim com câmera em movimento */}
          {[[GARDEN.x0 + 16, -14, 16, CROSS_Z - 10], [14, GARDEN.x1 - 16, 16, CROSS_Z - 10], [GARDEN.x0 + 16, -14, CROSS_Z + 10, GARDEN.z1 - 12], [14, GARDEN.x1 - 16, CROSS_Z + 10, GARDEN.z1 - 12]].map(([x0, x1, z0, z1], i) => (
            <mesh key={i} position={[(x0 + x1) / 2, T + 0.15, (z0 + z1) / 2]} receiveShadow>
              <boxGeometry args={[x1 - x0, 0.14, z1 - z0]} />
              <primitive object={lawnMat} attach="material" />
            </mesh>
          ))}
          <Instanced items={beds.hedges} geometry={UNIT_BOX} material={greenMat} color={null} shadow />
          <Instanced items={beds.trunks} geometry={UNIT_CYLINDER} material={greenMat} color={null} />
          <Instanced items={beds.crowns} geometry={UNIT_CONE} material={greenMat} color={null} shadow />
        </>
      ) : null}
      {/* portão (Darwaza) ao sul */}
      {gateway > 0.002 ? (
        <group position={[GATEWAY.x, T, GATEWAY.z]} scale={[1, Math.min(1, gateway), 1]}>
          <mesh position={[0, GATEWAY.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[GATEWAY.w, GATEWAY.h, GATEWAY.d]} />
            <meshStandardMaterial color={PALETTE.sandstone} {...MATTE} />
          </mesh>
          {[GATEWAY.d / 2 + 0.05, -GATEWAY.d / 2 - 0.05].map((z, i) => (
            <mesh key={i} position={[0, GATEWAY.h * 0.42, z]}>
              <boxGeometry args={[9, GATEWAY.h * 0.72, 0.2]} />
              <meshStandardMaterial color={PALETTE.basalt} {...MATTE} />
            </mesh>
          ))}
          {[-GATEWAY.w / 2 + 3, GATEWAY.w / 2 - 3].map((x, i) => (
            <group key={i} position={[x, GATEWAY.h, 0]}>
              <mesh position={[0, 1.2, 0]} castShadow>
                <cylinderGeometry args={[1.8, 2, 2.4, 8]} />
                <meshStandardMaterial color={PALETTE.marble} {...MATTE} />
              </mesh>
              <SmallDome x={0} y={2.4} z={0} r={2.2} />
            </group>
          ))}
        </group>
      ) : null}
      {/* mesquita (oeste) e jawab (leste) */}
      <SandstoneHall x={MOSQUE.x} z={MOSQUE.z} w={MOSQUE.w} d={MOSQUE.d} h={MOSQUE.h} on={mosque} />
      <SandstoneHall x={JAWAB.x} z={JAWAB.z} w={JAWAB.w} d={JAWAB.d} h={JAWAB.h} on={jawab} />
    </group>
  );
};

