import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import { CENOTE_CENTER, PLATFORM_Y, SACBE_Z0, SACBE_Z1 } from "./siteConstants";
import { halfAt } from "./Pyramid";

// Mata low-poly instanciada (troncos + 2 tons de copa) ao redor do sítio e, quando jungle.amount > 0,5, sobre a
// pirâmide (cena 7: a selva cobre El Castillo); casas de palha da cidade ao sul (escala por city.on).

/** PRNG determinístico (mulberry32) — a mata é igual em todo render. */
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

type Tree = { x: number; y: number; z: number; s: number; k: number };
const ring = (() => {
  const r = rng(7);
  const out: Tree[] = [];
  while (out.length < 340) {
    const a = r() * Math.PI * 2;
    const d = 72 + r() * 125;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d + 10;
    if (Math.hypot(x - CENOTE_CENTER[0], z - CENOTE_CENTER[2]) < 52) continue; // clareira do cenote
    if (Math.abs(x) < 9 && z < SACBE_Z1 + 30 && z > SACBE_Z0) continue; // corredor do sacbe
    if (Math.abs(x - 72) < 24 && Math.abs(z - 18) < 20) continue; // pedreira
    if (Math.abs(x) < 12 && z > 40 && z < 125) continue; // caminho de hoje (cena 8)
    out.push({ x, y: 0, z, s: 0.75 + r() * 0.9, k: r() < 0.5 ? 0 : 1 });
  }
  // mata ao redor do cenote sagrado (clareira ~38 m; corredor do sacbe livre)
  while (out.length < 470) {
    const a = r() * Math.PI * 2;
    const d = 38 + r() * r() * 75;
    const x = CENOTE_CENTER[0] + Math.cos(a) * d;
    const z = CENOTE_CENTER[2] + Math.sin(a) * d;
    if (Math.abs(x) < 9 && z > SACBE_Z1) continue;
    // corredor livre na direção da câmera do cenote (nordeste: az 135°), para a borda e a água ficarem visíveis
    if ((x - CENOTE_CENTER[0]) * 0.707 - (z - CENOTE_CENTER[2]) * 0.707 > 0.72 * d) continue;
    out.push({ x, y: 0, z, s: 0.8 + r() * 0.9, k: r() < 0.5 ? 0 : 1 });
  }
  return out;
})();
const onPyramid = (() => {
  const r = rng(11);
  const out: Tree[] = [];
  while (out.length < 260) {
    const y = 0.5 + r() * (PLATFORM_Y - 1.5);
    const w = halfAt(y) - 1.2;
    out.push({ x: (r() * 2 - 1) * w, y, z: (r() * 2 - 1) * w, s: 1.0 + r() * 1.0, k: r() < 0.5 ? 0 : 1 });
  }
  return out;
})();

const ALL = [...ring, ...onPyramid];
const N_RING = ring.length;

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const S = new THREE.Vector3();
const P = new THREE.Vector3();
const Y_AXIS = new THREE.Vector3(0, 1, 0);

export const Jungle: React.FC<{ amount: number }> = ({ amount }) => {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const canA = useRef<THREE.InstancedMesh>(null);
  const canB = useRef<THREE.InstancedMesh>(null);
  const k = Math.min(1, Math.max(0, amount));
  const kp = Math.min(1, Math.max(0, (amount - 0.5) * 2));
  // tronco e copa compartilham a MESMA matriz por instância → o deslocamento vertical vai na geometria
  const geos = useMemo(() => ({
    trunk: new THREE.BoxGeometry(0.6, 2.4, 0.6).translate(0, 1.2, 0),
    canopy: new THREE.ConeGeometry(2.4, 4.6, 6).translate(0, 3.6, 0),
  }), []);
  useLayoutEffect(() => {
    const n = ALL.length;
    const a = canA.current, b = canB.current, t = trunks.current;
    if (!a || !b || !t) return;
    let ia = 0, ib = 0;
    for (let i = 0; i < n; i++) {
      const tree = ALL[i];
      const scale = tree.s * (i < N_RING ? 0.35 + 0.65 * k : kp);
      P.set(tree.x, tree.y, tree.z);
      Q.setFromAxisAngle(Y_AXIS, tree.x * 0.7);
      S.setScalar(scale);
      M.compose(P, Q, S);
      t.setMatrixAt(i, M);
      if (tree.k) b.setMatrixAt(ib++, M);
      else a.setMatrixAt(ia++, M);
    }
    // instâncias não usadas: escala ~0
    S.setScalar(0.0001);
    M.compose(P, Q, S);
    for (let j = ia; j < n; j++) a.setMatrixAt(j, M);
    for (let j = ib; j < n; j++) b.setMatrixAt(j, M);
    a.count = n; b.count = n; t.count = n;
    a.instanceMatrix.needsUpdate = true;
    b.instanceMatrix.needsUpdate = true;
    t.instanceMatrix.needsUpdate = true;
  }, [k, kp]);
  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, ALL.length]} geometry={geos.trunk} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial color={PALETTE.trunk} {...MATTE} />
      </instancedMesh>
      <instancedMesh ref={canA} args={[undefined, undefined, ALL.length]} geometry={geos.canopy} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial color={PALETTE.jungle} {...MATTE} />
      </instancedMesh>
      <instancedMesh ref={canB} args={[undefined, undefined, ALL.length]} geometry={geos.canopy} castShadow receiveShadow frustumCulled={false}>
        <meshStandardMaterial color={PALETTE.jungleLight} {...MATTE} />
      </instancedMesh>
    </group>
  );
};

Jungle.displayName = "Jungle";

/** Casas de palha da cidade ao sul da praça (escala por city.on). */
export const City: React.FC<{ on: number }> = ({ on }) => {
  const houses = useMemo(() => {
    const r = rng(3);
    const out: [number, number, number][] = [];
    while (out.length < 92) {
      const aroundCenote = out.length >= 46;
      const x = aroundCenote ? (r() * 2 - 1) * 95 : (r() * 2 - 1) * 72;
      const z = aroundCenote ? CENOTE_CENTER[2] + (r() * 2 - 1) * 95 : 52 + r() * 50;
      if (Math.abs(x) < 10 && !aroundCenote) continue;
      if (aroundCenote && (Math.abs(x) < 9 || Math.hypot(x, z - CENOTE_CENTER[2]) < 40)) continue;
      out.push([x, z, r()]);
    }
    return out;
  }, []);
  if (on < 0.01) return null;
  return (
    <group>
      {houses.map(([x, z, r], i) => (
        <group key={i} position={[x, 0, z]} scale={[on, on, on]} rotation={[0, r * 2, 0]}>
          <mesh position={[0, 1.4, 0]} castShadow>
            <boxGeometry args={[4.2 + r, 2.8, 4.2]} />
            <meshStandardMaterial color={PALETTE.plasterShade} {...MATTE} />
          </mesh>
          <mesh position={[0, 3.9, 0]} castShadow>
            <coneGeometry args={[3.6 + r * 0.5, 2.6, 4]} />
            <meshStandardMaterial color={i % 3 ? PALETTE.thatch : PALETTE.thatchDark} {...MATTE} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
