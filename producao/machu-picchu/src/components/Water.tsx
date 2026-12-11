// Machu Picchu — água: nascente captada na encosta, canal de 749 m descendo (canal.draw),
// escadaria das 16 fontes (fountains.on) e as saídas de drenagem urbanas (drains.on).
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { CANAL_X, FOUNTAINS, SPRING } from "./siteConstants";
import { Instanced, type Instance } from "./Instanced";

export const Water: React.FC = () => {
  const frame = useCurrentFrame();
  const on = track("water.on", frame, 0);
  const draw = track("canal.draw", frame, 0);
  const fount = track("fountains.on", frame, 0);
  const drains = track("drains.on", frame, 0);

  const basins = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < FOUNTAINS.n; i++) {
      const z = FOUNTAINS.z0 - (i * (FOUNTAINS.z0 - FOUNTAINS.z1)) / (FOUNTAINS.n - 1);
      out.push({ p: [FOUNTAINS.x, -i * 0.55 + 0.3, z], s: [7, 1.8, 5], c: PALETTE.stone });
    }
    return out;
  }, []);
  const steps = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < FOUNTAINS.n - 1; i++) {
      const z = FOUNTAINS.z0 - (i * (FOUNTAINS.z0 - FOUNTAINS.z1)) / (FOUNTAINS.n - 1);
      const dz = (FOUNTAINS.z0 - FOUNTAINS.z1) / (FOUNTAINS.n - 1);
      out.push({ p: [FOUNTAINS.x, -i * 0.55 - 0.5, z - dz / 2], s: [3.4, 1.6, dz * 0.8], c: PALETTE.granite });
    }
    return out;
  }, []);
  const tops = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < FOUNTAINS.n; i++) {
      const z = FOUNTAINS.z0 - (i * (FOUNTAINS.z0 - FOUNTAINS.z1)) / (FOUNTAINS.n - 1);
      out.push({ p: [FOUNTAINS.x, -i * 0.55 + 0.75, z], s: [5.4, 0.3, 3.6], c: PALETTE.pool });
    }
    return out;
  }, []);
  const jets = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < FOUNTAINS.n; i++) {
      const z = FOUNTAINS.z0 - (i * (FOUNTAINS.z0 - FOUNTAINS.z1)) / (FOUNTAINS.n - 1);
      out.push({ p: [FOUNTAINS.x, -i * 0.55 + 1.6, z], s: [0.7, 2.4, 0.7], c: PALETTE.pool });
    }
    return out;
  }, []);
  const outs = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 12; i++) {
      const side = i % 2 ? 1 : -1;
      out.push({ p: [side * (30 + (i % 4) * 16), 1.2, -80 + i * 12], s: [1.0, 0.8, 1.3], c: PALETTE.graniteDark });
    }
    return out;
  }, []);

  if (on <= 0.02) return null;
  const canalLen = SPRING[2] - FOUNTAINS.z0;
  return (
    <group>
      {/* nascente: poça + muro de captação */}
      <mesh position={[SPRING[0], SPRING[1] - 0.4, SPRING[2]]}>
        <boxGeometry args={[10, 1.2, 7]} />
        <meshStandardMaterial color={PALETTE.pool} roughness={0.25} />
      </mesh>
      <mesh position={[SPRING[0], SPRING[1] + 0.6, SPRING[2] + 4.4]}>
        <boxGeometry args={[14, 2.4, 1.6]} />
        <meshStandardMaterial color={PALETTE.granite} {...MATTE} />
      </mesh>
      {/* canal descendo a encosta (desenhado por canal.draw) */}
      <group scale={[1, 1, Math.max(0.01, draw)]}>
        <mesh position={[CANAL_X, 0.5, SPRING[2] - (canalLen / 2) * 1]}>
          <boxGeometry args={[2.4, 0.7, canalLen]} />
          <meshStandardMaterial color={PALETTE.granite} {...MATTE} />
        </mesh>
        <mesh position={[CANAL_X, 0.92, SPRING[2] - canalLen / 2]}>
          <boxGeometry args={[0.8, 0.2, canalLen * on]} />
          <meshStandardMaterial color={PALETTE.pool} roughness={0.2} />
        </mesh>
      </group>
      {/* vala escavada por onde a escadaria desce */}
      <mesh position={[FOUNTAINS.x, -4.6, (FOUNTAINS.z0 + FOUNTAINS.z1) / 2]}>
        <boxGeometry args={[11, 9.4, FOUNTAINS.z0 - FOUNTAINS.z1 + 14]} />
        <meshStandardMaterial color={PALETTE.soil} {...MATTE} />
      </mesh>
      {/* escadaria de 16 fontes */}
      <Instanced items={basins} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} shadow />
      {fount > 0.02 ? (
        <group>
          <Instanced items={steps} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} shadow />
          <Instanced items={tops} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ roughness: 0.2 })} color={null} />
        </group>
      ) : null}
      {fount > 0.02 ? (
        <group scale={[1, Math.max(0.01, fount), 1]}>
          <Instanced items={jets} geometry={new THREE.CylinderGeometry(1, 1, 1, 6)} material={new THREE.MeshStandardMaterial({ roughness: 0.2 })} color={null} />
        </group>
      ) : null}
      {drains > 0.02 ? (
        <group scale={[Math.max(0.01, drains), 1, 1]}>
          <Instanced items={outs} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} />
        </group>
      ) : null}
    </group>
  );
};
