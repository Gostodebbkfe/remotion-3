import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { rand } from "../utils/animation";
import { MATTE, PALETTE } from "../theme";
import { CUT, SEINE_HALF, SEINE_Z, ÉCOLE_Z } from "./towerConstants";

// Solo e cenário fixo do diorama: plano de solo com a escavação da cena 4 e o leito do Sena recortados (ShapeGeometry
// com furos), tapete de pedrisco sob a torre, gramados e aléias do Champ de Mars, Sena com cais e Pont d'Iéna, colina
// baixa do Trocadéro com o palácio de 1889, École Militaire ao sul, cúpula dos Invalides a leste e as fiadas de árvores.

const HALF = 300;
const RIVER_Z0 = SEINE_Z - SEINE_HALF, RIVER_Z1 = SEINE_Z + SEINE_HALF;

/** Retângulo (x0..x1, z0..z1) como furo de um THREE.Shape (o plano é rotacionado: y_shape = −z_mundo). */
const hole = (x0: number, x1: number, z0: number, z1: number) => {
  const p = new THREE.Path();
  p.moveTo(x0, -z0);
  p.lineTo(x1, -z0);
  p.lineTo(x1, -z1);
  p.lineTo(x0, -z1);
  p.closePath();
  return p;
};

const Trees: React.FC = () => {
  const spots = useMemo(() => {
    const out: { x: number; z: number; s: number; kind: 0 | 1 }[] = [];
    for (let z = 36; z <= 186; z += 10) for (const x of [-23.5, 23.5, -31, 31]) out.push({ x, z, s: 0.85 + rand(`t:${x}:${z}`) * 0.3, kind: 0 });
    for (let x = -110; x <= 110; x += 11) {
      if (x < -62 || x > 52) out.push({ x, z: -53.5, s: 0.8 + rand(`q:${x}`) * 0.25, kind: 0 });
      out.push({ x: x + 4, z: -79, s: 0.8 + rand(`r:${x}`) * 0.25, kind: 0 });
    }
    for (let i = 0; i < 34; i++) out.push({ x: -85 + rand(`gx:${i}`) * 170, z: -128 + rand(`gz:${i}`) * 42, s: 0.7 + rand(`gs:${i}`) * 0.4, kind: rand(`gk:${i}`) > 0.5 ? 1 : 0 });
    return out;
  }, []);
  const n = spots.length;
  const geos = useMemo(
    () => ({
      trunk: new THREE.BoxGeometry(0.34, 1.4, 0.34).translate(0, 0.7, 0),
      round: new THREE.DodecahedronGeometry(1.5, 0).translate(0, 2.5, 0),
      cone: new THREE.ConeGeometry(1.2, 3.2, 7).translate(0, 2.6, 0),
    }),
    [],
  );
  const mats = useMemo(
    () => ({
      trunk: new THREE.MeshStandardMaterial({ color: "#5a4634", ...MATTE }),
      round: new THREE.MeshStandardMaterial({ color: "#6f9a4e", ...MATTE }),
      cone: new THREE.MeshStandardMaterial({ color: "#4f7f44", ...MATTE }),
    }),
    [],
  );
  const trunk = useRef<THREE.InstancedMesh>(null);
  const round = useRef<THREE.InstancedMesh>(null);
  const cone = useRef<THREE.InstancedMesh>(null);
  const done = useRef(false);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  useLayoutEffect(() => {
    if (done.current || !trunk.current || !round.current || !cone.current) return;
    spots.forEach((t, i) => {
      q.setFromAxisAngle(up, t.x * 0.7 + t.z);
      v.set(t.x, 0, t.z);
      s.set(t.s, t.s, t.s);
      m.compose(v, q, s);
      trunk.current!.setMatrixAt(i, m);
      const hidden = m.clone().scale(new THREE.Vector3(0.0001, 0.0001, 0.0001));
      round.current!.setMatrixAt(i, t.kind === 0 ? m : hidden);
      cone.current!.setMatrixAt(i, t.kind === 1 ? m : hidden);
    });
    for (const mesh of [trunk.current, round.current, cone.current]) mesh!.instanceMatrix.needsUpdate = true;
    done.current = true;
  }, [spots, m, q, v, s, up]);
  return (
    <group>
      <instancedMesh ref={trunk} args={[geos.trunk, mats.trunk, n]} castShadow />
      <instancedMesh ref={round} args={[geos.round, mats.round, n]} castShadow />
      <instancedMesh ref={cone} args={[geos.cone, mats.cone, n]} castShadow />
    </group>
  );
};

export const Ground: React.FC = () => {
  const groundGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-HALF, -HALF);
    sh.lineTo(HALF, -HALF);
    sh.lineTo(HALF, HALF);
    sh.lineTo(-HALF, HALF);
    sh.closePath();
    sh.holes.push(hole(-HALF, HALF, RIVER_Z0, RIVER_Z1));
    sh.holes.push(hole(CUT.x0, CUT.x1, CUT.z0, CUT.z1));
    const g = new THREE.ShapeGeometry(sh);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const apronGeo = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-50, 57);
    sh.lineTo(40, 57);
    sh.lineTo(40, -36);
    sh.lineTo(-50, -36);
    sh.closePath();
    sh.holes.push(hole(CUT.x0, CUT.x1, CUT.z0, CUT.z1));
    const g = new THREE.ShapeGeometry(sh);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const mats = useMemo(
    () => ({
      urban: new THREE.MeshStandardMaterial({ color: "#b4ad9c", ...MATTE }),
      gravel: new THREE.MeshStandardMaterial({ color: PALETTE.gravel, ...MATTE }),
      grass: new THREE.MeshStandardMaterial({ color: PALETTE.grass, ...MATTE }),
      water: new THREE.MeshStandardMaterial({ color: PALETTE.seine, roughness: 0.35, metalness: 0.1, flatShading: true }),
      quay: new THREE.MeshStandardMaterial({ color: PALETTE.quay, ...MATTE }),
      stone: new THREE.MeshStandardMaterial({ color: PALETTE.parisStone, ...MATTE }),
      roof: new THREE.MeshStandardMaterial({ color: PALETTE.parisRoof, ...MATTE }),
      gold: new THREE.MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.5, metalness: 0.3, flatShading: true }),
      hill: new THREE.MeshStandardMaterial({ color: PALETTE.grassDark, ...MATTE }),
    }),
    [],
  );
  const patch = (x: number, z: number, w: number, d: number, mat: THREE.Material, y = 0.04, key?: string) => (
    <mesh key={key} position={[x, y, z]} rotation={[-Math.PI / 2, 0, 0]} material={mat} receiveShadow>
      <planeGeometry args={[w, d]} />
    </mesh>
  );
  return (
    <group>
      <mesh geometry={groundGeo} material={mats.urban} receiveShadow />
      {/* tapete de pedrisco sob a torre (com a escavação recortada) · gramados e aléias do Champ de Mars */}
      <mesh geometry={apronGeo} material={mats.gravel} position={[0, 0.03, 0]} receiveShadow />
      {patch(0, 112, 12, 160, mats.gravel, 0.04)}
      {[-13, 13].map((x) => [66, 150].map((z) => patch(x, z, 16, 76, mats.grass, 0.05, `l${x}:${z}`)))}
      {patch(0, -44, 260, 18, mats.gravel, 0.04)}
      {/* pátio de montagem (cena 5) */}
      {patch(-4, 75, 42, 38, mats.gravel, 0.06)}
      {patch(0, -105, 230, 50, mats.grass, 0.04)}
      {/* Sena · cais · Pont d'Iéna */}
      <mesh position={[0, -0.9, SEINE_Z]} rotation={[-Math.PI / 2, 0, 0]} material={mats.water}>
        <planeGeometry args={[HALF * 2, SEINE_HALF * 2]} />
      </mesh>
      <mesh position={[0, -0.5, RIVER_Z1 + 0.6]} material={mats.quay}><boxGeometry args={[HALF * 2, 1.2, 1.2]} /></mesh>
      <mesh position={[0, -0.5, RIVER_Z0 - 0.6]} material={mats.quay}><boxGeometry args={[HALF * 2, 1.2, 1.2]} /></mesh>
      <group>
        <mesh position={[0, 0.9, SEINE_Z]} material={mats.stone} castShadow receiveShadow><boxGeometry args={[14, 1.1, SEINE_HALF * 2 + 8]} /></mesh>
        {[-6, -2, 2, 6].map((z) => (
          <mesh key={z} position={[0, -0.4, SEINE_Z + z]} material={mats.stone} castShadow><boxGeometry args={[13, 1.6, 1.6]} /></mesh>
        ))}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 7, 1.9, SEINE_Z + s * (SEINE_HALF + 3.5)]} material={mats.quay} castShadow><boxGeometry args={[1.2, 1.0, 1.2]} /></mesh>
        ))}
      </group>
      {/* colina do Trocadéro + palácio (1889) */}
      <mesh position={[0, 2.5, -150]} material={mats.hill}><cylinderGeometry args={[62, 70, 5, 12]} /></mesh>
      <group position={[0, 5, -128]}>
        <mesh position={[0, 4, 0]} material={mats.stone} castShadow><boxGeometry args={[70, 8, 12]} /></mesh>
        <mesh position={[0, 8.6, 0]} material={mats.roof} castShadow><boxGeometry args={[72, 1.4, 13]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 38, 0, 0]}>
            <mesh position={[0, 6, 0]} material={mats.stone} castShadow><boxGeometry args={[9, 12, 9]} /></mesh>
            <mesh position={[0, 13.6, 0]} material={mats.roof} castShadow><coneGeometry args={[6.5, 4, 8]} /></mesh>
          </group>
        ))}
        <mesh position={[0, 10.5, -1]} material={mats.roof} castShadow><coneGeometry args={[9, 5, 8]} /></mesh>
      </group>
      {/* École Militaire (sul) */}
      <group position={[0, 0, ÉCOLE_Z]}>
        <mesh position={[0, 4.5, 0]} material={mats.stone} castShadow><boxGeometry args={[110, 9, 20]} /></mesh>
        <mesh position={[0, 10, 0]} material={mats.roof} castShadow><boxGeometry args={[112, 2.2, 22]} /></mesh>
        {[-48, 0, 48].map((x) => (
          <group key={x} position={[x, 0, -4]}>
            <mesh position={[0, 6.5, 0]} material={mats.stone} castShadow><boxGeometry args={[16, 13, 16]} /></mesh>
            <mesh position={[0, 14.6, 0]} material={mats.roof} castShadow><boxGeometry args={[17, 3, 17]} /></mesh>
            {x === 0 ? <mesh position={[0, 18.5, 0]} material={mats.gold} castShadow><sphereGeometry args={[4, 10, 7]} /></mesh> : null}
          </group>
        ))}
      </group>
      {/* Invalides (lés-nordeste) */}
      <group position={[96, 0, -28]}>
        <mesh position={[0, 5, 0]} material={mats.stone} castShadow><boxGeometry args={[22, 10, 60]} /></mesh>
        <mesh position={[0, 11, 0]} material={mats.roof} castShadow><boxGeometry args={[23, 2, 61]} /></mesh>
        <mesh position={[-14, 7, 0]} material={mats.stone} castShadow><boxGeometry args={[12, 14, 14]} /></mesh>
        <mesh position={[-14, 19, 0]} material={mats.gold} castShadow><sphereGeometry args={[6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
        <mesh position={[-14, 26, 0]} material={mats.gold} castShadow><coneGeometry args={[1.6, 5, 6]} /></mesh>
      </group>
      <Trees />
    </group>
  );
};
