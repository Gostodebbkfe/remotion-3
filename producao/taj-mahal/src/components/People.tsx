import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { rand, randRange } from "../utils/animation";
import { WorkerSet, type Hat, type Tool, type WorkerPose } from "./Worker";
import { GROUND_Y, GARDEN, PLINTH, TANK, TERRACE, TOMB, WELLS } from "./siteConstants";

/** 0–1. */
const c01 = (v: number) => Math.min(1, Math.max(0, v));

// Gente do diorama (figuras instanciadas de Worker.tsx / Figure.tsx, escala 2,5 = 1,75 m): os cavadores dos poços e os que
// erguem o terraço (cena 3), os pedreiros e carregadores do mármore no pedestal (cenas 4–5), os jardineiros do charbagh
// (cena 6) e os turistas de hoje no pedestal e à beira do espelho d'água (cenas 1 e 8). Tudo por trilha; quem entra, entra
// em escala (aparecer crescendo), como nos vídeos anteriores.

const S = 2.5;
const robe = (k: number) => [0, 1, 3, 4, 6, 7][k % 6];
const hat = (k: number): Hat => [4, 4, 3, 4, 2][k % 5] as Hat;
const building = (v: number) => v > 0.03 && v < 0.97;
const appear = (t: number, k: number, n: number) => c01(t * (n + 2) - k);

export const People: React.FC = () => {
  const frame = useCurrentFrame();
  const wells = c01(track("foundation.wells", frame, 1));
  const fill = c01(track("foundation.fill", frame, 1));
  const terrace = c01(track("terrace.build", frame, 1));
  const plinth = c01(track("plinth.build", frame, 1));
  const core = c01(track("core.build", frame, 1));
  const veneer = c01(track("veneer.build", frame, 1));
  const dome = c01(track("dome.build", frame, 1));
  const minarets = c01(track("minarets.build", frame, 1));
  const garden = c01(track("garden.canals", frame, 1));
  const today = c01(track("today.on", frame, 0));

  const workers = useMemo<WorkerPose[]>(() => {
    const out: WorkerPose[] = [];
    // cena 3 — poços: cavadores com cesto ao redor da grade, enquanto os poços descem ou o aterro sobe
    const dig = Math.max(building(wells) ? wells : 0, building(fill) ? 1 : 0);
    if (dig > 0 && terrace < 0.9) {
      for (let k = 0; k < 14; k++) {
        const i = k % WELLS.nx;
        const j = Math.floor(k / WELLS.nx) % WELLS.nz;
        const x = (i - (WELLS.nx - 1) / 2) * WELLS.dx + 4.2;
        const z = -60 + (j - (WELLS.nz - 1) / 2) * WELLS.dz + (k % 2 ? 3 : -3);
        out.push({ x, y: GROUND_Y + 0.05, z, yaw: Math.atan2(-4.2, k % 2 ? -3 : 3), bend: 0.6 + 0.3 * Math.sin(frame / 9 + k), scale: S * appear(dig, k, 14), robe: robe(k), accent: k % 4, hat: hat(k), hair: k % 4, load: k % 3 === 0 ? 2 : 0, rTool: k % 3 === 1 ? 1 : 0 });
      }
    }
    // cena 3 — terraço e pedestal: carregadores ao longo da borda sul
    const terr = Math.max(building(terrace) ? terrace : 0, building(plinth) ? 1 : 0);
    if (terr > 0) {
      for (let k = 0; k < 12; k++) {
        const x = -70 + k * 12 + Math.sin(frame / 20 + k) * 6;
        out.push({ x, y: (terrace > 0.5 ? TERRACE.top : GROUND_Y) + 0.05, z: 20 + (k % 2) * 6, yaw: Math.PI / 2, scale: S * appear(terr, k, 12), robe: robe(k + 2), accent: k % 4, hat: hat(k + 1), hair: k % 4, load: k % 2 ? 1 : 3, stride: 0.35, walk: frame * 0.15 + k });
      }
    }
    // cenas 4–5 — pedreiros no pedestal ao redor do túmulo e carregadores vindos da rampa
    const build = [core, veneer, dome, minarets].some(building);
    if (build && plinth > 0.95) {
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2 + 0.2;
        const r = TOMB.half + 9;
        out.push({ x: TOMB.x + Math.cos(a) * r, y: PLINTH.top + 0.05, z: TOMB.z + Math.sin(a) * r, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), bend: 0.2 + 0.25 * Math.abs(Math.sin(frame / 5 + k)), scale: S * appear(Math.max(core, veneer, dome, minarets), k, 16), robe: robe(k + 1), accent: k % 4, hat: hat(k + 3), hair: k % 4, rTool: (k % 2 ? 1 : 4) as Tool, beard: k % 3 !== 1 });
      }
      for (let k = 0; k < 8; k++) {
        const s = ((frame * 0.0025 + k / 8) % 1);
        out.push({ x: 12 + (k % 2) * 4, y: PLINTH.top + 0.05, z: PLINTH.z + 46 - s * 20, yaw: Math.PI, scale: S * appear(Math.max(core, veneer, dome, minarets), k, 8), robe: robe(k + 4), accent: k % 4, hat: 3, hair: k % 4, load: 1, stride: 0.3, walk: frame * 0.15 + k });
      }
    }
    // cena 6 — jardineiros nos quadrantes
    if (building(garden)) {
      for (let k = 0; k < 10; k++) {
        const sx = k % 2 ? 1 : -1;
        out.push({ x: sx * (30 + randRange(`gx${k}`, 0, 90)), y: TERRACE.top + 0.05, z: 40 + randRange(`gz${k}`, 0, 220), yaw: rand(`gy${k}`) * 6.28, bend: 0.5, scale: S * appear(garden, k, 10), robe: robe(k + 5), accent: k % 4, hat: hat(k), hair: k % 4, rTool: 4 });
      }
    }
    return out;
  }, [wells, fill, terrace, plinth, core, veneer, dome, minarets, garden, frame]);

  const tourists = useMemo<WorkerPose[]>(() => {
    const out: WorkerPose[] = [];
    if (today <= 0.002) return out;
    for (let k = 0; k < 40; k++) {
      const moving = k % 3 !== 0;
      const s = ((rand(`tp${k}`) + frame * 0.0006 * (k % 2 ? 1 : -1)) % 1 + 1) % 1;
      out.push({ x: -42 + s * 84, y: PLINTH.top + 0.05, z: PLINTH.z + PLINTH.half - 3 - (k % 4) * 2.2, yaw: moving ? (k % 2 ? Math.PI / 2 : -Math.PI / 2) : Math.PI, scale: S * appear(today, k, 40), robe: 10 + (k % 10), hat: k % 5 === 0 ? 1 : 0, hair: k % 4, beard: k % 4 === 1, stride: moving ? 0.3 : 0, walk: frame * 0.15 + k });
    }
    for (let k = 0; k < 36; k++) {
      const side = k % 2 ? 1 : -1;
      const s = ((rand(`tg${k}`) + frame * 0.0005) % 1 + 1) % 1;
      out.push({ x: side * (TANK.halfW + 4 + (k % 3) * 1.8), y: TERRACE.top + 0.25, z: GARDEN.z0 + 14 + s * (GARDEN.z1 - GARDEN.z0 - 30), yaw: k % 2 ? 0 : Math.PI, scale: S * appear(today, k + 40, 36), robe: 10 + ((k + 3) % 10), hat: k % 4 === 0 ? 1 : 0, hair: (k + 1) % 4, beard: false, stride: k % 4 === 0 ? 0 : 0.28, walk: frame * 0.15 + k * 2 });
    }
    return out;
  }, [today, frame]);

  return (
    <group>
      <WorkerSet poses={workers} />
      <WorkerSet poses={tourists} />
    </group>
  );
};

