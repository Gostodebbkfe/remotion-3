import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { rand, randRange } from "../utils/animation";
import { Instanced, UNIT_BOX, type Instance } from "./Instanced";
import { QUARRY, routePoint } from "./siteConstants";

// Makrana e a rota do mármore (ESQUEMÁTICOS, declarados no roteiro): a pedreira a oeste do diorama com pilhas de blocos, a
// rota pontilhada até a obra e a fila de elefantes carregando mármore (visíveis pela trilha quarry.on, cena 4). Os elefantes
// têm o dobro do tamanho real para serem legíveis no plano geral.

export const ELEPHANT_SCALE = 2;

export const Quarry: React.FC = () => {
  const frame = useCurrentFrame();
  const on = Math.min(1, Math.max(0, track("quarry.on", frame, 0)));
  const blocks = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 46; i++) {
      const k = `qb${i}`;
      const x = QUARRY[0] + randRange(`${k}x`, -34, 34);
      const z = QUARRY[2] + randRange(`${k}z`, -30, 30);
      if (Math.abs(x - QUARRY[0]) < 10 && Math.abs(z - QUARRY[2]) < 10) continue; // a cava central fica vazia
      out.push({ p: [x, QUARRY[1] + 1.5 + (rand(`${k}s`) < 0.3 ? 3 : 0), z], r: [0, rand(`${k}r`) * 0.8, 0], s: [5, 3, 3.5], c: PALETTE.marble });
    }
    return out;
  }, []);
  const dashes = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 70; i++) out.push({ p: routePoint(i / 70).map((v, a) => (a === 1 ? v + 0.25 : v)) as [number, number, number], s: [2.2, 0.2, 1.2], c: "#f0d9a0" });
    return out;
  }, []);
  const elephants = useMemo(() => {
    const out: { p: [number, number, number]; yaw: number; load: boolean; walk: number }[] = [];
    for (let i = 0; i < 16; i++) {
      const s = (0.04 + i / 16 + frame * 0.00045) % 1;
      const a = routePoint(s);
      const b = routePoint(Math.min(1, s + 0.01));
      out.push({ p: [a[0], a[1], a[2]], yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), load: i % 3 !== 0, walk: frame * 0.12 + i });
    }
    return out;
  }, [frame]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ ...MATTE }), []);
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.marble, ...MATTE, transparent: true }), []);
  white.opacity = on;
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d8a86", ...MATTE, transparent: true }), []);
  skin.opacity = on;
  if (on <= 0.002) return null;
  return (
    <group>
      {/* a cava da pedreira: três terraços de mármore */}
      {[0, 1, 2].map((t) => (
        <mesh key={t} position={[QUARRY[0], QUARRY[1] + 1.5 + t * 3, QUARRY[2]]} receiveShadow>
          <boxGeometry args={[80 - t * 22, 3, 70 - t * 20]} />
          <primitive object={white} attach="material" />
        </mesh>
      ))}
      <mesh position={[QUARRY[0], QUARRY[1] + 0.3, QUARRY[2]]}>
        <boxGeometry args={[36, 0.6, 30]} />
        <meshStandardMaterial color={PALETTE.marbleShade} {...MATTE} transparent opacity={on} />
      </mesh>
      <Instanced items={blocks} geometry={UNIT_BOX} material={mat} color={null} shadow />
      <Instanced items={dashes} geometry={UNIT_BOX} material={mat} color={null} />
      {elephants.map((e, i) => (
        <group key={i} position={e.p} rotation={[0, e.yaw, 0]} scale={ELEPHANT_SCALE}>
          <Elephant walk={e.walk} load={e.load} skin={skin} white={white} />
        </group>
      ))}
    </group>
  );
};

/** Elefante low-poly (origem nos pés, de frente para +z, ~3 m de altura). */
export const Elephant: React.FC<{ walk: number; load: boolean; skin: THREE.Material; white: THREE.Material }> = ({ walk, load, skin, white }) => {
  const leg = Math.sin(walk) * 0.25;
  return (
    <group>
      <mesh position={[0, 2.1, 0]} castShadow material={skin}>
        <boxGeometry args={[2.2, 2.2, 3.6]} />
      </mesh>
      <mesh position={[0, 2.8, 2.2]} castShadow material={skin}>
        <boxGeometry args={[1.6, 1.5, 1.4]} />
      </mesh>
      {[[-0.6, 1.2, 1.3], [0.6, 1.2, 1.3], [-0.6, 1.2, -1.3], [0.6, 1.2, -1.3]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z + (i % 2 ? leg : -leg)]} material={skin}>
          <boxGeometry args={[0.6, 2.4, 0.6]} />
        </mesh>
      ))}
      {/* tromba em três segmentos e orelhas */}
      <mesh position={[0, 2.2, 3.0]} rotation={[0.6, 0, 0]} material={skin}>
        <cylinderGeometry args={[0.25, 0.3, 1.4, 6]} />
      </mesh>
      <mesh position={[0, 1.4, 3.4]} rotation={[0.1, 0, 0]} material={skin}>
        <cylinderGeometry args={[0.18, 0.25, 1.2, 6]} />
      </mesh>
      <mesh position={[0, 0.7, 3.45]} material={skin}>
        <cylinderGeometry args={[0.14, 0.18, 0.8, 6]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.0, 2.8, 2.0]} rotation={[0, s * 0.5, 0]} material={skin}>
          <boxGeometry args={[0.1, 1.3, 1.2]} />
        </mesh>
      ))}
      {/* presas e o mahout (condutor) no pescoço */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.45, 2.0, 3.0]} rotation={[1.2, 0, 0]} material={white}>
          <coneGeometry args={[0.1, 0.8, 5]} />
        </mesh>
      ))}
      <mesh position={[0, 3.9, 1.4]} material={skin}>
        <boxGeometry args={[0.6, 0.8, 0.5]} />
      </mesh>
      {load ? (
        <mesh position={[0, 3.9, 0.2]} castShadow material={white}>
          <boxGeometry args={[1.8, 1.2, 2.2]} />
        </mesh>
      ) : null}
    </group>
  );
};

export const QUARRY_LABEL = [QUARRY[0], QUARRY[1] + 14, QUARRY[2]] as [number, number, number];
