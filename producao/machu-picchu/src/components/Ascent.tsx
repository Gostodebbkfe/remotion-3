// Machu Picchu — A SUBIDA (cena 2): trilha de obra em ziguezague na face leste, revelada pela
// trilha climb.draw (segmentos sequenciais), e a fila de carregadores subindo com blocos de
// granito às costas, movida pela trilha climb.walk. Mostra (não explica) cada etapa da subida.
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE } from "../theme";
import { Figure } from "./People";
import { pathTex } from "./textures";
import { yawTilt } from "./Instanced";

// pontos 3D da trilha: vale (rio) -> encosta leste -> pedreira -> borda do platô
// Rota SOBRE o chão visível: saia do rebordo leste (topo y = 4.1 - 0.5456*(x-99.6)),
// ziguezagueie na encosta e entre no platô pelo pátio de obra até a pedreira.
export const TRILHA3D: [number, number, number][] = [
  [285, -96, 70],
  [245, -74.5, -30],
  [205, -52.5, 60],
  [170, -33.5, -25],
  [150, -22, 35],
  [125, 0.8, 5],
  [95, -0.2, -25],
];

const sample = (t: number): { p: [number, number, number]; yaw: number } => {
  const n = TRILHA3D.length - 1;
  const x = Math.min(0.9999, Math.max(0, t)) * n;
  const i = Math.floor(x);
  const f = x - i;
  const a = TRILHA3D[i];
  const b = TRILHA3D[i + 1];
  const p: [number, number, number] = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  return { p, yaw: Math.atan2(b[0] - a[0], b[2] - a[2]) };
};

const RIBBON = new THREE.BoxGeometry(1, 0.5, 1);

export const Ascent: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = track("climb.draw", frame, 0);
  const walk = track("climb.walk", frame, 0);

  const segs = useMemo(() => {
    const out: Array<{ p: [number, number, number]; yaw: number; pitch: number; len: number; at: number }> = [];
    let acc = 0;
    let total = 0;
    const lens: number[] = [];
    for (let i = 1; i < TRILHA3D.length; i++) {
      const a = TRILHA3D[i - 1];
      const b = TRILHA3D[i];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      lens.push(L);
      total += L;
    }
    for (let i = 1; i < TRILHA3D.length; i++) {
      const a = TRILHA3D[i - 1];
      const b = TRILHA3D[i];
      const L = lens[i - 1];
      out.push({
        p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.2, (a[2] + b[2]) / 2],
        yaw: Math.atan2(b[0] - a[0], b[2] - a[2]),
        pitch: -Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2])),
        len: L,
        at: acc / total,
      });
      acc += L;
    }
    return out;
  }, []);

  if (draw <= 0.002 && walk <= 0.002) return null;

  const haulers: React.ReactNode[] = [];
  if (walk > 0.002) {
    for (let i = 0; i < 14; i++) {
      const t = 0.06 + walk - i * 0.011;
      if (t <= 0.001 || t >= 0.999) continue;
      const s = sample(t);
      haulers.push(<Figure key={i} p={s.p} yaw={s.yaw} color={"#8f3b2c"} skin="#8a6248" mode="carry" ph={i * 0.37} frame={frame} moving={1} rate={2.6} />);
    }
  }

  return (
    <group>
      {segs.map((s, i) => {
        const k = Math.min(1, Math.max(0, (draw - s.at) * 6));
        if (k <= 0.01) return null;
        return (
          <mesh
            key={i}
            geometry={RIBBON}
            material={new THREE.MeshStandardMaterial({ ...MATTE, color: "#ffffff", map: pathTex() ?? undefined })}
            position={s.p}
            quaternion={yawTilt(s.yaw, s.pitch)}
            scale={[5.5, 1, s.len * k]}
            receiveShadow
          />
        );
      })}
      {DRESS.map((d, i) => (
        <mesh key={`r${i}`} geometry={ROCK} material={d.bush ? BUSHMAT : ROCKMAT} position={d.p} rotation={[0, d.yaw, 0]} scale={d.s} castShadow />
      ))}
      {haulers}
    </group>
  );
};

const ROCK = new THREE.BoxGeometry(1, 1, 1);
const ROCKMAT = new THREE.MeshStandardMaterial({ ...MATTE, color: "#8d8577" });
const BUSHMAT = new THREE.MeshStandardMaterial({ ...MATTE, color: "#4f6b3a" });
const DRESS: { p: [number, number, number]; yaw: number; s: [number, number, number]; bush?: boolean }[] = (() => {
  const out: { p: [number, number, number]; yaw: number; s: [number, number, number]; bush?: boolean }[] = [];
  const rnd = (k: string) => {
    let h = 2166136261;
    for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
    return ((h >>> 0) % 1000) / 1000;
  };
  for (let i = 0; i < 26; i++) {
    const t = (i + 0.5) / 26;
    const n = Math.floor(t * 6);
    const f = t * 6 - n;
    const a = TRILHA3D[n];
    const b = TRILHA3D[n + 1];
    const x = a[0] + (b[0] - a[0]) * f;
    const y = a[1] + (b[1] - a[1]) * f;
    const z = a[2] + (b[2] - a[2]) * f;
    const side = i % 2 ? 1 : -1;
    const off = 7 + rnd(`o${i}`) * 9;
    const bush = rnd(`b${i}`) > 0.45;
    out.push({
      p: [x + side * off * 0.35, y + (bush ? 0.7 : 0.4), z + side * off],
      yaw: rnd(`y${i}`) * 3,
      s: bush ? [1.6 + rnd(`s${i}`) * 1.4, 1.4 + rnd(`t${i}`) * 1.2, 1.6 + rnd(`u${i}`) * 1.4] : [1 + rnd(`s${i}`) * 2.2, 0.8 + rnd(`t${i}`) * 1.4, 1 + rnd(`u${i}`) * 2.2],
      bush,
    });
  }
  return out;
})();
