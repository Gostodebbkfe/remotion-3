import { useMemo } from "react";
import type { Hat, Load, Tool, WorkerPose } from "./Worker";
import { WorkerSet } from "./Worker";
import { clamp, lerp, rand, type Vec3 } from "../utils/animation";
import { CITY, GATE_X, PLAZA, QASR, routePoint, STREET_Z, TREASURY, TRENCH, TRENCH_DEPTH, TRENCH_WID } from "./siteConstants";

// Gente do diorama (trabalhadores instanciados do Worker.tsx, escala 2,5 = 1,75 m): operários da represa (chegam pelo
// wadi e sobem com a parede), entalhadores do Tesouro em pé na banqueta de rocha não cortada (que desce com o entalhe)
// e carregadores no pátio, operários da cidade construída (duplas de maço e ponteira ao redor do Qasr, carregadores na
// rua), moradores que esvaziam a cidade pelo corredor e pelo Siq (cena 7) com cestos e embrulhos, turistas de hoje na
// praça (chegam pela saída do Siq), arqueólogos na trincheira e os condutores da caravana. Tudo por trilha.
export type PeopleProps = {
  frame: number;
  dam: number; // 0–1: operários da represa (chegando pelo wadi)
  damBuild: number; // altura da represa (0–1) para eles ficarem em cima
  ledge: number; // 0–1: entalhadores na banqueta
  carve: number; // 0–1: fração entalhada (a banqueta desce)
  ledgeLeave: number; // 0–1: saem andando pela banqueta
  ground: number; // 0–1: carregadores no pátio
  city: number; // 0–1: operários da cidade
  residents: number; // 0–1: moradores no vale
  leave: number; // 0–1: progresso da saída (cena 7)
  tourists: number; // 0–1: turistas (chegam pelo Siq)
  arch: number; // 0–1: arqueólogos na trincheira
  caravan: number; // progresso da caravana (condutores)
  caravanOn: number;
};

const S = 2.5; // escala da figura (1,75 m)
/** 0→1 da k-ésima de n figuras ao longo da trilha t (entrada escalonada, em escala). */
const appear = (t: number, k: number, n: number) => clamp(t * (n + 2) - k, 0, 1);
const ROBES = [0, 1, 2, 3, 5, 6, 7];
const robe = (k: number) => ROBES[k % ROBES.length];
/** Cabeças dos trabalhadores: lenço (3) na maioria, cabelo e barba (0) ou turbante (4) alternando. */
const workerHat = (k: number): Hat => ([3, 3, 0, 3, 4, 3, 0, 3, 3, 4] as Hat[])[k % 10];
const TOOL_SET: Tool[] = [1, 6, 4, 1, 6, 3, 1, 4, 6, 1]; // martelo de pedra · maço · ponteira · vara
const LOAD_SET: Load[] = [0, 1, 2, 0, 3, 2, 0, 0, 1, 2, 3, 0];

/** Posição ao longo de uma polilinha por progresso 0–1 (comprimento de arco). */
const alongPath = (path: Vec3[], s: number): { p: Vec3; yaw: number } => {
  const segs: number[] = [0];
  for (let i = 1; i < path.length; i++) segs.push(segs[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][2] - path[i - 1][2]));
  const total = segs[segs.length - 1] || 1;
  const d = clamp(s, 0, 1) * total;
  for (let i = 1; i < path.length; i++) {
    if (d <= segs[i] || i === path.length - 1) {
      const t = clamp((d - segs[i - 1]) / Math.max(1e-6, segs[i] - segs[i - 1]), 0, 1);
      const a = path[i - 1];
      const b = path[i];
      return { p: [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], yaw: Math.atan2(b[0] - a[0], b[2] - a[2]) };
    }
  }
  return { p: path[path.length - 1], yaw: 0 };
};

const EXIT: Vec3[] = [[-120, 0, 84], [60, 0, 80], [200, 0, 24], [240, 0, 0], [330, 0, 0], [700, 0, 0]]; // segue pelo Siq além da câmera (ninguém fica parado no fim do caminho)

export const People: React.FC<PeopleProps> = ({ frame, dam, damBuild, ledge, carve, ledgeLeave, ground, city, residents, leave, tourists, arch, caravan, caravanOn }) => {
  const poses = useMemo(() => {
    const out: WorkerPose[] = [];
    // represa: 8 operários chegam pelo wadi (x 960 -> 908) e trabalham sobre a parede que sobe — duplas de maço e
    // ponteira, marteladores, um com a vara (nivelando) e um com o cesto
    if (dam > 0.02) {
      // v4: eles chegam pelo wadi e SOBEM PELOS ANDAIMES (nível fixo por operário), nunca escalando a parede
      for (let k = 0; k < 8; k++) {
        const x = lerp(960, 908, dam) + (k % 2 ? 1.5 : -1.5);
        const z = -5.5 + k * 1.55;
        const lv = k % 5; // nível do andaime em que trabalha (pranchas a cada 2,6 m)
        const y = 1.25 + lv * 2.6;
        const hammer = Math.sin(frame * 0.3 + k) * 0.5 + 0.5;
        const tool = TOOL_SET[k];
        const lTool: Tool = tool === 4 ? 6 : tool === 6 ? 4 : 0;
        out.push({
          x, y, z, yaw: Math.PI / 2 + (rand(`dy${k}`) - 0.5), scale: S * appear(dam, k, 8) * clamp(damBuild * 6 - lv, 0, 1), robe: robe(k), accent: k % 3, hat: workerHat(k), hair: k % 4,
          bend: 0.25 * hammer, rArm: tool === 4 || tool === 5 ? 0.9 : tool === 3 ? 0.6 : 1.2 + hammer, rTool: tool, lArm: lTool === 6 ? 0.6 + hammer * 0.9 : lTool === 4 ? 0.85 : 0.15, lTool,
          load: k === 7 ? 2 : 0,
        });
      }
    }
    // Tesouro: 6 entalhadores na banqueta (y = 39·(1-carve) + 1), olhando para a rocha (−x): a ponteira na mão direita
    // encostada na parede, o maço batendo na esquerda; saem andando para +z com as ferramentas
    if (ledge > 0.02) {
      for (let k = 0; k < 6; k++) {
        const z0 = TREASURY.z - 10 + k * 4;
        const z = z0 + ledgeLeave * 26;
        const chis = Math.sin(frame * 0.45 + k * 1.3) * 0.5 + 0.5;
        const leaving = ledgeLeave > 0.02;
        out.push({
          x: TREASURY.x + 4.2, y: TREASURY.h * (1 - carve) + 1.05, z, yaw: -Math.PI / 2 + (leaving ? ledgeLeave * 1.2 : 0), scale: S * appear(ledge, k, 6), robe: robe(k + 2), accent: 1,
          hat: workerHat(k + 2), hair: (k + 1) % 4, beard: k % 3 !== 1,
          bend: 0.35 + 0.15 * chis, rArm: leaving ? 0.3 : 0.9 + chis * 0.3, rTool: 4, lArm: leaving ? 0.2 : 0.8 + chis * 1.0, lTool: 6,
          stride: leaving ? 0.35 : 0, walk: frame * 0.3 + k,
        });
      }
    }
    // pátio do Tesouro: 4 carregadores de blocos indo e voltando (despidos, tanga, bloco com alça na testa)
    if (ground > 0.02) {
      for (let k = 0; k < 4; k++) {
        const t = (frame * 0.006 + k * 0.25) % 2;
        const back = t > 1;
        const u = back ? 2 - t : t;
        const z = lerp(TREASURY.z - 11, TREASURY.z + 11, u);
        out.push({ x: TREASURY.x + 9 + k * 2.2, y: 0.05, z, yaw: back ? Math.PI : 0, scale: S, robe: robe(k + 4), accent: 2, bare: true, load: 1, hat: k % 2 ? 3 : 0, hair: k, beard: true, sash: false, stride: 0.4, walk: frame * 0.3 + k * 2 });
      }
    }
    // cidade: 10 operários ao redor do Qasr (maço e ponteira em duplas, marteladores, um com a tábua de nivelar, um
    // com o cesto) e 4 carregadores na rua (bloco, cesto nas costas, cesto na cabeça)
    if (city > 0.02) {
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        const x = QASR[0] + Math.cos(a) * 20;
        const z = QASR[2] + Math.sin(a) * 15;
        const hammer = Math.sin(frame * 0.3 + k * 0.9) * 0.5 + 0.5;
        const tool = TOOL_SET[(k * 7) % 10];
        const lTool: Tool = tool === 4 ? 6 : tool === 6 ? 4 : 0;
        out.push({
          x, y: 0.05, z, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)), scale: S * appear(city, k, 10), robe: robe(k + 1), accent: k % 4, hat: workerHat(k + 4), hair: k % 4, beard: k % 4 !== 2,
          bend: tool === 5 ? 0.1 : 0.2 * hammer, rArm: tool === 4 || tool === 5 ? 0.9 : tool === 3 ? 0.5 : 1.1 + hammer * 0.8, rTool: tool === 5 ? 5 : tool === 3 ? 3 : tool,
          lArm: lTool === 6 ? 0.6 + hammer * 0.9 : lTool === 4 ? 0.85 : 0.15, lTool, load: k === 9 ? 2 : 0,
        });
      }
      for (let k = 0; k < 4; k++) {
        const load = ([1, 2, 3, 1] as Load[])[k];
        out.push({ x: -200 - k * 40, y: 0.05, z: STREET_Z + 6 + k * 1.5, yaw: Math.PI, scale: S * appear(city, 10 + k, 14), robe: robe(k + 5), accent: 0, hat: workerHat(k + 6), hair: (k + 2) % 4, load, lArm: load === 3 ? 2.7 : 0.2, rArm: load === 3 ? 0.3 : 0.15, stride: 0.35, walk: frame * 0.28 + k });
      }
    }
    // moradores: 24 no vale; com `leave`, saem pelo corredor e entram no Siq (cada um com um atraso) levando o que
    // podem: blocos, cestos nas costas e na cabeça, embrulhos de pano na mão
    if (residents > 0.02) {
      for (let k = 0; k < 24; k++) {
        const hx = CITY.x0 + 40 + rand(`rx${k}`) * (CITY.x1 - CITY.x0 - 80);
        const hz = STREET_Z - 30 + rand(`rz${k}`) * 60;
        const s = clamp(leave * 1.35 - (k / 24) * 0.35, 0, 1);
        const spot: Vec3 = [hx, 0.05, hz];
        const path: Vec3[] = [spot, [lerp(hx, -120, 0.7), 0.05, lerp(hz, 84, 0.7)], ...EXIT];
        const a = alongPath(path, s);
        const moving = s > 0.001 && s < 0.999;
        const idle = Math.sin(frame * 0.05 + k) * 0.6;
        const load = LOAD_SET[k % LOAD_SET.length];
        const bundle = k % 5 === 4;
        out.push({
          x: a.p[0] + (moving ? 0 : idle * 2), y: 0.05, z: a.p[2], yaw: a.yaw, scale: S, robe: robe(k + 3), accent: k % 4, hat: workerHat(k + 1), hair: k % 4, beard: k % 3 !== 1,
          load, rTool: bundle ? 7 : 0, rArm: bundle ? 0.5 : load === 3 ? 0.3 : 0.15, lArm: load === 3 ? 2.7 : bundle ? 0.5 : 0.15,
          stride: moving ? 0.4 : 0, walk: frame * 0.3 + k,
        });
      }
    }
    // turistas: 36 na praça, chegando pela saída do Siq; roupas claras (10–19), chapéu de aba em 1/4, barba em metade,
    // bolsa/embrulho na mão de 1/4 — sem faixa (roupa moderna)
    if (tourists > 0.02) {
      for (let k = 0; k < 36; k++) {
        const tx = PLAZA.x0 + 25 + rand(`tx${k}`) * (PLAZA.x1 - PLAZA.x0 - 40);
        const tz = PLAZA.z0 + 20 + rand(`tz${k}`) * (PLAZA.z1 - PLAZA.z0 - 40);
        const u = clamp(tourists * 1.3 - (k / 36) * 0.3, 0, 1);
        const x = lerp(330, tx, u);
        const z = lerp(0, tz, u);
        const moving = u < 0.999 || k % 3 === 0;
        out.push({ x, y: 0.05, z, yaw: moving ? Math.atan2(tx - x, tz - z) : rand(`ty${k}`) * 6.28, scale: S, robe: 10 + (k % 10), accent: k % 4, hat: (k % 4 === 0 ? 1 : 0) as Hat, hair: k % 4, beard: k % 2 === 0, sash: false, rTool: k % 4 === 1 ? 7 : 0, rArm: k % 4 === 1 ? 0.45 : 0.15, stride: moving ? 0.35 : 0, walk: frame * 0.3 + k });
      }
    }
    // arqueólogos na trincheira: 6 — chapéu de aba. Três ajoelhados DENTRO da escavação (no piso, junto à parede norte,
    // com ponteira/maço), um em pé no fundo anotando na tábua, um na borda norte com a prancheta e um na peneira.
    // A trincheira tem profundidade real (TRENCH_DEPTH): os que estão no piso ficam 2,6 m abaixo do chão da praça.
    if (arch > 0.02) {
      const FLOOR = -TRENCH_DEPTH + 0.05;
      const spots: [number, number, number, Tool, boolean][] = [
        // [x relativo, y, z relativo, ferramenta, ajoelhado]
        [-5.0, FLOOR, -1.5, 4, true],
        [-1.5, FLOOR, -1.2, 6, true],
        [2.2, FLOOR, -1.7, 4, true],
        [4.8, FLOOR, 1.0, 5, false],
        [-3.0, 0.05, -(TRENCH_WID / 2 + 1.1), 5, false],
        [8.0, 0.05, -(TRENCH_WID / 2 + 1.9), 0, false],
      ];
      spots.forEach(([dx, y, dz, tool, kneeling], k) => {
        const dig = Math.sin(frame * 0.35 + k) * 0.5 + 0.5;
        // de frente ou de 3/4 para a câmera (que olha do sul para o norte), cabeça baixa sobre o trabalho
        out.push({
          x: TRENCH[0] + dx, y, z: TRENCH[2] + dz, yaw: kneeling ? 0.25 + (k - 1) * 0.45 : k === 3 ? 0.15 : k === 5 ? -0.7 : 0.5, scale: S * appear(arch, k, 6), robe: [8, 8, 1, 7, 8, 3][k], accent: 3,
          hat: 1, hair: k % 4, beard: k % 3 === 0, sash: false, bend: kneeling ? 0.6 + 0.15 * dig : k === 3 ? 0.35 : 0.1, rArm: kneeling ? 0.9 + dig * 0.4 : 0.8, rTool: tool,
          lArm: tool === 4 ? 0.8 + dig * 0.9 : tool === 5 ? 0.7 : 0.15, lTool: tool === 4 ? 6 : 0,
        });
      });
    }
    // pedágio (cena 2): o cobrador em pé junto à cabine, braço estendido para a caravana que para diante dele,
    // e um guarda do outro lado da barreira — a carga é conferida antes de a passagem se abrir
    if (caravanOn > 0.02) {
      [[GATE_X - 4.2, 5.6, 0], [GATE_X - 4.2, -5.2, 1]].forEach(([gx, gz, k0], kk) => {
        const k = kk + 2;
        out.push({
          x: gx, y: 0.05, z: gz, yaw: Math.PI / 2 + (k0 ? -0.25 : 0.2), scale: S, robe: robe(k), accent: k0 ? 0 : 3, hat: 4, hair: k0 ? 1 : 2, beard: true,
          bend: 0.05, rArm: k0 ? 0.4 : 1.45 + Math.sin(frame * 0.08) * 0.05, rTool: 0, lArm: k0 ? 0.9 : 0.25, lTool: 0, stride: 0, walk: 0,
        });
      });
    }
    // condutores da caravana (a pé, ao lado dos camelos): lenço de cabeça e vara
    if (caravanOn > 0.02) {
      for (let k = 0; k < 4; k++) {
        const s = clamp(caravan - k * 0.055 - 0.02, 0, 1);
        const p = routePoint(s);
        const q = routePoint(Math.min(1, s + 0.01));
        out.push({ x: p[0], y: p[1] + 0.05, z: p[2] + (k % 2 ? 3.4 : -3.4), yaw: Math.atan2(q[0] - p[0], q[2] - p[2]), scale: S, robe: robe(k + 6), accent: 1, hat: 3, hair: k, beard: true, stride: 0.4, walk: frame * 0.3 + k, rTool: 3, rArm: 0.5 });
      }
    }
    return out;
  }, [frame, dam, damBuild, ledge, carve, ledgeLeave, ground, city, residents, leave, tourists, arch, caravan, caravanOn]);
  return <WorkerSet poses={poses} />;
};
