import { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { GATE_SIZE, crest } from "./wallConstants";
import { makeBrickTexture, makeEarthTexture, makeWallMaterial } from "./wallMaterials";

// Fortaleza de Shanhaiguan (cena 8): quadra murada no fim leste da muralha, com o portão-túnel no eixo norte–sul
// (fora = norte, dentro = sul), portas de madeira que se abrem com a trilha gate.open, torre do portão coberta no
// topo e um trecho baixo de muralha descendo para o mar (Laolongtou, esquemático). Lanternas acesas de noite.

const { x0, x1, z0, z1, height } = GATE_SIZE;
const W = x1 - x0; // 8
const D = z1 - z0; // 10
const T = 1.0; // espessura das muralhas da fortaleza
const ARCH_W = 2.2;
const ARCH_H = 3.4;
const BASE_Y = crest(40) - 0.2;

/** Parede com arco no centro (comprimento L, altura h), no plano XY, extrudada T em +Z. */
const archWall = (L: number, h: number) => {
  const shape = new THREE.Shape();
  shape.moveTo(-L / 2, 0);
  shape.lineTo(L / 2, 0);
  shape.lineTo(L / 2, h);
  shape.lineTo(-L / 2, h);
  shape.closePath();
  const hole = new THREE.Path();
  const r = ARCH_W / 2;
  hole.moveTo(-r, 0.02);
  hole.lineTo(-r, ARCH_H - r);
  hole.absarc(0, ARCH_H - r, r, Math.PI, 0, true);
  hole.lineTo(r, 0.02);
  hole.closePath();
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false });
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 0.8, uv.getY(i) / 0.8);
  g.computeVertexNormals();
  return g;
};

export const Gate: React.FC = () => {
  const frame = useCurrentFrame();
  const open = clamp(track("gate.open", frame, 0), 0, 1);
  const night = clamp(track("night.amount", frame, 1), 0, 1);

  const geos = useMemo(
    () => ({
      ns: archWall(W, height), // paredes norte/sul (com o arco do portão)
      ew: new THREE.BoxGeometry(T, height, D - 2 * T), // paredes leste/oeste (cheias)
      deck: new THREE.BoxGeometry(W - 2 * T + 0.2, 0.3, D - 2 * T + 0.2),
      merlon: (() => {
        const g = new THREE.BoxGeometry(0.6, 0.6, 0.3);
        g.translate(0, 0.3, 0);
        return g;
      })(),
      tower: new THREE.BoxGeometry(5.2, 1.8, 3.4),
      roof: (() => {
        const g = new THREE.ConeGeometry(1, 1, 4, 1);
        g.rotateY(Math.PI / 4);
        g.translate(0, 0.5, 0);
        return g;
      })(),
      window: new THREE.PlaneGeometry(0.5, 0.7),
      door: new THREE.BoxGeometry(ARCH_W / 2 + 0.1, ARCH_H - 0.15, 0.18),
      lantern: new THREE.SphereGeometry(0.14, 8, 6),
      stub: new THREE.BoxGeometry(12, 2.0, 1.8),
    }),
    [],
  );
  const mats = useMemo(
    () => ({
      wall: makeWallMaterial(makeBrickTexture(), makeEarthTexture()),
      deck: new THREE.MeshStandardMaterial({ color: "#7d7f7a", roughness: 0.95, flatShading: true }),
      tower: new THREE.MeshStandardMaterial({ color: "#a63c2e", roughness: 0.85, flatShading: true }),
      roof: new THREE.MeshStandardMaterial({ color: "#3f444c", roughness: 0.8, metalness: 0.05, flatShading: true }),
      wood: new THREE.MeshStandardMaterial({ color: "#5e3b22", roughness: 0.9, flatShading: true }),
      window: new THREE.MeshBasicMaterial({ color: "#ffb257" }),
      lantern: new THREE.MeshBasicMaterial({ color: "#ffd27a" }),
      iron: new THREE.MeshStandardMaterial({ color: "#2f3338", roughness: 0.5, metalness: 0.6 }),
    }),
    [],
  );
  const merlonSpots = useMemo(() => {
    const out: [number, number, number][] = [];
    const ex = W / 2 - T / 2, ez = D / 2 - T / 2;
    for (let k = -ex + 0.6; k <= ex - 0.6; k += 1.0) out.push([k, ez, 0], [k, -ez, 0]);
    for (let k = -ez + 0.6; k <= ez - 0.6; k += 1.0) out.push([ex, k, Math.PI / 2], [-ex, k, Math.PI / 2]);
    return out;
  }, []);
  const inst = useMemo(() => new THREE.InstancedMesh(geos.merlon, mats.wall, merlonSpots.length), [geos, mats, merlonSpots]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    merlonSpots.forEach(([x, z, rot], i) => {
      q.setFromAxisAngle(up, rot);
      m.compose(new THREE.Vector3(x, height, z), q, new THREE.Vector3(1, 1, 1));
      inst.setMatrixAt(i, m);
    });
    inst.instanceMatrix.needsUpdate = true;
  }, [inst, merlonSpots]);

  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const doorAngle = open * 1.95; // ~112°: as folhas ficam quase planas contra a face sul
  const glow = 0.25 + 0.75 * night;
  const stubY = crest(50) - 0.2 + 0.6;

  return (
    <group position={[cx, BASE_Y, cz]}>
      {/* muralhas da fortaleza: norte/sul com o arco do portão (as duas extrusões viradas para fora) */}
      <mesh geometry={geos.ns} material={mats.wall} position={[0, 0, D / 2 - T]} castShadow receiveShadow />
      <mesh geometry={geos.ns} material={mats.wall} position={[0, 0, -D / 2 + T]} rotation={[0, Math.PI, 0]} castShadow receiveShadow />
      <mesh geometry={geos.ew} material={mats.wall} position={[-W / 2 + T / 2, height / 2, 0]} castShadow receiveShadow />
      <mesh geometry={geos.ew} material={mats.wall} position={[W / 2 - T / 2, height / 2, 0]} castShadow receiveShadow />
      {/* piso superior (oco no meio: o túnel passa por baixo) */}
      <mesh geometry={geos.deck} material={mats.deck} position={[0, height + 0.15, -D / 4 - 0.1]} receiveShadow />
      <mesh geometry={geos.deck} material={mats.deck} position={[0, height + 0.15, D / 4 + 0.1]} receiveShadow />
      <primitive object={inst} castShadow />
      {/* torre do portão (pavimento coberto vermelho, telhado cinza) */}
      <group position={[0, height + 0.3, 0]}>
        <mesh geometry={geos.tower} material={mats.tower} position={[0, 0.9, 0]} castShadow />
        {[-1.6, 0, 1.6].map((x) => (
          <mesh key={x} geometry={geos.window} material={mats.window} position={[x, 0.95, 1.71]} />
        ))}
        <mesh geometry={geos.roof} material={mats.roof} position={[0, 1.8, 0]} scale={[6.4, 1.5, 4.6]} castShadow />
      </group>
      {/* lanternas junto ao portão (acesas de noite) */}
      {[-1.9, 1.9].map((x) => (
        <mesh key={x} geometry={geos.lantern} material={mats.lantern} position={[x, ARCH_H + 0.5, D / 2 + 0.1]} />
      ))}
      <pointLight color="#ffb866" intensity={6 * glow} distance={14} decay={2} position={[0, ARCH_H + 0.6, D / 2 + 1.2]} />
      {/* portas de madeira: dobradiças nas bordas do arco, abrem para fora (sul) */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * (ARCH_W / 2 + 0.05), 0, D / 2 + 0.02]}>
          <group rotation={[0, -side * doorAngle, 0]}>
            <mesh geometry={geos.door} material={mats.wood} position={[-side * (ARCH_W / 4 + 0.05), (ARCH_H - 0.15) / 2, 0]} castShadow />
            <mesh geometry={geos.door} material={mats.iron} position={[-side * (ARCH_W / 4 + 0.05), (ARCH_H - 0.15) / 2, 0]} scale={[1.02, 0.12, 1.1]} />
          </group>
        </group>
      ))}
      {/* trecho baixo descindo para o mar (leste) */}
      <mesh geometry={geos.stub} material={mats.wall} position={[W / 2 + 6, stubY - BASE_Y, 0]} rotation={[0, 0, -0.08]} castShadow receiveShadow />
    </group>
  );
};
