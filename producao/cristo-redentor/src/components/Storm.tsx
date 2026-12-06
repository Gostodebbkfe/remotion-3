import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../theme";
import { rand } from "../utils/animation";
import { HAND_X, HEAD_Y, SHOULDER_Y } from "./Statue";

// Tempestade de janeiro de 2014: nuvens de chuva em volta do topo do Corcovado, chuva inclinada e
// relâmpagos que descem do céu e acertam a cabeça / a mão direita da estátua. Tudo esquemático.

const STORM_CLOUDS = 16;
const stormSpec = Array.from({ length: STORM_CLOUDS }, (_, i) => ({
  deg: (i / STORM_CLOUDS) * 360 + rand(`st-deg-${i}`) * 18,
  radius: 3.6 + rand(`st-r-${i}`) * 4.2,
  height: 29.6 + rand(`st-h-${i}`) * 4.6,
  scale: 0.9 + rand(`st-s-${i}`) * 0.9,
}));

const RAIN = 420;
const rainPositions = (() => {
  const arr = new Float32Array(RAIN * 2 * 3);
  for (let i = 0; i < RAIN; i++) {
    const deg = rand(`rn-a-${i}`) * 360;
    const r = 1.2 + rand(`rn-r-${i}`) * 7.5;
    const a = (deg * Math.PI) / 180;
    const x = r * Math.sin(a);
    const z = r * Math.cos(a);
    const y = 21 + rand(`rn-y-${i}`) * 11;
    arr.set([x, y, z], i * 6);
    arr.set([x - 0.14, y - 0.75, z + 0.05], i * 6 + 3);
  }
  return arr;
})();
const rainGeometry = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
const rainMaterial = new THREE.LineBasicMaterial({ color: "#dbe9ff", transparent: true, opacity: 0.55 });
const cloudMaterial = new THREE.MeshStandardMaterial({ color: PALETTE.storm, flatShading: true, roughness: 1 });
const boltMaterial = new THREE.LineBasicMaterial({ color: PALETTE.bolt, transparent: true, opacity: 0 });

/** Curva do raio: do céu até o ponto de impacto, com ziguezague determinístico. */
const boltPoints = (end: THREE.Vector3, seed: string) => {
  const start = new THREE.Vector3(end.x + (rand(`${seed}-x`) - 0.5) * 4, 40, end.z + (rand(`${seed}-z`) - 0.5) * 4);
  const pts = [start];
  const N = 9;
  for (let i = 1; i < N; i++) {
    const t = i / N;
    pts.push(start.clone().lerp(end, t).add(new THREE.Vector3((rand(`${seed}-${i}x`) - 0.5) * 1.1, 0, (rand(`${seed}-${i}z`) - 0.5) * 1.1)));
  }
  pts.push(end);
  return pts;
};
const BOLTS = [
  boltPoints(new THREE.Vector3(0, HEAD_Y + 0.6, 0), "boltA"),
  boltPoints(new THREE.Vector3(HAND_X + 0.2, SHOULDER_Y - 1.2, 0), "boltB"),
];
const boltGeometries = BOLTS.map((pts) => new THREE.BufferGeometry().setFromPoints(pts));

/** Brilho do relâmpago: função pura do frame (sem estado). */
const flashAt = (frame: number) => Math.max(0, Math.sin(frame * 2.3)) * Math.max(0, Math.sin(frame * 0.9 + 1.2));

export const Storm: React.FC<{ amount: number; frame: number }> = ({ amount, frame }) => {
  const shift = ((frame * 0.35) % 1) * 2.2;
  const flash = flashAt(frame) * amount;
  useMemo(() => {
    boltMaterial.opacity = flash;
  }, [flash]);
  if (amount <= 0.002) return null;
  return (
    <group>
      {stormSpec.map((c, i) => {
        const a = ((c.deg + frame * 0.06 * (i % 2 ? 1 : -1)) * Math.PI) / 180;
        return (
          <mesh key={i} position={[c.radius * Math.sin(a), c.height, c.radius * Math.cos(a)]} scale={[1.5 * c.scale, 0.7 * c.scale, 1.3 * c.scale]} material={cloudMaterial}>
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
        );
      })}
      <lineSegments geometry={rainGeometry} material={rainMaterial} position={[0, -shift, 0]} visible={amount > 0.2} />
      {boltGeometries.map((g, i) => (
        <lineSegments key={i} geometry={g} material={boltMaterial} />
      ))}
    </group>
  );
};

export const StormLight: React.FC<{ amount: number; frame: number }> = ({ amount, frame }) => (
  <pointLight position={[0, HEAD_Y + 2, 1]} intensity={amount * flashAt(frame) * 220} color={PALETTE.bolt} distance={14} decay={2} />
);
