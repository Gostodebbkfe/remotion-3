import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";
import { MATTE, PALETTE } from "../theme";

// Paris low-poly em volta do Champ de Mars: quadras haussmannianas instanciadas (corpo creme + telhado de zinco) a
// leste, oeste e na margem norte (Passy/Trocadéro), deixando livres o rio, a torre, os Invalides e o Trocadéro. Com a
// trilha city.modern (cena 8) surgem os marcos de hoje: Tour Montparnasse e as torres de La Défense no horizonte oeste.

const BODY = ["#d9cdb3", "#cfc3a8", "#e0d6c0", "#c8bda6", "#d6c9ad"];
const ROOF = ["#7d8894", "#6a747f", "#8a929c"];
type Spot = { x: number; z: number; w: number; d: number; h: number };

const spots = (): Spot[] => {
  const out: Spot[] = [];
  const cell = 17;
  const add = (x0: number, x1: number, z0: number, z1: number, skip?: (x: number, z: number) => boolean) => {
    for (let x = x0; x <= x1; x += cell)
      for (let z = z0; z <= z1; z += cell) {
        const jx = x + (rand(`jx:${x}:${z}`) - 0.5) * 3, jz = z + (rand(`jz:${x}:${z}`) - 0.5) * 3;
        if (skip && skip(jx, jz)) continue;
        out.push({ x: jx, z: jz, w: 10 + rand(`w:${x}:${z}`) * 4, d: 10 + rand(`d:${x}:${z}`) * 4, h: 7 + rand(`h:${x}:${z}`) * 2.5 });
      }
  };
  add(-235, -62, -50, 185); // oeste (Grenelle)
  add(62, 235, -50, 185, (x, z) => Math.abs(x - 96) < 36 && Math.abs(z + 28) < 44); // leste, menos os Invalides
  add(-235, 235, -250, -95, (x, z) => Math.abs(x) < 82 && z > -225); // margem norte, menos a colina do Trocadéro
  return out;
};

const MODERN: { x: number; z: number; w: number; d: number; h: number; c: string }[] = [
  { x: -150, z: 150, w: 24, d: 20, h: 84, c: "#4a5058" }, // Tour Montparnasse (210 m)
  { x: -345, z: -110, w: 34, d: 30, h: 150, c: "#8fb4cf" },
  { x: -380, z: -70, w: 30, d: 30, h: 120, c: "#9fc0d8" },
  { x: -330, z: -40, w: 28, d: 28, h: 96, c: "#a7c4da" },
  { x: -400, z: -140, w: 40, d: 36, h: 110, c: "#86aac6" },
  { x: -360, z: -170, w: 26, d: 26, h: 90, c: "#9fc0d8" },
];

export const City: React.FC = () => {
  const frame = useCurrentFrame();
  const modern = clamp(track("city.modern", frame, 0), 0, 1);
  const list = useMemo(spots, []);
  const n = list.length;
  const bodyGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []);
  const roofGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), []);
  const bodyMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE }), []);
  const roofMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE }), []);
  const body = useRef<THREE.InstancedMesh>(null);
  const roof = useRef<THREE.InstancedMesh>(null);
  const done = useRef(false);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const c = useMemo(() => new THREE.Color(), []);
  useLayoutEffect(() => {
    if (done.current || !body.current || !roof.current) return;
    list.forEach((b, i) => {
      q.identity();
      v.set(b.x, 0, b.z);
      s.set(b.w, b.h, b.d);
      m.compose(v, q, s);
      body.current!.setMatrixAt(i, m);
      v.set(b.x, b.h, b.z);
      s.set(b.w * 0.86, 1.6 + rand(`r:${i}`) * 0.8, b.d * 0.86);
      m.compose(v, q, s);
      roof.current!.setMatrixAt(i, m);
      body.current!.setColorAt(i, c.set(BODY[Math.floor(rand(`cb:${i}`) * BODY.length)]));
      roof.current!.setColorAt(i, c.set(ROOF[Math.floor(rand(`cr:${i}`) * ROOF.length)]));
    });
    for (const mesh of [body.current!, roof.current!]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
    done.current = true;
  }, [list, m, q, v, s, c]);

  return (
    <group>
      <instancedMesh ref={body} args={[bodyGeo, bodyMat, n]} castShadow />
      <instancedMesh ref={roof} args={[roofGeo, roofMat, n]} />
      {/* Paris de hoje (trilha city.modern) */}
      {MODERN.map((t, i) => (
        <mesh key={i} position={[t.x, 0, t.z]} scale={[1, Math.max(0.001, modern), 1]} castShadow>
          <boxGeometry args={[t.w, t.h, t.d]} />
          <meshStandardMaterial color={t.c} roughness={0.5} metalness={0.25} flatShading />
        </mesh>
      ))}
    </group>
  );
};

/** Paleta de referência para outros componentes (pavilhões da Exposição). */
export const PARIS_COLORS = { cream: PALETTE.parisStone, roof: PALETTE.parisRoof };
