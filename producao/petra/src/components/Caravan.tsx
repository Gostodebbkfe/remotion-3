import { useMemo } from "react";
import * as THREE from "three";
import { MATTE } from "../theme";
import type { Vec3 } from "../utils/animation";
import { routePoint } from "./siteConstants";

// Caravana de camelos low-poly na rota do incenso (cena 2): 6 camelos com saddle blanket e 2 condutores a pé que os
// Figures do People.tsx acompanham. Cada camelo anda ao longo da polilinha ROUTE pela trilha caravan.progress.
const fur = new THREE.MeshStandardMaterial({ color: "#b89a6c", ...MATTE });
const furDark = new THREE.MeshStandardMaterial({ color: "#8d7450", ...MATTE });
const blanket = new THREE.MeshStandardMaterial({ color: "#a63d3d", ...MATTE });
const blanket2 = new THREE.MeshStandardMaterial({ color: "#2e5e8c", ...MATTE });
const load = new THREE.MeshStandardMaterial({ color: "#d9c9a4", ...MATTE });

const Camel: React.FC<{ p: Vec3; yaw: number; walk: number; k: number }> = ({ p, yaw, walk, k }) => {
  const sw = Math.sin(walk) * 0.45;
  const legs: [number, number, number][] = [
    [0.9, -0.35, sw],
    [0.9, 0.35, -sw],
    [-0.9, -0.35, -sw],
    [-0.9, 0.35, sw],
  ];
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <mesh position={[0, 1.75, 0]} material={fur} castShadow>
        <boxGeometry args={[2.6, 1.15, 1.05]} />
      </mesh>
      <mesh position={[0.1, 2.55, 0]} material={furDark} castShadow>
        <sphereGeometry args={[0.55, 7, 5]} />
      </mesh>
      <mesh position={[0, 2.05, 0]} material={k % 2 ? blanket : blanket2}>
        <boxGeometry args={[1.8, 0.5, 1.25]} />
      </mesh>
      <mesh position={[0.1, 2.3, 0]} material={load} castShadow>
        <boxGeometry args={[1.2, 0.6, 0.9]} />
      </mesh>
      <mesh position={[1.35, 2.45, 0]} rotation={[0, 0, -0.55]} material={fur} castShadow>
        <boxGeometry args={[0.5, 1.4, 0.5]} />
      </mesh>
      <mesh position={[1.78, 3.05, 0]} material={furDark} castShadow>
        <boxGeometry args={[0.75, 0.45, 0.42]} />
      </mesh>
      <mesh position={[-1.4, 1.9, 0]} rotation={[0, 0, 0.5]} material={furDark}>
        <boxGeometry args={[0.2, 0.9, 0.2]} />
      </mesh>
      {legs.map(([x, z, a], i) => (
        <mesh key={i} position={[x, 0.65, z]} rotation={[a, 0, 0]} material={furDark} castShadow>
          <boxGeometry args={[0.26, 1.3, 0.26]} />
        </mesh>
      ))}
    </group>
  );
};

export const Caravan: React.FC<{ on: number; progress: number; frame: number }> = ({ on, progress, frame }) => {
  const camels = useMemo(() => {
    const out: { p: Vec3; yaw: number; k: number }[] = [];
    for (let k = 0; k < 6; k++) {
      const s = Math.max(0, Math.min(1, progress - k * 0.035));
      const p = routePoint(s);
      const q = routePoint(Math.min(1, s + 0.01));
      const dx = q[0] - p[0];
      const dz = q[2] - p[2];
      out.push({ p: [p[0], p[1], p[2] + (k % 2 ? 1.6 : -1.6)], yaw: Math.atan2(-dz, dx), k });
    }
    return out;
  }, [progress]);
  if (on <= 0.01) return null;
  return (
    <group>
      {camels.map((c, i) => (
        <Camel key={i} p={c.p} yaw={c.yaw} walk={frame * 0.22 + i} k={c.k} />
      ))}
    </group>
  );
};

