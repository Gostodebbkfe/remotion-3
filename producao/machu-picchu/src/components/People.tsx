// Machu Picchu — figuras: trabalhadores incas (ponchos) durante a obra (people.build),
// saída da cidade (people.leave) e visitantes de hoje (people.today) na praça.
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE } from "../theme";
import { Instanced, type Instance } from "./Instanced";

const rand = (k: string) => {
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

const PONCHOS = ["#8f3b2c", "#a3562b", "#7a4a22", "#5d3a2a", "#96492f"];
const SHIRTS = ["#d84343", "#3f7df6", "#e8b23a", "#37a862", "#8a4fb8", "#e07a2f"];

export const People: React.FC = () => {
  const frame = useCurrentFrame();
  const build = track("people.build", frame, 0);
  const leave = track("people.leave", frame, 0);
  const today = track("people.today", frame, 0);

  const spots = useMemo(() => {
    const out: Array<{ x: number; z: number; yaw: number }> = [];
    for (let i = 0; i < 40; i++) {
      const zone = i % 3;
      const x = zone === 0 ? -80 + rand(`x${i}`) * 160 : zone === 1 ? 40 + rand(`x${i}`) * 70 : -60 + rand(`x${i}`) * 40;
      const z = zone === 0 ? -100 + rand(`z${i}`) * 160 : zone === 1 ? -40 + rand(`z${i}`) * 90 : 80 + rand(`z${i}`) * 120;
      out.push({ x, z, yaw: rand(`y${i}`) * Math.PI * 2 });
    }
    return out;
  }, []);

  const nWorkers = Math.round(build * 34);
  const bodies: Instance[] = [];
  const heads: Instance[] = [];
  for (let i = 0; i < nWorkers; i++) {
    const s = spots[i];
    const dx = leave * 60 * (s.x > 0 ? 1 : -1);
    const dz = leave * 140;
    const sc = 1 - leave * 0.6;
    if (sc <= 0.05) continue;
    bodies.push({ p: [s.x + dx, 0.95 * sc, s.z + dz], r: [0, s.yaw, 0], s: [0.85 * sc, 1.7 * sc, 0.6 * sc], c: PONCHOS[i % PONCHOS.length] });
    heads.push({ p: [s.x + dx, 1.95 * sc, s.z + dz], s: 0.5 * sc, c: "#8a6248" });
  }
  const nToday = Math.round(today * 22);
  for (let i = 0; i < nToday; i++) {
    const x = -14 + rand(`t${i}`) * 28;
    const z = -80 + rand(`u${i}`) * 110;
    bodies.push({ p: [x, 0.95, z], r: [0, rand(`v${i}`) * 6.28, 0], s: [0.8, 1.7, 0.55], c: SHIRTS[i % SHIRTS.length] });
    heads.push({ p: [x, 1.95, z], s: 0.48, c: "#c99b76" });
  }
  if (!bodies.length) return null;
  return (
    <group>
      <Instanced items={bodies} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} shadow />
      <Instanced items={heads} geometry={new THREE.SphereGeometry(1, 6, 6)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} />
    </group>
  );
};
