// Machu Picchu — figuras ARTICULADAS: trabalhadores incas (ponchos) com ciclo de caminhada,
// carregadores com bloco às costas, canteiro martelando; visitantes de hoje caminham/fotografam.
// Trilhas: people.build (obra), people.leave (êxodo), people.today (visitantes).
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenesB";
import { MATTE } from "../theme";

const rand = (k: string) => {
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

const PONCHOS = ["#8f3b2c", "#a3562b", "#7a4a22", "#5d3a2a", "#96492f"];
const SHIRTS = ["#d84343", "#3f7df6", "#e8b23a", "#37a862", "#8a4fb8", "#e07a2f"];

// geometrias/materiais compartilhados (um draw setup, muitos meshes)
// v5: maquete com gente LEGÍVEL — figuras 1,85x a escala real (personagens de maquete, não pontos)
const FIGS = 1.85;
const G = {
  torso: new THREE.BoxGeometry(0.5, 0.62, 0.3),
  head: new THREE.SphereGeometry(0.21, 8, 6),
  limb: new THREE.BoxGeometry(0.15, 0.8, 0.17),
  arm: new THREE.BoxGeometry(0.12, 0.66, 0.14),
  load: new THREE.BoxGeometry(0.52, 0.44, 0.4),
  hat: new THREE.ConeGeometry(0.26, 0.3, 8),
  strap: new THREE.BoxGeometry(0.42, 0.09, 0.34),
};
const matCache = new Map<string, THREE.MeshStandardMaterial>();
const mat = (c: string) => {
  let m = matCache.get(c);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ ...MATTE, color: c });
    matCache.set(c, m);
  }
  return m;
};

export type FigureMode = "walk" | "carry" | "hammer" | "photo" | "stand";

/** Figura low-poly articulada (~1,8 m): pernas/braços pivotam, tronco inclina, corpo sobe-desce. */
export const Figure: React.FC<{
  p: [number, number, number];
  yaw: number;
  color: string;
  skin: string;
  mode: FigureMode;
  ph: number;
  frame: number;
  sc?: number;
  moving?: number;
  hat?: string;
  rate?: number;
}> = ({ p, yaw, color, skin, mode, ph, frame, sc = 1, moving = 1, hat = "#4a2f1f", rate = 1 }) => {
  // cadência REAL de passo (~2 passos/s em 30 fps): 0.32*rate estrobava a 8 Hz e fazia
  // a figura e a sombra dela "piscarem" no chão (ajuste do usuário v6.9)
  const step = frame * 0.085 * rate + ph * 6.28;
  const swing = Math.sin(step) * 0.55 * moving;
  const bob = Math.abs(Math.sin(step)) * 0.05 * moving;
  const lean = mode === "carry" ? 0.42 : 0;
  const armL = mode === "carry" ? -1.15 : mode === "hammer" ? -0.5 : mode === "photo" ? -0.2 : -swing * 0.75;
  const armR = mode === "carry" ? -1.15 : mode === "hammer" ? -1.7 + Math.sin(frame * 0.28 + ph * 6) * 0.75 : mode === "photo" ? -2.5 : swing * 0.75;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, yaw, 0]} scale={sc * FIGS}>
      {/* pernas (pivô no quadril) */}
      <group position={[-0.13, 0.92, 0]} rotation={[swing, 0, 0]}>
        <mesh geometry={G.limb} material={mat("#4a3527")} position={[0, -0.4, 0]} castShadow />
      </group>
      <group position={[0.13, 0.92, 0]} rotation={[-swing, 0, 0]}>
        <mesh geometry={G.limb} material={mat("#4a3527")} position={[0, -0.4, 0]} castShadow />
      </group>
      {/* tronco + cabeça */}
      <group rotation={[lean, 0, 0]}>
        <mesh geometry={G.torso} material={mat(color)} position={[0, 1.24, 0]} castShadow />
        <mesh geometry={G.head} material={mat(skin)} position={[0, 1.72, 0]} />
        <mesh geometry={G.hat} material={mat(hat)} position={[0, 1.93, 0]} castShadow />
        {/* braços (pivô no ombro) */}
        <group position={[-0.32, 1.5, 0]} rotation={[armL, 0, 0.12]}>
          <mesh geometry={G.arm} material={mat(color)} position={[0, -0.33, 0]} />
        </group>
        <group position={[0.32, 1.5, 0]} rotation={[armR, 0, -0.12]}>
          <mesh geometry={G.arm} material={mat(color)} position={[0, -0.33, 0]} />
        </group>
        {mode === "carry" ? (
          <>
            <mesh geometry={G.load} material={mat("#9aa0a6")} position={[0, 1.42, -0.42]} rotation={[0.42, 0, 0]} castShadow />
            <mesh geometry={G.strap} material={mat("#5a4632")} position={[0, 1.52, 0.14]} rotation={[0.35, 0, 0]} />
          </>
        ) : null}
      </group>
    </group>
  );
};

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
      const z = zone === 0 ? -100 + rand(`z${i}`) * 160 : zone === 1 ? -40 + rand(`z${i}`) * 90 : 40 + rand(`z${i}`) * 28;
      out.push({ x, z, yaw: rand(`y${i}`) * Math.PI * 2 });
    }
    return out;
  }, []);

  const figs: React.ReactNode[] = [];
  const nWorkers = Math.round(build * 26);
  for (let i = 0; i < nWorkers; i++) {
    const s = spots[i];
    const ph = rand(`p${i}`);
    // deambula num vai-e-vem de 22 m (ping-pong: SEM teleport de wrap do modulo)
    const cyc = (frame * 0.04 + ph * 44) % 44;
    const off = cyc < 22 ? cyc - 11 : 33 - cyc;
    const dx = leave * 30 * (s.x > 0 ? 1 : -1) + Math.sin(s.yaw) * off;
    const dz = leave * 70 + Math.cos(s.yaw) * off;
    const sc = 1 - leave * 0.6;
    if (sc <= 0.05) continue;
    const mode: FigureMode = leave > 0.05 ? "walk" : i % 4 === 0 ? "carry" : i % 4 === 1 ? "hammer" : "walk";
    figs.push(
      <Figure key={`w${i}`} p={[s.x + dx, 0, s.z + dz]} yaw={s.yaw + (mode === "hammer" ? 1.2 : 0)} color={PONCHOS[i % PONCHOS.length]} skin="#8a6248" mode={mode} ph={ph} frame={frame} sc={sc} moving={mode === "hammer" ? 0.25 : 1} hat="#3d2a1c" />,
    );
  }
  const nToday = Math.round(today * 16);
  for (let i = 0; i < nToday; i++) {
    const ph = rand(`q${i}`);
    const base: [number, number] = [-14 + rand(`t${i}`) * 28, -80 + rand(`u${i}`) * 110];
    const yaw = rand(`v${i}`) * 6.28;
    const mode: FigureMode = i % 3 === 0 ? "photo" : "walk";
    const cycT = (frame * 0.035 + ph * 32) % 32;
    const off = mode === "walk" ? (cycT < 16 ? cycT - 8 : 24 - cycT) : 0;
    figs.push(
      <Figure key={`t${i}`} p={[base[0] + Math.sin(yaw) * off, 0, base[1] + Math.cos(yaw) * off]} yaw={yaw} color={SHIRTS[i % SHIRTS.length]} skin="#c99b76" mode={mode} ph={ph} frame={frame} moving={mode === "walk" ? 1 : 0} hat="#e6d7b2" />,
    );
  }
  // lavradores nos terraços-plataforma (sobem junto com terraces.on): a etapa 4 tem gente dentro
  const terrOn = track("terraces.on", frame, 1);
  if (terrOn > 0.5) {
    for (let i = 0; i < 6; i++) {
      const step = 1 + (i % 5);
      const z = 70 + (step + 0.5) * ((230 - 70) / 7);
      const x = -14 + (i % 3) * 14;
      const y = -step * 2.6;
      const ph = rand(`f${i}`);
      figs.push(
        <Figure key={`f${i}`} p={[x, y, z]} yaw={i % 2 ? 1.9 : -1.2} color={PONCHOS[(i + 2) % PONCHOS.length]} skin="#8a6248" mode={i % 3 === 2 ? "stand" : "hammer"} ph={ph} frame={frame} moving={i % 3 === 2 ? 0 : 0.25} />,
      );
    }
  }
  if (!figs.length) return null;
  return <group>{figs}</group>;
};
