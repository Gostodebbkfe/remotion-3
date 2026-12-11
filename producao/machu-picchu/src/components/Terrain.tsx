// Machu Picchu — terreno: crista entre os dois picos, cânion do Urubamba, terraços agrícolas
// (sul/norte) com muros de contenção, plantio, pedreira na encosta leste, selva de nuvem e os
// overlays 3D de falhas/rota. Tudo lê trilhas globais (track).
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { CITY, HUAYNA, MACHU_MTN, QUARRY, QUARRY_R, RIVER_Y, TERRACES_N, TERRACES_S } from "./siteConstants";
import { Instanced, type Instance } from "./Instanced";
import { modTex } from "./textures";

const rand = (k: string) => {
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

const Ridge: React.FC = () => (
  // v5: texturas procedurais (modTex) tiram o aspecto de plástico liso
  <group>
    {/* tampa do platô só onde há cidade (z -110..70): fora dela, os terraços em degraus ficam visíveis */}
    <mesh position={[0, -14, -20]} receiveShadow>
      <boxGeometry args={[300, 28, 180]} />
      <meshStandardMaterial color={PALETTE.terraceGreen} {...MATTE} map={modTex(3, 10) ?? undefined} />
    </mesh>
    {/* ombros da crista (leste/oeste) caindo no cânion */}
    <mesh position={[190, -60, 0]} rotation={[0, 0, -0.5]}>
      <boxGeometry args={[220, 26, 400]} />
      <meshStandardMaterial color={PALETTE.jungle} {...MATTE} map={modTex(7, 12) ?? undefined} />
    </mesh>
    <mesh position={[-190, -60, 0]} rotation={[0, 0, 0.5]}>
      <boxGeometry args={[220, 26, 400]} />
      <meshStandardMaterial color={PALETTE.jungle} {...MATTE} map={modTex(7, 12) ?? undefined} />
    </mesh>
    <mesh position={[HUAYNA.x, HUAYNA.y / 2 - 20, HUAYNA.z]} castShadow>
      <coneGeometry args={[HUAYNA.r, HUAYNA.y + 20, 7]} />
      <meshStandardMaterial color={PALETTE.jungle} {...MATTE} />
    </mesh>
    <mesh position={[MACHU_MTN.x, MACHU_MTN.y / 2 - 20, MACHU_MTN.z]} castShadow>
      <coneGeometry args={[MACHU_MTN.r, MACHU_MTN.y + 20, 7]} />
      <meshStandardMaterial color={PALETTE.jungleDark} {...MATTE} />
    </mesh>
    {/* paredes do cânion + o Urubamba 450 m abaixo; topo a -140 para NÃO enterrar a saia leste */}
    <mesh position={[0, -370, 0]}>
      <boxGeometry args={[760, 460, 820]} />
      <meshStandardMaterial color={PALETTE.jungleDark} {...MATTE} map={modTex(9, 16) ?? undefined} />
    </mesh>
    <mesh position={[0, RIVER_Y + 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[1400, 1400]} />
      <meshStandardMaterial color={PALETTE.water} roughness={0.35} />
    </mesh>
  </group>
);

const Terraces: React.FC = () => {
  const frame = useCurrentFrame();
  const on = track("terraces.on", frame, 1);
  const crops = track("crops.on", frame, 0);
  const rows: Instance[] = [];
  const cropsRows: Instance[] = [];
  const build = (z0: number, z1: number, n: number, dir: number, riser: 1 | -1 = -1) => {
    const dz = (z1 - z0) / n;
    for (let i = 0; i < n; i++) {
      const p = Math.min(1, Math.max(0, on * (n + 2) - i * dir));
      if (p <= 0.02) continue;
      const z = z0 + (i + 0.5) * dz;
      const y = -i * 2.6;
      const w = 250 - i * 14;
      rows.push({ p: [0, y - 1.3, z], s: [w, 2.6 * p, dz * 0.94], c: i % 2 ? PALETTE.terraceGreen : PALETTE.terraceGreen2 });
      rows.push({ p: [0, y - 1.3, z + riser * dz * 0.49], s: [w, 2.6 * p, 1.4], c: PALETTE.stoneShade });
      if (crops > 0.02 && p > 0.9) {
        for (let c = 0; c < 3; c++)
          cropsRows.push({ p: [-w / 2 + 30 + c * (w - 60) / 2, y + 0.12, z], s: [(w - 80) / 3, 0.24 * crops, dz * 0.5], c: PALETTE.crop });
      }
    }
  };
  build(TERRACES_S.z0, TERRACES_S.z1, TERRACES_S.n, 1, 1); // degraus de pedra virados p/ o sul (câmera dos terraços)
  build(TERRACES_N.z1, TERRACES_N.z0, TERRACES_N.n, 1);
  return (
    <group>
      <Instanced items={rows} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE, map: modTex(5, 6) ?? undefined })} color={null} shadow />
      {cropsRows.length ? (
        <Instanced items={cropsRows} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} />
      ) : null}
    </group>
  );
};

const Quarry: React.FC = () => {
  const frame = useCurrentFrame();
  const on = track("quarry.on", frame, 0);
  const items = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 14; i++) {
      const a = rand(`q${i}`) * Math.PI * 2;
      const r = 6 + rand(`r${i}`) * (QUARRY_R - 8);
      out.push({
        p: [QUARRY[0] + Math.cos(a) * r, 0.6 + rand(`y${i}`) * 1.2, QUARRY[1] + Math.sin(a) * r * 0.7],
        r: [0, rand(`w${i}`) * 3, rand(`t${i}`) * 0.4],
        s: [2 + rand(`s${i}`) * 3, 1.4 + rand(`h${i}`) * 1.6, 2 + rand(`d${i}`) * 2.4],
        c: i % 3 ? PALETTE.granite : PALETTE.graniteDark,
      });
    }
    return out;
  }, []);
  if (on <= 0.02) return null;
  return (
    <group>
      {/* depressão da pedreira + blocos semi-lavrados */}
      <mesh position={[QUARRY[0], -0.6, QUARRY[1]]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[QUARRY_R, 12]} />
        <meshStandardMaterial color={PALETTE.graniteDark} {...MATTE} />
      </mesh>
      <group scale={[1, Math.max(0.01, on), 1]}>
        <Instanced items={items} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} shadow />
      </group>
    </group>
  );
};

const Forest: React.FC = () => {
  const frame = useCurrentFrame();
  const on = track("forest.on", frame, 1);
  const { crowns, trunks } = useMemo(() => {
    const crowns: Instance[] = [];
    const trunks: Instance[] = [];
    for (let i = 0; i < 90; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * (120 + rand(`x${i}`) * 130);
      const z = -300 + rand(`z${i}`) * 640;
      if (Math.abs(x) < CITY.x1 + 20 && z > CITY.z0 - 20 && z < CITY.z1 + 20) continue;
      const h = 7 + rand(`h${i}`) * 7;
      const st = 0.5 + rand(`g${i}`) * 0.5;
      crowns.push({ p: [x, h * 0.62, z], s: [3.4 * st, h * st, 3.4 * st], c: i % 3 ? PALETTE.jungle : PALETTE.jungleDark, r: [0, rand(`r${i}`) * 3, 0] });
      trunks.push({ p: [x, 1.4, z], s: [0.5, 2.8, 0.5], c: PALETTE.trunk });
    }
    return { crowns, trunks };
  }, []);
  const s = Math.max(0.001, on);
  return (
    <group scale={[1, s, 1]}>
      <Instanced items={crowns} geometry={new THREE.ConeGeometry(1, 1, 6)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} shadow />
      <Instanced items={trunks} geometry={new THREE.CylinderGeometry(1, 1, 1, 5)} material={new THREE.MeshStandardMaterial({ ...MATTE })} color={null} />
    </group>
  );
};

/** Linhas das duas falhas geológicas (s1) e a rota Cusco–selva (s2), desenhadas sobre a crista. */
const Overlays3D: React.FC = () => {
  const frame = useCurrentFrame();
  const faults = track("faults", frame, 0);
  const route = track("route", frame, 0);
  const dashes = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 16; i++) out.push({ p: [-340 + i * 45, 6, -180 + i * 24], s: [26, 0.6, 3.4], c: PALETTE.warning });
    return out;
  }, []);
  return (
    <group>
      {faults > 0.02 ? (
        <group>
          <mesh position={[-40, 3, -30]} rotation={[0, 0.5, 0]}>
            <boxGeometry args={[260, 0.8, 2.6]} />
            <meshStandardMaterial color={PALETTE.negative} transparent opacity={0.5 * faults} {...MATTE} />
          </mesh>
          <mesh position={[35, 3, 45]} rotation={[0, -0.4, 0]}>
            <boxGeometry args={[260, 0.8, 2.6]} />
            <meshStandardMaterial color={PALETTE.negative} transparent opacity={0.5 * faults} {...MATTE} />
          </mesh>
        </group>
      ) : null}
      {route > 0.02 ? (
        <Instanced items={dashes.slice(0, Math.max(1, Math.round(route * dashes.length)))} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9 })} color={null} />
      ) : null}
    </group>
  );
};

export const Terrain: React.FC = () => (
  <group>
    <Ridge />
    <Terraces />
    <Quarry />
    <Forest />
    <Overlays3D />
  </group>
);
