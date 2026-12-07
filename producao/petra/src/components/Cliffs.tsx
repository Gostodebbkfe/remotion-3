import { useMemo } from "react";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import { rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, type Instance } from "./Instanced";
import { Facade, type FacadeSpec } from "./Facade";
import { CITY, MASSIFS, MUDHLIM, MONASTERY, PLAZA, ROYAL, ROYAL_Z, TREASURY } from "./siteConstants";

// Os paredões de arenito: maciços em camadas (extrusões dos polígonos em planta, uma camada por faixa de estratificação,
// com leve deslocamento por camada para o aspecto de mesa erosionada), as ~600 fachadas menores (instanciadas, com
// destaque em onda na cena 6), o chão do vale (com recorte translúcido sobre a cidade para ver as cisternas), o terraço
// do Mosteiro com a escadaria e as fachadas monumentais (Túmulos Reais, Mosteiro, Tesouro). Os maciços ficam translúcidos
// com `xray` (represa/túnel, cena 3): nada fica "enterrado" sem um recorte declarado.
export type CliffsProps = { xray: number; groundXray: number; highlight: number; carve: number; frame: number };

const LAYER_COLORS = ["#c47a5a", "#b8694a", "#d39a78", "#a8613f", "#cf8c6a"] as const;
const layerMats = LAYER_COLORS.map((c) => new THREE.MeshStandardMaterial({ color: c, ...MATTE, transparent: true, opacity: 1 }));
const cliffMat = new THREE.MeshStandardMaterial({ color: PALETTE.cliff, ...MATTE, transparent: true, opacity: 1 });
const cliffTopMat = new THREE.MeshStandardMaterial({ color: PALETTE.cliffTop, ...MATTE, transparent: true, opacity: 1 });
const sandMat = new THREE.MeshStandardMaterial({ color: PALETTE.sand, ...MATTE });
const wadiMat = new THREE.MeshStandardMaterial({ color: PALETTE.wadi, ...MATTE });
const cityFloorMat = new THREE.MeshStandardMaterial({ color: PALETTE.sandDark, ...MATTE, transparent: true, opacity: 1 });
const subsoilMat = new THREE.MeshStandardMaterial({ color: "#3a2418", ...MATTE, transparent: true, opacity: 0, side: THREE.BackSide }); // só as faces internas: de cima vê-se o interior (corte) e as cisternas dentro
const darkMat = new THREE.MeshStandardMaterial({ color: "#3a2418", ...MATTE });
const stepMat = new THREE.MeshStandardMaterial({ color: PALETTE.cutDark, ...MATTE });
const whiteMat = new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE });

/** Extrai o polígono (x, z) de y0 até y0 + h como um sólido. */
const extrude = (poly: [number, number][], y0: number, h: number): THREE.BufferGeometry => {
  const s = new THREE.Shape();
  s.moveTo(poly[0][0], -poly[0][1]);
  for (let i = 1; i < poly.length; i++) s.lineTo(poly[i][0], -poly[i][1]);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false });
  g.rotateX(-Math.PI / 2); // (x, y = forma, z = profundidade) -> (x, altura, -forma): a forma usa y = -z mundo
  g.translate(0, y0, 0);
  g.computeVertexNormals();
  return g;
};

/** Retângulo do chão com um recorte retangular (a "janela" translúcida sobre a cidade). */
const rectWithHole = (x0: number, x1: number, z0: number, z1: number, hx0: number, hx1: number, hz0: number, hz1: number) => {
  const s = new THREE.Shape();
  s.moveTo(x0, -z0);
  s.lineTo(x1, -z0);
  s.lineTo(x1, -z1);
  s.lineTo(x0, -z1);
  s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(hx0, -hz0);
  hole.lineTo(hx0, -hz1);
  hole.lineTo(hx1, -hz1);
  hole.lineTo(hx1, -hz0);
  hole.closePath();
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
};

/** Segmento de parede com fachadas menores: extremos em planta, nº de fachadas, faixa de larguras, fileiras em altura. */
type Seg = { a: [number, number]; b: [number, number]; n: number; size: [number, number]; rows?: number; maxH?: number; y0?: number };
const SEGMENTS: Seg[] = [
  { a: [250, -6], b: [890, -6], n: 34, size: [2.5, 5], maxH: 55 }, // Siq, parede norte (nichos e betilos)
  { a: [890, 6], b: [250, 6], n: 34, size: [2.5, 5], maxH: 55 }, // Siq, parede sul
  { a: [60, -90], b: [240, -90], n: 7, size: [8, 14], rows: 2, maxH: 60 }, // praça, parede norte
  { a: [240, 100], b: [60, 100], n: 7, size: [8, 14], rows: 2, maxH: 60 }, // praça, parede sul
  { a: [60, 60], b: [60, -34], n: 2, size: [8, 12], maxH: 60 }, // praça, parede oeste ao lado do Tesouro
  { a: [60, -6], b: [60, -90], n: 2, size: [8, 12], maxH: 60 },
  { a: [-80, 60], b: [60, 60], n: 12, size: [6, 10], rows: 2, maxH: 50 }, // Rua das Fachadas, norte
  { a: [60, 100], b: [-80, 100], n: 12, size: [6, 10], rows: 2, maxH: 50 }, // Rua das Fachadas, sul
  { a: [-380, 40], b: [-80, 40], n: 30, size: [6, 14], rows: 3, maxH: 60 }, // parede norte do vale (Túmulos Reais e vizinhos)
  { a: [-380, -130], b: [-380, 40], n: 14, size: [6, 14], rows: 3, maxH: 60 }, // parede leste do pátio do Mosteiro
  { a: [-560, -130], b: [-380, -130], n: 14, size: [6, 14], rows: 3, maxH: 60 }, // parede norte do pátio do Mosteiro
  { a: [-80, 260], b: [-560, 260], n: 44, size: [6, 14], rows: 3, maxH: 60 }, // parede sul do vale
  { a: [-560, 40], b: [-560, -30], n: 5, size: [6, 12], rows: 2, maxH: 96, y0: 66 }, // parede oeste do pátio, acima do terraço (ao lado do Mosteiro)
  { a: [-560, -92], b: [-560, -130], n: 3, size: [6, 12], rows: 2, maxH: 96, y0: 66 },
  { a: [240, 6], b: [240, 100], n: 3, size: [6, 10], maxH: 50 }, // quina SE da praça
  { a: [240.5, -6], b: [240.5, -90], n: 3, size: [6, 10], maxH: 50 }, // quina NE da praça
  { a: [1000.5, 40], b: [1400, 40], n: 8, size: [4, 8], maxH: 20 }, // wadi leste aberto (parede sul)
  { a: [1400, -40], b: [1000.5, -40], n: 8, size: [4, 8], maxH: 20 }, // wadi leste aberto (parede norte)
  { a: [840, -20], b: [840, -170], n: 2, size: [4, 8], maxH: 60 }, // Wadi Mudhlim
  { a: [870, -170], b: [870, -20], n: 2, size: [4, 8], maxH: 60 },
];

type Small = { p: Vec3; yaw: number; w: number; h: number; phase: number };
const buildSmallFacades = (): Small[] => {
  const out: Small[] = [];
  SEGMENTS.forEach((sg, si) => {
    const dx = sg.b[0] - sg.a[0];
    const dz = sg.b[1] - sg.a[1];
    const len = Math.hypot(dx, dz);
    const ux = dx / len;
    const uz = dz / len;
    const nx = -uz; // normal (-uz, ux): cada segmento é percorrido com o lado ABERTO à esquerda do sentido de percurso
    const nz = ux;
    const rows = sg.rows ?? 1;
    for (let i = 0; i < sg.n; i++) {
      const t = (i + 0.5) / sg.n + (rand(`sx${si}${i}`) - 0.5) * (0.6 / sg.n);
      const w = sg.size[0] + rand(`sw${si}${i}`) * (sg.size[1] - sg.size[0]);
      const h = w * (0.8 + rand(`sh${si}${i}`) * 0.9);
      const row = Math.floor(rand(`sr${si}${i}`) * rows);
      const y = (sg.y0 ?? 3) + row * (h + 6) + rand(`sy${si}${i}`) * 4;
      if (y + h > (sg.maxH ?? 60)) continue;
      const x = sg.a[0] + ux * len * t + nx * 0.3;
      const z = sg.a[1] + uz * len * t + nz * 0.3;
      out.push({ p: [x, y + h / 2, z], yaw: Math.atan2(nx, nz), w, h, phase: Math.hypot(x + 300, z - 150) / 900 });
    }
  });
  return out;
};
const SMALL = buildSmallFacades();

/** Destaque em onda (cena 6): cada fachada acende quando a onda chega e fica acesa enquanto `highlight` > 0. */
const waveK = (f: Small, frame: number, highlight: number) => {
  if (highlight <= 0.002) return 0;
  const t = frame / 30 - 0.2 - f.phase * 1.6;
  return highlight * (t > 0 ? 0.85 : Math.max(0, 1 + t * 2.2));
};
const GOLD = new THREE.Color(PALETTE.gold);
const GOLD_HI = new THREE.Color("#fff2c0");
const RECESS = new THREE.Color("#4a2a1c");
const CUT = new THREE.Color(PALETTE.cut);

export const Cliffs: React.FC<CliffsProps> = ({ xray, groundXray, highlight, carve, frame }) => {
  const massifGeos = useMemo(
    () =>
      MASSIFS.map((m) => {
        const lh = m.h / m.layers;
        return Array.from({ length: m.layers }, (_, k) => {
          const g = extrude(m.poly, k * lh, lh);
          g.translate((rand(`${m.tint}x${k}`) - 0.5) * 2.4, 0, (rand(`${m.tint}z${k}`) - 0.5) * 2.4);
          return { g, c: (k + m.tint) % LAYER_COLORS.length, top: k === m.layers - 1 };
        });
      }),
    [],
  );
  const groundGeo = useMemo(() => rectWithHole(-950, 1450, -470, 470, CITY.x0, CITY.x1, CITY.z0, CITY.z1), []);
  const cityFloorGeo = useMemo(() => new THREE.BoxGeometry(CITY.x1 - CITY.x0, 0.06, CITY.z1 - CITY.z0).translate((CITY.x0 + CITY.x1) / 2, 0, (CITY.z0 + CITY.z1) / 2), []);
  const wadiGeo = useMemo(() => new THREE.BoxGeometry(1180, 0.08, 12).translate(810, 0.04, 0), []);
  const plazaGeo = useMemo(() => new THREE.BoxGeometry(PLAZA.x1 - PLAZA.x0 + 2, 0.05, PLAZA.z1 - PLAZA.z0 + 2).translate((PLAZA.x0 + PLAZA.x1) / 2, 0.03, (PLAZA.z0 + PLAZA.z1) / 2), []);
  const terraceGeo = useMemo(() => new THREE.BoxGeometry(40, MONASTERY.y, 140).translate(-540, MONASTERY.y / 2, -60), []);
  const subsoilGeo = useMemo(() => new THREE.BoxGeometry(CITY.x1 - CITY.x0, 10, CITY.z1 - CITY.z0).translate((CITY.x0 + CITY.x1) / 2, -5.05, (CITY.z0 + CITY.z1) / 2), []);
  const mudhlimGeo = useMemo(() => new THREE.BoxGeometry(30, 0.1, MUDHLIM.z1 - MUDHLIM.z0).translate(855, 0.05, (MUDHLIM.z0 + MUDHLIM.z1) / 2), []);
  // escadaria do Mosteiro: 3 lanços na face leste do terraço (os 800 degraus reais, representados em ~330)
  const steps = useMemo(() => {
    const flights: [Vec3, Vec3][] = [
      [[-518.8, 0.3, 8], [-518.8, 20, -122]],
      [[-518.8, 20, -122], [-518.8, 40, 8]],
      [[-518.8, 40, 8], [-518.8, 60, -58]],
    ];
    const items: Instance[] = [];
    flights.forEach(([a, b]) => {
      const n = Math.floor(Math.abs(b[2] - a[2]) / 1.3);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        items.push({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], s: [2.2, 0.6, 1.4] });
      }
    });
    return items;
  }, []);
  const stringers = useMemo(
    () =>
      [
        [[-519.4, 10, 8], [-519.4, 10, -122]],
        [[-519.4, 30, -122], [-519.4, 30, 8]],
        [[-519.4, 50, 8], [-519.4, 50, -58]],
      ].map(([a, b]) => ({ p: [(a[0] + b[0]) / 2, a[1] - 0.9, (a[2] + b[2]) / 2] as Vec3, s: [0.6, 1.4, Math.abs(b[2] - a[2])] as Vec3 }) as Instance),
    [],
  );
  const op = 1 - 0.965 * Math.min(1, Math.max(0, xray)); // 8 camadas sobrepostas: 3,5 % cada ≈ 25 % no total
  layerMats.forEach((m) => (m.opacity = op));
  cliffMat.opacity = op;
  cliffTopMat.opacity = op;
  const gx = Math.min(1, Math.max(0, groundXray));
  cityFloorMat.opacity = 1 - 0.85 * gx;
  subsoilMat.opacity = Math.min(1, gx * 1.5);
  const recessItems = useMemo(
    () =>
      SMALL.map((f) => {
        const k = waveK(f, frame, highlight);
        return { p: f.p, r: [0, f.yaw, 0], s: [f.w, f.h, 0.5], c: (k > 0 ? RECESS.clone().lerp(GOLD, k) : RECESS).getStyle() } as Instance;
      }),
    [highlight, frame],
  );
  const frameItems = useMemo(
    () =>
      SMALL.map((f) => {
        const k = waveK(f, frame, highlight);
        return { p: [f.p[0] - Math.sin(f.yaw) * 0.25, f.p[1], f.p[2] - Math.cos(f.yaw) * 0.25] as Vec3, r: [0, f.yaw, 0], s: [f.w + 1.2, f.h + 1.2, 0.5], c: (k > 0 ? CUT.clone().lerp(GOLD_HI, k) : CUT).getStyle() } as Instance;
      }),
    [highlight, frame],
  );
  return (
    <group>
      {massifGeos.map((layers, mi) => layers.map((l, k) => <mesh key={`${mi}-${k}`} geometry={l.g} material={l.top ? cliffTopMat : layerMats[l.c]} receiveShadow castShadow={k === 0} />))}
      <mesh geometry={groundGeo} material={sandMat} receiveShadow />
      <mesh geometry={cityFloorGeo} material={cityFloorMat} receiveShadow />
      {gx > 0.002 ? <mesh geometry={subsoilGeo} material={subsoilMat} receiveShadow /> : null}
      <mesh geometry={wadiGeo} material={wadiMat} receiveShadow />
      <mesh geometry={plazaGeo} material={wadiMat} receiveShadow />
      <mesh geometry={mudhlimGeo} material={wadiMat} receiveShadow />
      <mesh geometry={terraceGeo} material={cliffMat} receiveShadow castShadow />
      <Instanced items={steps} geometry={UNIT_BOX} material={stepMat} shadow />
      <Instanced items={stringers} geometry={UNIT_BOX} material={darkMat} />
      <Instanced items={frameItems} geometry={UNIT_BOX} material={whiteMat} color={null} />
      <Instanced items={recessItems} geometry={UNIT_BOX} material={whiteMat} color={null} />
      {ROYAL.map((r) => (
        <Facade key={r.name} spec={{ w: r.w, h: r.h, lowerH: r.h * 0.5, cols: r.cols, upperCols: true } as FacadeSpec} position={[r.x, 0, ROYAL_Z - 0.2]} yaw={0} />
      ))}
      <Facade spec={{ w: MONASTERY.w, h: MONASTERY.h, lowerH: MONASTERY.lowerH, cols: 8, tholos: true, urn: true, pilasters: true } as FacadeSpec} position={[MONASTERY.x + 0.2, MONASTERY.y, MONASTERY.z]} yaw={MONASTERY.yaw} />
      {/* o Tesouro (parede oeste da praça, de frente para a saída do Siq): raw = fração ainda coberta pela rocha bruta */}
      <Facade spec={{ w: TREASURY.w, h: TREASURY.h, lowerH: TREASURY.lowerH, cols: 6, tholos: true, urn: true } as FacadeSpec} position={[TREASURY.x, 0, TREASURY.z]} yaw={TREASURY.yaw} raw={1 - Math.min(1, Math.max(0, carve))} nose />
    </group>
  );
};

export const SMALL_FACADES = SMALL.length;
