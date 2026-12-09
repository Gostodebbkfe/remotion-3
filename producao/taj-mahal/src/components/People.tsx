import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { rand, randRange } from "../utils/animation";
import { WorkerSet, type Hat, type Tool, type WorkerPose } from "./Worker";
import { GROUND_Y, GARDEN, PLINTH, QUARRY, RAMP, SHAH, TANK, TERRACE, TOMB, WELLS, terraceLift } from "./siteConstants";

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
  const quarry = c01(track("quarry.on", frame, 0));

  const ramp = c01(track("ramp.on", frame, 0));
  const shahOn = c01(track("shah.on", frame, 0));
  const point = c01(track("shah.point", frame, 0));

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
    //    espalhados pelas faixas (do rio ao sul), sobre a altura já erguida de cada faixa; blocos nas costas
    const terr = Math.max(building(terrace) ? terrace : 0, building(plinth) ? 1 : 0);
    if (terr > 0) {
      for (let k = 0; k < 16; k++) {
        const z = TERRACE.z0 + 30 + (k % 8) * 52 + Math.sin(frame / 20 + k) * 5;
        const x = -120 + Math.floor(k / 8) * 240 + Math.sin(frame / 17 + k) * 40;
        const lift = terraceLift(terrace, z);
        out.push({ x, y: GROUND_Y + 3 * lift + 0.05, z, yaw: Math.PI / 2 + Math.sin(frame / 25 + k), scale: S * appear(terr, k, 16) * (lift > 0.9 ? 1 : 0), robe: robe(k + 2), accent: k % 4, hat: hat(k + 1), hair: k % 4, load: k % 2 ? 1 : 3, stride: 0.35, walk: frame * 0.15 + k });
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
    // pedestal: pedreiros sobre a camada de mármore que está subindo (o topo acompanha plinth)
    if (building(plinth)) {
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 + 0.5;
        const r = PLINTH.half - 6 - (k % 3) * 4;
        out.push({ x: Math.cos(a) * r, y: TERRACE.top + 7 * plinth + 0.05, z: PLINTH.z + Math.sin(a) * r, yaw: -a + Math.PI, bend: 0.5 + 0.2 * Math.sin(frame / 6 + k), scale: S * appear(plinth, k, 10), robe: robe(k + 1), accent: (k + 1) % 4, hat: hat(k + 2), rTool: 4 });
      }
    }
    // cenas 4–5 — pedreiros nos andaimes, no nível que está sendo revestido (blocos ao lado, martelos e cinzéis)
    if (building(veneer) || building(core)) {
      const lvl = Math.min(5, Math.floor(Math.max(core, veneer) * 6));
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2 + lvl * 0.3;
        const r = TOMB.half + 3.4;
        out.push({ x: TOMB.x + Math.cos(a) * r, y: PLINTH.top + 4 + lvl * 5 + 0.1, z: TOMB.z + Math.sin(a) * r, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), bend: 0.35 + 0.3 * Math.abs(Math.sin(frame / 4 + k)), scale: S * appear(Math.max(core, veneer), k, 14), robe: robe(k + 3), accent: k % 4, hat: hat(k), rTool: k % 3 ? 3 : 1, lTool: k % 3 ? 4 : 0 });
      }
    }
    // cena 4 — a fila de elefantes e os carregadores na rampa: dois homens puxam um bloco à frente do elefante
    if (ramp > 0.1) {
      const sUp = Math.max(0.14, ramp * 0.82) + 0.06;
      for (let k = 0; k < 3; k++) {
        const s = sUp + k * 0.035;
        const y = TERRACE.top + s * (TOMB.roof - TERRACE.top) + 0.7;
        const z = RAMP.z0 - s * (RAMP.z0 - RAMP.z1);
        out.push({ x: -2.4 + (k % 2) * 4.8, y, z, yaw: Math.PI, scale: S * appear(ramp, k, 3), robe: robe(k + 5), accent: k % 4, hat: hat(k + 3), load: k === 0 ? 1 : 0, stride: 0.5, walk: frame * 0.25 + k });
      }
    }
    // pedreiros na cava de Makrana (cena 4): dobrados sobre os blocos, com cinzel e martelo
    if (quarry > 0.002) {
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const r = 12 + (k % 3) * 7;
        out.push({ x: QUARRY[0] + Math.cos(a) * r, y: QUARRY[1] + 1.6 + (k % 2) * 3, z: QUARRY[2] + Math.sin(a) * r * 0.8, yaw: -a, bend: 0.7 + 0.2 * Math.sin(frame / 5 + k), scale: S * appear(quarry, k, 12), robe: robe(k), accent: k % 4, hat: hat(k + 1), rTool: 1, lTool: 4 });
      }
    }
    return out;
  }, [wells, fill, terrace, plinth, core, veneer, dome, minarets, garden, ramp, quarry, frame]);

  // cena 3 — dois engenheiros junto da pedra de prova: um aponta para ela afundando, o outro observa com a prancheta
  const probe = c01(track("soft.probe", frame, 0));
  const engineers = useMemo<WorkerPose[]>(() => {
    if (probe <= 0.002) return [];
    return [
      { x: -4.2, y: GROUND_Y, z: -56.5, yaw: 0.95, scale: S, robe: 16, accent: 1, hat: 4, rArm: 0.3 + 1.3 * c01((probe - 0.4) / 0.2), lArm: 0.2, beard: true, sash: true },
      { x: -6.5, y: GROUND_Y, z: -62, yaw: 0.6, scale: S, robe: 10, accent: 0, hat: 3, rArm: 0.8, lArm: 0.6, beard: true, rTool: 5, lTool: 3 },
    ];
  }, [probe]);
  // o imperador e seu arquiteto na margem (cena 2): Shah Jahan aponta para o terreno da obra quando "manda erguer"
  const court = useMemo<WorkerPose[]>(() => {
    if (shahOn <= 0.002) return [];
    const out: WorkerPose[] = [];
    out.push({ x: SHAH[0], y: SHAH[1], z: SHAH[2], yaw: 0.1, scale: 3.4 * shahOn, robe: 16, accent: 1, hat: 4, rArm: 0.25 + 1.45 * point, lArm: 0.15, beard: true, sash: true });
    out.push({ x: SHAH[0] + 1.9, y: SHAH[1], z: SHAH[2] - 1.1, yaw: -2.1, scale: 3.1 * shahOn, robe: 10, accent: 0, hat: 3, rArm: 0.9, lArm: 0.6, beard: true });
    return out;
  }, [shahOn, point]);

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
      <WorkerSet poses={court} />
      <WorkerSet poses={engineers} />
      <WorkerSet poses={tourists} />
    </group>
  );
};

