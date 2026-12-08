import { useMemo } from "react";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import { clamp, rand, type Vec3 } from "../utils/animation";
import { Instanced, PYRAMID, PYRAMID_HALF, UNIT_BOX, UNIT_CYLINDER, type Instance } from "./Instanced";
import { TOMB_CUT } from "./siteConstants";
import { CITY, GREAT_TEMPLE, QASR, QASR_H, STREET_X0, STREET_X1, STREET_Z, TEMENOS_X, THEATRE, THEATRE_ROWS, TWL } from "./siteConstants";

// A cidade CONSTRUÍDA no vale central (o que desaba em 363 — em contraste com as fachadas rupestres): Qasr al-Bint
// (peça a peça, com fiadas de blocos e as vigas de junípero nas paredes), Templo dos Leões Alados, Grande Templo, teatro
// de 45 fileiras cortado na encosta (as fileiras aparecem de baixo para cima enquanto a rampa de rocha bruta some),
// rua colonnada com lojas e Porta do Temenos, casas de taipa e as cisternas sob o chão (visíveis com o solo translúcido).
// `ruin` (cena 7) leva o que foi construído ao chão: nada some — colunas tombam, paredes se esfarelam para montes.
export type CityProps = {
  build: number; // 0–1: templos e portão se erguem
  theatre: number; // 0–1: fileiras cortadas
  street: number; // 0–1: colunas e lojas
  houses: number; // 0–1: casas
  ruin: number; // 0–1: terremoto de 363
  streetRuin: number; // 0–1: a queda DAS COLUNAS DA RUA (trilha própria, ruin.street: cada uma tomba num momento aleatório)
  beam: number; // 0–1: destaque das vigas de junípero
  groundXray: number; // 0–1: chão da cidade translúcido (cisternas)
  cistern: number; // 0–1: cisternas cheias
};

const stoneMat = new THREE.MeshStandardMaterial({ color: PALETTE.stone, ...MATTE });
const stoneDarkMat = new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, ...MATTE });
const whiteMat = new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE });
const woodMat = new THREE.MeshStandardMaterial({ color: PALETTE.wood, ...MATTE });
const rockMat = new THREE.MeshStandardMaterial({ color: PALETTE.cliffDark, ...MATTE, transparent: true, opacity: 1, side: THREE.DoubleSide });
const seatMat = new THREE.MeshStandardMaterial({ color: PALETTE.cutDark, ...MATTE });
const recessMat = new THREE.MeshStandardMaterial({ color: PALETTE.recess, ...MATTE });
const tombDoorMat = new THREE.MeshStandardMaterial({ color: "#2a160e", ...MATTE });
const cisternMat = new THREE.MeshStandardMaterial({ color: "#f4efe4", ...MATTE, side: THREE.DoubleSide });
const cisternWaterMat = new THREE.MeshStandardMaterial({ color: "#4fa3c9", ...MATTE, emissive: new THREE.Color("#1d5570"), emissiveIntensity: 0.6, transparent: true, opacity: 0.95 });
const rubbleMat = new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, ...MATTE });
const houseMat = new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE, transparent: true, opacity: 1 });
const ropeCityMat = new THREE.MeshStandardMaterial({ color: "#8a6a44", ...MATTE });
const houseRoofMat = new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, ...MATTE, transparent: true, opacity: 1 });
const STONE = new THREE.Color(PALETTE.stone);
const STONE_D = new THREE.Color(PALETTE.stoneDark);

const seq = (t: number, i: number, n: number) => clamp(t * n - i, 0, 1);

/** Peça de alvenaria que cresce no lugar (g = 0–1) e, com a ruína, desaba/squasha. */
// `fall`: queda máxima (em r = 1). Por padrão 60 % da altura da peça (ela se esmaga); a laje do topo do Qasr precisa de
// um valor maior para acompanhar o bloco que está logo abaixo (senão ela fica suspensa no ar com um vão por baixo).
const Piece: React.FC<{ p: Vec3; s: Vec3; g: number; r?: number; m?: THREE.Material; tilt?: number; fall?: number }> = ({ p, s, g, r = 0, m = stoneMat, tilt = 0, fall }) => {
  if (g <= 0.01) return null;
  const drop = r * (fall ?? Math.min(p[1] - s[1] / 2 + 0.2, s[1] * 0.6));
  const sy = s[1] * g * (1 - 0.65 * r);
  return (
    <mesh position={[p[0] + tilt * r * 2, p[1] - drop - (s[1] * g - sy) / 2, p[2]]} scale={[s[0], sy, s[2]]} rotation={[0, 0, tilt * r]} material={m} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
};

export const City: React.FC<CityProps> = ({ build, theatre, street, houses, ruin, streetRuin, beam, groundXray, cistern }) => {
  const b = clamp(build, 0, 1);
  const r = clamp(ruin, 0, 1);
  const rs = clamp(streetRuin, 0, 1);
  const rQ = clamp(r * 1.5, 0, 1); // o Qasr esmaga mais depressa: o seu close (cena 7) acontece na primeira metade da ruína
  const t = clamp(theatre, 0, 1);
  const st = clamp(street, 0, 1);
  // ---- Qasr al-Bint: 8 peças em sequência
  const qPieces: { p: Vec3; s: Vec3; k: number; m?: THREE.Material; tilt?: number; ruinK?: number; fall?: number }[] = [
    { p: [QASR[0], 2, QASR[2]], s: [32, 4, 22], k: 0 },
    { p: [QASR[0], 4 + 6.5, QASR[2]], s: [24, 13, 16], k: 1, ruinK: 0.35 },
    { p: [QASR[0], 17 + 2.7, QASR[2]], s: [24, 5.4, 16], k: 2, ruinK: 1, tilt: 0.18 },
    { p: [QASR[0], QASR_H - 0.3, QASR[2]], s: [26, 0.6, 18], k: 3, ruinK: 1, tilt: -0.12, fall: 6.3 }, // cai junto com o bloco de baixo (que afunda 3,2 m e perde 65 % da altura)
    { p: [QASR[0] + 14.5, 9, QASR[2] - 5], s: [1.6, 10, 1.6], k: 4, m: stoneDarkMat, ruinK: 1, tilt: 0.3 },
    { p: [QASR[0] + 14.5, 9, QASR[2] - 1.7], s: [1.6, 10, 1.6], k: 5, m: stoneDarkMat, ruinK: 1, tilt: -0.3 },
    { p: [QASR[0] + 14.5, 9, QASR[2] + 1.7], s: [1.6, 10, 1.6], k: 6, m: stoneDarkMat, ruinK: 1, tilt: 0.25 },
    { p: [QASR[0] + 14.5, 9, QASR[2] + 5], s: [1.6, 10, 1.6], k: 7, m: stoneDarkMat, ruinK: 1, tilt: -0.25 },
  ];
  // fiadas de blocos: as três fiadas de cima (y ≥ 11) se soltam com o terremoto — cada bloco cai (até ao chão, junto à
  // base), desliza para fora da parede e gira um pouco, em instantes aleatórios dentro da ruína
  const ashlar = useMemo(() => {
    const out: Instance[] = [];
    const faces: { c: Vec3; n: Vec3; len: number }[] = [
      { c: [QASR[0], 0, QASR[2] - 8.1], n: [0, 0, -1], len: 24 },
      { c: [QASR[0], 0, QASR[2] + 8.1], n: [0, 0, 1], len: 24 },
      { c: [QASR[0] - 12.1, 0, QASR[2]], n: [-1, 0, 0], len: 16 },
      { c: [QASR[0] + 12.1, 0, QASR[2]], n: [1, 0, 0], len: 16 },
    ];
    faces.forEach((f, fi) => {
      const cols = Math.floor(f.len / 2);
      for (let row = 0; row < 6; row++) {
        for (let c = 0; c < cols; c++) {
          const off = (c + (row % 2 ? 0.5 : 0)) * 2 - f.len / 2 + 1;
          const y = 5 + row * 2;
          let p: Vec3 = fi < 2 ? [f.c[0] + off, y, f.c[2]] : [f.c[0], y, f.c[2] + off];
          const it: Instance = { p, s: [fi < 2 ? 1.9 : 0.3, 1.9, fi < 2 ? 0.3 : 1.9], c: (rand(`a${fi}${row}${c}`) > 0.5 ? STONE : STONE_D).getStyle() };
          if (row >= 3 && r > 0.01) {
            const fall = clamp(rQ * 2.2 - rand(`af${fi}${row}${c}`) * 1.3, 0, 1);
            if (fall > 0) {
              const out2 = fall * (2.5 + rand(`ao${fi}${row}${c}`) * 5);
              const ground = 1.0 + rand(`ag${fi}${row}${c}`) * 1.4;
              p = [p[0] + f.n[0] * out2, y + (ground - y) * fall, p[2] + f.n[2] * out2];
              it.p = p;
              it.r = [fall * rand(`ar${fi}${row}${c}`) * 1.2, fall * rand(`ay${fi}${row}${c}`) * 1.5, fall * rand(`az${fi}${row}${c}`) * 1.2];
            }
          }
          out.push(it);
        }
      }
    });
    return out;
  }, [r, rQ]);
  // as vigas de junípero acompanham a parede: as das fiadas de cima somem com a ruína (a parede já caiu), as de baixo ficam
  const beams = useMemo(() => {
    const out: Instance[] = [];
    const sc = (y: number) => (y >= 12.5 ? Math.max(0, 1 - rQ * 1.6) : 1 - 0.3 * rQ) * (1 + beam * 1.6);
    [[-8.1, 0], [8.1, 0]].forEach(([dz]) => [8.5, 12.5, 16].forEach((y) => [-9, -4.5, 0, 4.5, 9].forEach((dx) => out.push({ p: [QASR[0] + dx, y, QASR[2] + dz], s: [0.5 * sc(y), 0.4 * sc(y), 0.6 * sc(y)] }))));
    [[-12.1, 0], [12.1, 0]].forEach(([dx]) => [8.5, 12.5, 16].forEach((y) => [-6, -2, 2, 6].forEach((dz) => out.push({ p: [QASR[0] + dx, y, QASR[2] + dz], s: [0.6 * sc(y), 0.4 * sc(y), 0.5 * sc(y)] }))));
    return out;
  }, [beam, rQ]);
  // ---- teatro: 45 fileiras × 16 segmentos, aparecendo de baixo para cima
  const SEG = 16;
  const rows = useMemo(() => {
    const out: Instance[] = [];
    const total = THEATRE_ROWS * SEG;
    for (let i = 0; i < THEATRE_ROWS; i++) {
      const rad = 8 + 0.95 * i;
      const y = 0.45 * i + 0.25;
      for (let k = 0; k < SEG; k++) {
        const idx = i * SEG + k;
        const g = clamp(t * total - idx, 0, 1);
        if (g <= 0.01) continue;
        const phi = ((k + 0.5) / SEG) * Math.PI; // metade sul (sin phi > 0 => z maior que a orquestra)
        const len = (Math.PI * rad) / SEG * 1.04;
        out.push({ p: [THEATRE[0] + rad * Math.cos(phi), y * g + 0.02, THEATRE[2] + rad * Math.sin(phi)], r: [0, -phi - Math.PI / 2, 0], s: [len, 0.45 * g, 0.95] });
      }
    }
    return out;
  }, [t]);
  // entulho do frons scaenae: blocos que se acumulam à medida que a parede de alvenaria desaba (r)
  const fronsRubble = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => {
        const g = clamp(r * 1.6 - rand(`fr${i}`) * 0.6, 0, 1);
        return { p: [THEATRE[0] - 20 + rand(`fx${i}`) * 40, 0.35 * g, THEATRE[2] - 58 - (2.2 + rand(`fz${i}`) * 5.5)], r: [rand(`fx${i}`) * 0.3 * g, rand(`fy${i}`) * 3.1, rand(`fz${i}`) * 0.3 * g], s: [1.5 * g, 0.7 * g, 1.1 * g] } as Instance;
      }),
    [r],
  );
  const slopeGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 51, Math.PI, Math.PI * 2, false); // semicírculo sul (y <= 0 na forma => z >= 0 no mundo)
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false, curveSegments: 24 });
    g.rotateX(-Math.PI / 2); // semicírculo no plano xz com z de -51..51
    return g;
  }, []);
  rockMat.opacity = (1 - 0.95 * t) * (1 - 0.86 * clamp(groundXray, 0, 1));
  // ---- rua colonnada: 2 × 41 colunas + 2 × 23 lojas
  const columns = useMemo(() => {
    const out: Instance[] = [];
    let i = 0;
    const H = 7.5;
    for (const side of [-1, 1]) {
      for (let x = STREET_X0 - 15; x >= STREET_X1 + 5; x -= 8.5) {
        const g = clamp(st * 82 - i, 0, 1);
        const fall = clamp(rs * 2.5 - rand(`cf${i}`) * 1.2, 0, 1); // cada coluna tomba num instante aleatório da trilha ruin.street
        const th = fall * 1.45;
        const dir = side;
        if (g > 0.01) {
          out.push({
            p: [x, 0.6 * Math.sin(th) + (H / 2) * g * Math.cos(th), STREET_Z + side * 9 + dir * (H / 2) * g * Math.sin(th)],
            q: [Math.sin(th / 2) * dir, 0, 0, Math.cos(th / 2)],
            s: [0.6, H * g, 0.6],
          });
        }
        i++;
      }
    }
    return out;
  }, [st, rs]);
  const shops = useMemo(() => {
    const out: Instance[] = [];
    let i = 0;
    for (const side of [-1, 1]) {
      for (let x = STREET_X0 - 20; x >= STREET_X1; x -= 15) {
        const g = clamp(st * 46 - i, 0, 1);
        if (g > 0.01) out.push({ p: [x, 3 * g * (1 - 0.5 * r), STREET_Z + side * 18], s: [12, 6 * g * (1 - 0.5 * r), 9] });
        i++;
      }
    }
    return out;
  }, [st, r]);
  // ---- casas de taipa no vale (fora da rua, dos templos e do teatro)
  const hg = 1 - 0.6 * r; // as casas de taipa decaem com o abandono (cena 7)
  const homes = useMemo(() => {
    const out: Instance[] = [];
    const roofs: Instance[] = [];
    let n = 0;
    for (let k = 0; k < 400 && n < 90; k++) {
      const x = CITY.x0 + 20 + rand(`hx${k}`) * (CITY.x1 - CITY.x0 - 40);
      const z = CITY.z0 + 12 + rand(`hz${k}`) * (CITY.z1 - CITY.z0 - 24);
      if (Math.abs(z - STREET_Z) < 24) continue;
      if (x < -440 && z > 150) continue; // Qasr
      if (x < -430 && x > -510 && z < 140) continue; // Leões Alados
      if (x > -370 && x < -290 && z > 205) continue; // Grande Templo
      if (Math.hypot(x - THEATRE[0], z - THEATRE[2]) < 62) continue;
      if (Math.abs(x - THEATRE[0]) < 28 && z > 170 && z < 206) continue; // a orquestra em frente ao frons scaenae fica livre
      if (x > -140) continue; // Porta do Temenos
      const w = 6 + rand(`hw${k}`) * 6;
      const d = 6 + rand(`hd${k}`) * 6;
      const h = 3 + rand(`hh${k}`) * 2.5;
      const g = clamp(houses * 90 - n, 0, 1);
      if (g > 0.01) {
        out.push({ p: [x, ((h / 2) * g * hg), z], s: [w, h * g * hg, d], c: (rand(`hc${k}`) > 0.5 ? STONE_D : STONE).lerp(new THREE.Color("#8f6f4e"), 0.55).getStyle() });
        roofs.push({ p: [x, h * g * hg, z], s: [w * PYRAMID_HALF, 2.2 * g * hg, d * PYRAMID_HALF] });
      }
      n++;
    }
    return { out, roofs };
  }, [houses, hg]);
  // ---- cisternas sob o chão da cidade (garrafas rebocadas)
  const cisterns = useMemo(() => {
    // grade 3 × 3 compacta ao sul da rua (z = 150), entre o Qasr e o Grande Templo: cabe inteira no plano `cisternas`
    const out: { p: Vec3; r: number }[] = [];
    const zs = [195, 220, 245];
    let k = 0;
    for (const z of zs) for (const x of [-425, -400, -375]) out.push({ p: [x + (rand(`cx${k}`) - 0.5) * 10, 0, z + (rand(`cz${k}`) - 0.5) * 6], r: 2.4 + rand(`cr${k++}`) * 1.2 });
    return out;
  }, []);
  const cr = clamp(cistern, 0, 1);
  const gx = Math.min(1, Math.max(0, groundXray)); // no raio-x do piso as casas ficam quase transparentes (não escondem as cisternas)
  houseMat.opacity = 1 - 0.9 * gx;
  houseRoofMat.opacity = 1 - 0.9 * gx;
  // ---- Leões Alados e Grande Templo: colunas que tombam, paredes que se esfarelam
  const twlCols = useMemo(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 12; i++) {
      const g = seq(b, 9 + i * 0.2, 14);
      const fall = clamp(r * 2 - i * 0.08, 0, 1);
      const th = fall * 1.4;
      const ang = (i / 12) * Math.PI * 2;
      const x = TWL[0] + Math.cos(ang) * 9;
      const z = TWL[2] + Math.sin(ang) * 7;
      if (g > 0.01) out.push({ p: [x + Math.cos(ang) * 4.5 * g * Math.sin(th), 3 + 0.7 * Math.sin(th) + 4.5 * g * Math.cos(th), z + Math.sin(ang) * 4.5 * g * Math.sin(th)], q: [Math.sin(th / 2) * Math.sin(ang), 0, -Math.sin(th / 2) * Math.cos(ang), Math.cos(th / 2)], s: [0.7, 9 * g, 0.7] });
    }
    return out;
  }, [b, r]);
  const gtCols = useMemo(() => {
    const out: Instance[] = [];
    let i = 0;
    for (let k = 0; k < 14; k++) {
      const g = seq(b, 12 + k * 0.15, 16);
      const fall = clamp(r * 2.2 - k * 0.1, 0, 1);
      const th = fall * 1.4;
      const x = GREAT_TEMPLE[0] - 18 + k * 2.8;
      if (g > 0.01) out.push({ p: [x, 12.4 + 3.5 * g * Math.cos(th), GREAT_TEMPLE[2] - 13 + 3.5 * g * Math.sin(th)], q: [Math.sin(th / 2), 0, 0, Math.cos(th / 2)], s: [0.7, 7 * g, 0.7] });
      i++;
    }
    void i;
    return out;
  }, [b, r]);
  return (
    <group>
      {/* Qasr al-Bint */}
      {qPieces.map((q, i) => (
        <Piece key={i} p={q.p} s={q.s} g={seq(b, q.k, 8)} r={rQ * (q.ruinK ?? 0.15)} m={q.m} tilt={q.tilt} fall={q.fall} />
      ))}
      {r > 0.3 ? <Piece p={[QASR[0] + 6, 1.5, QASR[2] + 10]} s={[18, 3 * r, 8]} g={1} m={rubbleMat} /> : null}
      {b > 0.12 ? <Instanced items={ashlar} geometry={UNIT_BOX} material={whiteMat} color={null} /> : null}
      {b > 0.12 ? <Instanced items={beams} geometry={UNIT_BOX} material={woodMat} /> : null}
      {/* pódio de degraus do Qasr (sobe junto com o templo) e o bloco erguido por cordas e cunhas durante a obra */}
      {[0, 1, 2, 3].map((k) => (
        <Piece key={`pod${k}`} p={[QASR[0], 0.35 + k * 0.7, QASR[2]]} s={[38 - k * 2.4, 0.7, 28 - k * 2.4]} g={seq(b, k, 8)} r={r * 0.12} m={stoneDarkMat} />
      ))}
      {b > 0.04 && b < 0.985 ? (
        <group>
          <mesh position={[QASR[0] + 15, 7, QASR[2] + 6]} material={woodMat} castShadow>
            <boxGeometry args={[0.5, 14, 0.5]} />
          </mesh>
          {[0, 1].map((k) => {
            const y1 = 2 + b * 17;
            return (
              <mesh key={k} position={[QASR[0] + 13.6, (14 + y1) / 2, QASR[2] + 5 + k * 2]} material={ropeCityMat} rotation={[0, 0, Math.atan2(1.4, 14 - y1)]}>
                <boxGeometry args={[0.1, Math.hypot(1.4, 14 - y1), 0.1]} />
              </mesh>
            );
          })}
          <mesh position={[QASR[0] + 12, 2 + b * 17, QASR[2] + 6]} material={stoneMat} castShadow>
            <boxGeometry args={[3.2, 1.8, 2.2]} />
          </mesh>
        </group>
      ) : null}
      {/* Templo dos Leões Alados (norte da rua, em frente ao Qasr) */}
      <Piece p={[TWL[0], 1.5, TWL[2]]} s={[30, 3, 24]} g={seq(b, 9, 16)} r={r * 0.2} />
      <Piece p={[TWL[0], 7, TWL[2]]} s={[18, 8, 14]} g={seq(b, 10, 16)} r={r * 0.7} />
      <Instanced items={twlCols} geometry={UNIT_CYLINDER} material={stoneDarkMat} />
      {/* Grande Templo (sul da rua) */}
      <Piece p={[GREAT_TEMPLE[0], 3, GREAT_TEMPLE[2]]} s={[44, 6, 34]} g={seq(b, 12, 16)} r={r * 0.1} />
      <Piece p={[GREAT_TEMPLE[0], 9, GREAT_TEMPLE[2] + 4]} s={[36, 6, 26]} g={seq(b, 13, 16)} r={r * 0.8} tilt={0.1} />
      <Piece p={[GREAT_TEMPLE[0], 15.5, GREAT_TEMPLE[2] + 6]} s={[26, 7, 16]} g={seq(b, 14, 16)} r={r} tilt={-0.15} />
      <Instanced items={gtCols} geometry={UNIT_CYLINDER} material={stoneDarkMat} />
      {/* teatro: rampa de rocha bruta que some enquanto as fileiras são cortadas; frons scaenae (alvenaria) cai em 363 */}
      <mesh geometry={slopeGeo} position={[THEATRE[0], 0.2, THEATRE[2] + 0]} rotation={[-Math.atan(20 / 51), 0, 0]} material={rockMat} />
      <Instanced items={rows} geometry={UNIT_BOX} material={seatMat} shadow />
      <Piece p={[THEATRE[0], 6, THEATRE[2] - 58]} s={[34, 12, 3]} g={seq(b, 15, 16)} r={r} tilt={0.32} m={stoneMat} />
      <Piece p={[THEATRE[0] - 19, 3, THEATRE[2] - 58]} s={[4, 6, 3]} g={seq(b, 15, 16)} r={r} m={stoneMat} />
      <Piece p={[THEATRE[0] + 19, 3, THEATRE[2] - 58]} s={[4, 6, 3]} g={seq(b, 15, 16)} r={r} m={stoneMat} />
      {/* frons scaenae detalhado: pódio, colunas coríntias, nichos e entablamento (parede de cena em alvenaria) */}
      <Piece p={[THEATRE[0], 0.7, THEATRE[2] - 56.2]} s={[36, 1.4, 4]} g={seq(b, 14, 16)} r={r * 0.2} m={stoneDarkMat} />
      {[-14, -7, 0, 7, 14].map((dx) => (
        <group key={`fc${dx}`} position={[THEATRE[0] + dx, 1.4, THEATRE[2] - 56.2]}>
          <mesh position={[0, 3.2, 0]} material={stoneDarkMat}>
            <cylinderGeometry args={[0.75, 0.75, 6.4, 8]} />
          </mesh>
          <mesh position={[0, 6.7, 0]} material={stoneMat}>
            <boxGeometry args={[1.9, 0.6, 1.9]} />
          </mesh>
        </group>
      ))}
      <Piece p={[THEATRE[0], 7.4, THEATRE[2] - 56.2]} s={[34, 1.1, 2.2]} g={seq(b, 15, 16)} r={r * 0.6} m={stoneMat} />
      {[-10.5, -3.5, 3.5, 10.5].map((dx) => (
        <mesh key={`fn${dx}`} position={[THEATRE[0] + dx, 3.4, THEATRE[2] - 55.1]} material={recessMat}>
          <boxGeometry args={[2.4, 3.6, 0.4]} />
        </mesh>
      ))}
      {r > 0.05 ? <Instanced items={fronsRubble} geometry={UNIT_BOX} material={rubbleMat} /> : null}
      {/* túmulos antigos que o teatro atingiu: fachadas rupestres na parede do fundo da reentrância (z = 326), ACIMA da
          cavea — moldura clara, recesso escuro, porta e frontão (o mesmo desenho das fachadas menores de Cliffs.tsx).
          Antes eram três caixas escuras de 4 m de fundo soltas no ar à frente da parede ("janelas flutuantes"). */}
      {TOMB_CUT.map((dx) => (
        <group key={dx} position={[THEATRE[0] + dx, 29, 326]}>
          <mesh position={[0, 0, -0.25]} material={stoneMat}>
            <boxGeometry args={[7.2, 8.2, 0.5]} />
          </mesh>
          <mesh position={[0, 0, -0.6]} material={recessMat}>
            <boxGeometry args={[6, 7, 0.5]} />
          </mesh>
          <mesh position={[0, -1.4, -0.72]} material={tombDoorMat}>
            <boxGeometry args={[2.2, 3.6, 0.5]} />
          </mesh>
          <mesh position={[0, 4.05, -0.25]} scale={[7.2 / 1.414, 2.3, 0.5 / 1.414]} material={stoneMat}>
            <primitive object={PYRAMID} attach="geometry" />
          </mesh>
        </group>
      ))}
      {/* rua colonnada + lojas + Porta do Temenos */}
      <Instanced items={columns} geometry={UNIT_CYLINDER} material={stoneDarkMat} />
      <Instanced items={shops} geometry={UNIT_BOX} material={stoneMat} />
      <Piece p={[TEMENOS_X, 8, STREET_Z - 14]} s={[7, 16, 7]} g={seq(b, 15.2, 16)} r={r * 0.9} tilt={0.1} m={stoneDarkMat} />
      <Piece p={[TEMENOS_X, 8, STREET_Z + 14]} s={[7, 16, 7]} g={seq(b, 15.4, 16)} r={r * 0.9} tilt={-0.1} m={stoneDarkMat} />
      <Piece p={[TEMENOS_X, 16.5, STREET_Z]} s={[6, 3, 32]} g={seq(b, 15.6, 16)} r={r} m={stoneDarkMat} />
      {/* casas */}
      <Instanced items={homes.out} geometry={UNIT_BOX} material={houseMat} color={null} />
      <Instanced items={homes.roofs} geometry={PYRAMID} material={houseRoofMat} />
      {/* cisternas: garrafas rebocadas sob o chão (só com o solo translúcido) e a água subindo */}
      {groundXray > 0.05
        ? cisterns.map((c, i) => (
            <group key={i} position={c.p}>
              <mesh position={[0, -3.5, 0]} material={cisternMat}>
                <cylinderGeometry args={[c.r, c.r * 0.55, 5, 10, 1, true]} />
              </mesh>
              <mesh position={[0, -1.2, 0]} material={cisternMat}>
                <cylinderGeometry args={[c.r * 0.5, c.r, 0.6, 10, 1, true]} />
              </mesh>
              {cr > 0.02 ? (
                <mesh position={[0, -6 + 2.4 * cr, 0]} material={cisternWaterMat}>
                  <cylinderGeometry args={[c.r * 0.9, c.r * 0.5, 4.6 * cr, 10, 1]} />
                </mesh>
              ) : null}
            </group>
          ))
        : null}
    </group>
  );
};
