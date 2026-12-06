import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Figura de trabalhador low-poly compartilhada (camponeses da cena 4, carregadores da trilha na 7): pernas, túnica com
// braços, cabeça, chapéu de palha, cesta nas costas e pilão — tudo instanciado (uma InstancedMesh por peça, mesma matriz
// por figura) e função do frame (determinístico). Origem nos pés; a figura olha para +z local; a cesta fica em −z (costas).

export type WorkerPose = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  robe: number; // índice em ROBE_COLORS
  basket?: boolean;
  rammer?: number; // lift do pilão (0 = baque, 1 = no alto); undefined = sem pilão
};

export const ROBE_COLORS = ["#8a6a46", "#6f6a5a", "#9a7b4f", "#5f6a7a", "#7a5a3a", "#8c4f3a", "#a08a5c"];

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};

const legsGeometry = () => mergeGeometries([box(0.09, 0.26, 0.1, -0.065, 0.13, 0), box(0.09, 0.26, 0.1, 0.065, 0.13, 0)]);
const tunicGeometry = () =>
  mergeGeometries([box(0.26, 0.36, 0.17, 0, 0.44, 0), box(0.07, 0.3, 0.07, -0.165, 0.45, 0), box(0.07, 0.3, 0.07, 0.165, 0.45, 0)]);
const headGeometry = () => {
  const g = new THREE.SphereGeometry(0.085, 7, 6);
  g.translate(0, 0.7, 0);
  return g;
};
const hatGeometry = () => {
  const g = new THREE.ConeGeometry(0.17, 0.09, 8);
  g.translate(0, 0.8, 0);
  return g;
};
const basketGeometry = () => box(0.2, 0.22, 0.16, 0, 0.5, -0.2);
/** Pilão de pé: bloco na base + haste; origem = base do bloco. */
const rammerGeometry = () => mergeGeometries([box(0.16, 0.26, 0.16, 0, 0.13, 0), box(0.05, 1.0, 0.05, 0, 0.76, 0)]);

type Props = { count: number; poses: (i: number) => WorkerPose };

export const WorkerFigureSet: React.FC<Props> = ({ count, poses }) => {
  const frame = useCurrentFrame();
  const geos = useMemo(
    () => ({ legs: legsGeometry(), tunic: tunicGeometry(), head: headGeometry(), hat: hatGeometry(), basket: basketGeometry(), rammer: rammerGeometry() }),
    [],
  );
  const mats = useMemo(
    () => ({
      legs: new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 0.95, flatShading: true }),
      tunic: new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.95, flatShading: true }),
      head: new THREE.MeshStandardMaterial({ color: "#c9956a", roughness: 0.9, flatShading: true }),
      hat: new THREE.MeshStandardMaterial({ color: "#c9a95a", roughness: 1, flatShading: true }),
      basket: new THREE.MeshStandardMaterial({ color: "#c9a35a", roughness: 0.95, flatShading: true }),
      wood: new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.9, flatShading: true }),
    }),
    [],
  );
  const robeColors = useMemo(() => ROBE_COLORS.map((c) => new THREE.Color(c)), []);
  const legsRef = useRef<THREE.InstancedMesh>(null);
  const tunicRef = useRef<THREE.InstancedMesh>(null);
  const headRef = useRef<THREE.InstancedMesh>(null);
  const hatRef = useRef<THREE.InstancedMesh>(null);
  const basketRef = useRef<THREE.InstancedMesh>(null);
  const rammerRef = useRef<THREE.InstancedMesh>(null);
  const colored = useRef(false);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useLayoutEffect(() => {
    const parts = [legsRef.current, tunicRef.current, headRef.current, hatRef.current, basketRef.current, rammerRef.current];
    if (parts.some((p) => !p)) return;
    const tunic = tunicRef.current!;
    for (let i = 0; i < count; i++) {
      const p = poses(i);
      const k = Math.max(0.0001, p.scale);
      q.setFromAxisAngle(up, p.yaw);
      v.set(p.x, p.y, p.z);
      s.set(k, k, k);
      m.compose(v, q, s);
      legsRef.current!.setMatrixAt(i, m);
      tunic.setMatrixAt(i, m);
      headRef.current!.setMatrixAt(i, m);
      hatRef.current!.setMatrixAt(i, m);
      if (p.basket) basketRef.current!.setMatrixAt(i, m);
      else {
        s.set(0.0001, 0.0001, 0.0001);
        v.set(0, -60, 0);
        m.compose(v, q, s);
        basketRef.current!.setMatrixAt(i, m);
      }
      if (p.rammer !== undefined) {
        // pilão à frente da figura (local +z), erguido por `lift`
        const lift = p.rammer;
        v.set(p.x + Math.sin(p.yaw) * 0.3 * k, p.y + 0.02 + 0.55 * lift * k, p.z + Math.cos(p.yaw) * 0.3 * k);
        s.set(k, k, k);
        m.compose(v, q, s);
        rammerRef.current!.setMatrixAt(i, m);
      } else {
        s.set(0.0001, 0.0001, 0.0001);
        v.set(0, -60, 0);
        m.compose(v, q, s);
        rammerRef.current!.setMatrixAt(i, m);
      }
      if (!colored.current) tunic.setColorAt(i, robeColors[p.robe % robeColors.length]);
    }
    if (!colored.current && tunic.instanceColor) {
      tunic.instanceColor.needsUpdate = true;
      colored.current = true;
    }
    for (const p of parts) p!.instanceMatrix.needsUpdate = true;
  }, [frame, count, poses]);

  return (
    <group>
      <instancedMesh ref={legsRef} args={[geos.legs, mats.legs, count]} castShadow />
      <instancedMesh ref={tunicRef} args={[geos.tunic, mats.tunic, count]} castShadow />
      <instancedMesh ref={headRef} args={[geos.head, mats.head, count]} />
      <instancedMesh ref={hatRef} args={[geos.hat, mats.hat, count]} castShadow />
      <instancedMesh ref={basketRef} args={[geos.basket, mats.basket, count]} castShadow />
      <instancedMesh ref={rammerRef} args={[geos.rammer, mats.wood, count]} castShadow />
    </group>
  );
};
