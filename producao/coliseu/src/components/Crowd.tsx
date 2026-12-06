// Gente avulsa: marinheiros da frota de Miseno puxando as cordas do velário (cena 5), a multidão entrando pelos arcos
// numerados (cena 4) e, no fecho, os turistas de hoje (cena 8 e gancho). Tudo some quando a trilha correspondente zera.
import { useMemo } from "react";
import type { FigurePose } from "./Figure";
import { FigureSet } from "./Figure";
import { rand } from "../utils/animation";
import { COLOSSEUM_A, COLOSSEUM_B, ell, ellNormal } from "./siteConstants";

export type CrowdProps = { sailors: number; walkers: number; today: number; frame: number };

/** Posição no chão fora da fachada (r = A + d), com yaw voltado para o prédio. */
const outside = (t: number, d: number) => {
  const p = ell(COLOSSEUM_A + d, COLOSSEUM_B + d, t);
  const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
  return { x: p[0], z: p[2], yaw: Math.atan2(-n[0], -n[2]) };
};

export const Crowd: React.FC<CrowdProps> = ({ sailors, walkers, today, frame }) => {
  /** Marinheiros: 16 nas cordas do lado noroeste/norte, braços para cima, puxando em ciclos. */
  const sailorPoses: FigurePose[] = useMemo(() => {
    if (sailors <= 0.02) return [];
    const out: FigurePose[] = [];
    for (let k = 0; k < 16; k++) {
      const t = ((300 + (k / 16) * 50) * Math.PI) / 180;
      const o = outside(t, 13.5);
      const pull = 0.5 + 0.5 * Math.sin(frame * 0.16 + k * 0.8);
      out.push({ x: o.x, y: 0.05, z: o.z, yaw: o.yaw, scale: 2.5, robe: 9, accent: 1, hat: 1, bend: -0.1 + 0.25 * pull, rArm: 1.6, lArm: 1.6, rTool: 3 });
    }
    return out;
  }, [sailors, frame]);

  /** Multidão entrando: 24 pessoas em 6 raios (arcos do lado norte), do lado de fora até dentro do arco. */
  const walkerPoses: FigurePose[] = useMemo(() => {
    if (walkers <= 0.02) return [];
    const out: FigurePose[] = [];
    const bays = [196, 224, 252, 280, 308, 336];
    bays.forEach((deg, b) => {
      const t = ((deg + 2.25) * Math.PI) / 180;
      const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
      const tg = [-n[2], 0, n[0]] as const;
      for (let k = 0; k < 4; k++) {
        const u = (walkers * 1.15 + rand(`wk-${b}-${k}`)) % 1; // 0 = longe (r+16), 1 = dentro do arco (r−6)
        const d = 16 - 22 * u;
        const side = (k - 1.5) * 1.1;
        const p = ell(COLOSSEUM_A + d, COLOSSEUM_B + d, t);
        out.push({
          x: p[0] + tg[0] * side, y: 0.05, z: p[2] + tg[2] * side, yaw: Math.atan2(-n[0], -n[2]), scale: 2.5,
          robe: (b + k) % 8, accent: k % 3, hat: k % 4 === 0 ? 1 : 0, bend: 0.08, stride: 0.5, walk: frame * 0.2 + k,
        });
      }
    });
    return out;
  }, [walkers, frame]);

  /** Turistas de hoje: no piso térreo do anel norte, na praça do lado sul (junto à cerca), circulando pela praça e na plataforma moderna. */
  const touristPoses: FigurePose[] = useMemo(() => {
    if (today <= 0.02) return [];
    const out: FigurePose[] = [];
    const n1 = Math.floor(today * 26);
    for (let k = 0; k < n1; k++) {
      const t = Math.PI + 0.25 + ((k + 0.5) / 26) * (Math.PI - 0.5);
      const p = ell(COLOSSEUM_A - 4.5, COLOSSEUM_B - 4.5, t);
      out.push({ x: p[0] + Math.sin(frame * 0.05 + k) * 0.6, y: 0.05, z: p[2], yaw: t + Math.PI / 2 + rand(`tw-${k}`) * 0.8, scale: 2.5, robe: 10 + (k % 10), hat: k % 3 === 0 ? 2 : 0, bend: 0.04, stride: 0.3, walk: frame * 0.1 + k });
    }
    const n2 = Math.floor(today * 14);
    for (let k = 0; k < n2; k++) {
      // grupos parados na praça, do lado sul (olhando a ruína), entre a cerca e o meio-fio
      const t = 0.35 + ((k + 0.5) / 14) * (Math.PI - 0.7) + 0.08 * Math.sin(frame * 0.03 + k);
      const r = 34 + 4 * rand(`th-${k}`);
      const p = ell(COLOSSEUM_A + r, COLOSSEUM_B + r, t);
      out.push({ x: p[0], y: 0.05, z: p[2], yaw: Math.atan2(-p[0], -p[2]) + (rand(`thy-${k}`) - 0.5) * 1.2, scale: 2.5, robe: 10 + (k % 8), hat: (k % 3 === 0 ? 2 : 0) as 0 | 2, bend: 0.03, rArm: k % 5 === 0 ? 1.5 : 0.1, walk: frame * 0.05 + k });
    }
    const n4 = Math.floor(today * 22);
    for (let k = 0; k < n4; k++) {
      // circulando pela praça em ambos os sentidos, entre a cerca (30 m) e o meio-fio (36 m)
      const dir = k % 2 ? 1 : -1;
      const t = ((k + 0.5) / 22) * Math.PI * 2 + dir * frame * 0.0011;
      const r = 32.5 + 1.5 * rand(`tw-${k}`);
      const p = ell(COLOSSEUM_A + r, COLOSSEUM_B + r, t);
      const n = ellNormal(COLOSSEUM_A, COLOSSEUM_B, t);
      const tg: [number, number, number] = [-n[2], 0, n[0]];
      out.push({ x: p[0], y: 0.05, z: p[2], yaw: Math.atan2(tg[0] * dir, tg[2] * dir), scale: 2.5, robe: 10 + (k % 10), hat: (k % 4 === 0 ? 1 : 0) as 0 | 1, bend: 0.05, stride: 0.4, walk: frame * 0.2 + k });
    }
    const n3 = Math.floor(today * 6);
    for (let k = 0; k < n3; k++) {
      out.push({ x: 30 - k * 3.2, y: 0.55, z: (k % 2 ? 1.2 : -1.2), yaw: 2.4 + rand(`tp-${k}`), scale: 2.5, robe: 10 + (k % 10), hat: k % 3 === 0 ? 1 : 0, bend: 0.04 });
    }
    return out;
  }, [today, frame]);

  if (sailorPoses.length + walkerPoses.length + touristPoses.length === 0) return null;
  return (
    <group>
      <FigureSet poses={sailorPoses} />
      <FigureSet poses={walkerPoses} />
      <FigureSet poses={touristPoses} />
    </group>
  );
};
