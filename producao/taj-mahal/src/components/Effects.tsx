import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE } from "../theme";
import { GROUND_Y, MINARETS, PLINTH, RIVER, TERRACE } from "./siteConstants";

// Efeitos pontuais dirigidos por trilhas (plano de cenas):
//  · flood.on    (cena 1) — a enchente do Yamuna sobe sobre o terraço até a base do pedestal e baixa de novo;
//  · dust.on     (cena 1) — nuvens de poeira na base do pedestal e dos minaretes durante o terremoto (a câmera treme em quake.on);
//  · soft.probe  (cena 3) — a pedra de prova: cai no terreno da obra, afunda no solo macio e abre uma onda circular no chão.

/** 0–1. */
const c01 = (v: number) => Math.min(1, Math.max(0, v));

export const Effects: React.FC = () => {
  const frame = useCurrentFrame();
  const flood = c01(track("flood.on", frame, 0));
  const dust = c01(track("dust.on", frame, 0));
  const probe = c01(track("soft.probe", frame, 0));

  const waterMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8f6a", ...MATTE }), []);
  const foamMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f2efe4", ...MATTE }), []);
  const dustMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d2c09a", ...MATTE, transparent: true, opacity: 0, depthWrite: false }), []);
  const stoneMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5e5a55", ...MATTE }), []);
  const ringMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a4328", ...MATTE, transparent: true, opacity: 0 }), []);

  // nuvens de poeira: ao redor do pedestal e dos quatro minaretes
  const puffs = useMemo(() => {
    const out: { p: [number, number, number]; s: number }[] = [];
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * Math.PI * 2 + 0.3;
      const r = PLINTH.half + 2 + (k % 3) * 2.5;
      out.push({ p: [Math.cos(a) * r, TERRACE.top + 1.5, PLINTH.z + Math.sin(a) * r], s: 0.8 + (k % 4) * 0.25 });
    }
    for (const [mx, mz] of MINARETS) out.push({ p: [mx, TERRACE.top + 1.5, mz], s: 1.3 });
    return out;
  }, []);

  // a enchente: a superfície sobe do leito do rio (0) até 3,5 m acima do terraço (o pedestal, com 7 m, fica com os pés na
  // água e o Taj por cima); manchas de espuma derivam sobre a água para ela não parecer um chão
  const floodTop = RIVER.y + (TERRACE.top + 3.5 - RIVER.y) * flood;
  const foam = useMemo(() => {
    const out: { p: [number, number, number]; s: [number, number]; yaw: number }[] = [];
    for (let k = 0; k < 40; k++) {
      const r = (n: number) => {
        const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
        return x - Math.floor(x);
      };
      const x = -185 + r(k) * 370;
      const z = -155 + ((r(k + 100) * 215 + frame * (0.25 + r(k + 50) * 0.3)) % 215);
      if (Math.abs(x) < PLINTH.half + 2 && Math.abs(z - PLINTH.z) < PLINTH.half + 2) continue; // não em cima do pedestal
      out.push({ p: [x, 0, z], s: [2 + r(k + 7) * 5, 0.5 + r(k + 9) * 1.2], yaw: r(k + 11) * 3 });
    }
    return out;
  }, [frame]);

  // a pedra de prova: cai (0 → 0,3), assenta no chão e afunda (0,45 → 1); a onda circular abre enquanto afunda
  const fall = c01(probe / 0.3);
  const sink = c01((probe - 0.45) / 0.55);
  const stoneY = GROUND_Y + 1.0 + 4 * (1 - fall) * (1 - fall) - 1.9 * sink;
  dustMat.opacity = 0.7 * 4 * dust * (1 - dust); // sino: entra e sai
  ringMat.opacity = probe > 0.4 ? 0.85 : 0;

  return (
    <group>
      {flood > 0.002 ? (
        <group>
          <mesh position={[0, floodTop - 3, -45]} material={waterMat}>
            <boxGeometry args={[380, 6, 230]} />
          </mesh>
          {foam.map((f, i) => (
            <mesh key={i} position={[f.p[0], floodTop + 0.05, f.p[2]]} rotation={[0, f.yaw, 0]} scale={[f.s[0], 1, f.s[1]]} material={foamMat}>
              <boxGeometry args={[1, 0.1, 1]} />
            </mesh>
          ))}
        </group>
      ) : null}
      {dust > 0.002
        ? puffs.map((p, i) => (
            <mesh key={i} position={[p.p[0], p.p[1] + 0.6, p.p[2]]} scale={[p.s * (0.5 + dust * 1.8), p.s * (0.3 + dust * 0.7), p.s * (0.5 + dust * 1.8)]} material={dustMat}>
              <sphereGeometry args={[2.4, 8, 6]} />
            </mesh>
          ))
        : null}
      {probe > 0.002 ? (
        <group>
          <mesh position={[0, stoneY, -60]} rotation={[0.12 * sink, 0.3, 0.08 * sink]} material={stoneMat} castShadow>
            <boxGeometry args={[2.6, 2.2, 2.4]} />
          </mesh>
          {/* a onda: dois anéis de solo empurrado, escuros sobre a terra clara */}
          {[0, 1].map((j) => {
            const sk = Math.max(0, sink - j * 0.3) / (1 - j * 0.3);
            return (
              <mesh key={j} position={[0, GROUND_Y + 0.05 + j * 0.01, -60]} rotation={[-Math.PI / 2, 0, 0]} material={ringMat}>
                <torusGeometry args={[1.0 + 6.5 * sk, 0.16 + 0.22 * (1 - sk), 6, 44]} />
              </mesh>
            );
          })}
        </group>
      ) : null}
    </group>
  );
};
