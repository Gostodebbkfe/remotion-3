// O vale do Coliseu: solo (disco com bacia do lago de Nero no centro), água que drena, leito de argila, anel de concreto
// de 12 m (visível com o solo translúcido), a Domus Aurea de Nero (só na cena 2), as três colinas, a cidade ao redor,
// a Via Tiburtina para leste com a jazida de travertino e, na cena 7, os palácios de Roma que recebem a pedra do anel sul.
import { useMemo } from "react";
import * as THREE from "three";
import { Bar } from "./Bar";
import { MATTE, PALETTE } from "../theme";
import { rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, ringGeometry, ringSectorGeometry, sectorGeometry, type Instance } from "./Instanced";
import { ARENA_A, ARENA_B, FOUNDATION_A, FOUNDATION_B, FOUNDATION_DEPTH, FOUNDATION_WIDTH, LAKE_A, LAKE_B, LAKE_Y, PALACES, QUARRY } from "./siteConstants";

export type TerrainProps = {
  lakebed: number; // 1 = bacia do lago aberta (cena 2); 0 = vale aterrado
  lake: number; // nível da água 1 → 0 (drenagem)
  xray: number; // solo translúcido para ver o anel de concreto
  foundation: number; // anel de concreto despejado (0 → 1)
  drains: number; // emissários visíveis
  domus: number; // Domus Aurea (portico + pavilhão)
  city: number; // cidade ao redor
  road: number; // Via Tiburtina
  quarry: number; // jazida de travertino em atividade
  palaces: number; // palácios de Roma (cena 7)
};

/** Ângulos de MUNDO do quadrante cortado pelo raio-x (sudeste: x > 0, z > 0). */
const CUT0 = -0.2;
const CUT1 = Math.PI / 2 + 0.2;

const HILLS: { p: Vec3; s: Vec3 }[] = [
  { p: [-230, -8, 150], s: [170, 52, 120] }, // Palatino (sudoeste)
  { p: [300, -8, 190], s: [120, 36, 90] }, // Célio (sudeste, baixo: não pode fechar o primeiro plano das câmeras do sul)
  { p: [230, -8, -215], s: [190, 56, 140] }, // Esquilino (nordeste)
];

export const Terrain: React.FC<TerrainProps> = ({ lakebed, lake, xray, foundation, drains, domus, city, road, quarry, palaces }) => {
  const mats = useMemo(
    () => ({
      ground: new THREE.MeshStandardMaterial({ color: "#9aa86a", ...MATTE, transparent: true }),
      clay: new THREE.MeshStandardMaterial({ color: "#8b7355", ...MATTE }),
      bank: new THREE.MeshStandardMaterial({ color: "#8f9a60", ...MATTE }),
      water: new THREE.MeshStandardMaterial({ color: "#4a8aa8", ...MATTE, transparent: true, opacity: 0.85 }),
      concrete: new THREE.MeshStandardMaterial({ color: "#8f877a", ...MATTE }),
      drain: new THREE.MeshStandardMaterial({ color: "#4a4a48", ...MATTE }),
      stucco: new THREE.MeshStandardMaterial({ color: "#c9a97a", ...MATTE }),
      marble: new THREE.MeshStandardMaterial({ color: "#e2d8c6", ...MATTE }),
      roof: new THREE.MeshStandardMaterial({ color: "#a3553a", ...MATTE }),
      hill: new THREE.MeshStandardMaterial({ color: PALETTE.grassDark, ...MATTE }),
      block: new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE }),
      travertine: new THREE.MeshStandardMaterial({ color: "#ddd2b8", ...MATTE }),
      sand: new THREE.MeshStandardMaterial({ color: "#c9b58a", ...MATTE }),
      palace: new THREE.MeshStandardMaterial({ color: "#d9c8a6", ...MATTE }),
    }),
    [],
  );
  mats.ground.opacity = 1 - 0.78 * xray;
  mats.water.opacity = 0.85 * Math.max(0, lake);
  const waterY = LAKE_Y + 2.0 - lake * 2.0;

  const groundGeo = useMemo(() => ringGeometry(820, 820, ARENA_A - 1, ARENA_B - 1, 0.3, 96), []); // vale aterrado, com um buraco sob a arena (o hipogeu fica abaixo do solo)
  const groundRingGeo = useMemo(() => ringGeometry(820, 820, LAKE_A, LAKE_B, 0.3, 96), []); // disco com a bacia do lago
  const bankGeo = useMemo(() => ringGeometry(LAKE_A, LAKE_B, LAKE_A - 0.6, LAKE_B - 0.6, 2.6, 96).translate(0, -2.6, 0), []);
  const bedGeo = useMemo(() => sectorGeometry(LAKE_A - 0.6, LAKE_B - 0.6, 0, Math.PI * 2, 0.2).translate(0, -2.6, 0), []);
  const waterGeo = useMemo(() => sectorGeometry(LAKE_A - 0.6, LAKE_B - 0.6, 0, Math.PI * 2, 0.08), []);
  const ringGeo = useMemo(() => ringGeometry(FOUNDATION_A, FOUNDATION_B, FOUNDATION_A - FOUNDATION_WIDTH, FOUNDATION_B - FOUNDATION_WIDTH, FOUNDATION_DEPTH, 96), []);
  // corte do solo (raio-x): o quadrante SE (ângulos de MUNDO CUT0..CUT1) some para ver o anel de concreto de perfil
  const groundCutGeo = useMemo(() => ringSectorGeometry(820, 820, LAKE_A, LAKE_B, CUT1, Math.PI * 2 + CUT0, 0.3), []);
  const bedCutGeo = useMemo(() => sectorGeometry(LAKE_A - 0.6, LAKE_B - 0.6, -(Math.PI * 2 + CUT0), -CUT1, 0.2).translate(0, -2.6, 0), []);
  const bankCutGeo = useMemo(() => ringSectorGeometry(LAKE_A, LAKE_B, LAKE_A - 0.6, LAKE_B - 0.6, CUT1, Math.PI * 2 + CUT0, 2.6).translate(0, -2.6, 0), []);
  const earth = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a4634", ...MATTE, side: THREE.DoubleSide }), []);
  const pitBottomGeo = useMemo(() => sectorGeometry(LAKE_A + 40, LAKE_B + 40, 0, Math.PI * 2, 0.2), []); // fundo da escavação sob o leito removido

  /** Cidade ao redor: insulas em blocos aleatórios, longe do lago, das colinas e da estrada. */
  const cityItems = useMemo(() => {
    const out: Instance[] = [];
    const palette = ["#d8c8a8", "#c9b08a", "#e0d2b8", "#b89a74", "#d2b894"];
    for (let k = 0; k < 420 && out.length < 300; k++) {
      const ang = rand("city-a" + k) * Math.PI * 2;
      const dist = 190 + 240 * rand("city-d" + k);
      const x = Math.cos(ang) * dist * 1.15;
      const z = Math.sin(ang) * dist;
      if ((x * x) / (LAKE_A * LAKE_A) + (z * z) / (LAKE_B * LAKE_B) < 1.6) continue;
      if (HILLS.some((h) => Math.hypot(x - h.p[0], z - h.p[2]) < h.s[0] * 0.75)) continue;
      if (x > 100 && Math.abs(z + 110 + (x - 330) * 0.32) < 26) continue; // corredor da Via Tiburtina
      if (Math.hypot(x - PALACES[0], z - PALACES[2]) < 70) continue; // área dos palácios (cena 7)
      if (Math.hypot(x - QUARRY[0], z - QUARRY[2]) < 80) continue; // área da jazida (cena 3)
      if (dist > 320 && (z > 60 || x < -150)) continue; // deixa limpo o primeiro plano das câmeras do sul/sudeste e da oeste
      if (x < -120 && Math.abs(z) < 160) continue; // corredor do eixo maior a oeste (câmera da cena 8)
      if (Math.abs(x) < 150 && z < -40 && z > -460) continue; // corredor da praça norte (câmeras das cenas 4 e 5)
      const w = 12 + 16 * rand("city-w" + k);
      const d = 10 + 14 * rand("city-dd" + k);
      const h = 7 + 11 * rand("city-h" + k);
      out.push({ p: [x, h / 2, z], r: [0, rand("city-r" + k) * 0.6, 0], s: [w, h, d], c: palette[k % palette.length] });
    }
    return out.slice(0, Math.floor(city * out.length));
  }, [city]);

  const roadItems = useMemo((): Instance[] => {
    if (road <= 0.02) return [];
    const a: Vec3 = [118, 0.12, -58];
    const b: Vec3 = [QUARRY[0], 0.12, QUARRY[2]];
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const yaw = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    return [{ p: [(a[0] + b[0]) / 2, 0.12, (a[2] + b[2]) / 2], r: [0, yaw, 0], s: [len, 0.2, 9] as Vec3 }];
  }, [road]);

  return (
    <group>
      {/* solo: disco sólido ↔ disco com a bacia do lago (cena 2); com o raio-x, o quadrante SE é cortado */}
      {xray > 0.02 ? (
        <group>
          <mesh geometry={groundCutGeo} material={mats.ground} position={[0, -0.3, 0]} receiveShadow />
          <mesh geometry={bankCutGeo} material={mats.bank} />
          <mesh geometry={bedCutGeo} material={mats.clay} receiveShadow />
          <mesh geometry={pitBottomGeo} material={earth} position={[0, -12.4, 0]} />
          {/* paredes de terra das seções */}
          {[CUT0, CUT1].map((tw, i) => (
            <mesh key={"cut" + i} position={[Math.cos(tw) * 250, -6.15, Math.sin(tw) * 250]} rotation={[0, -tw, 0]} material={earth}>
              <planeGeometry args={[500, 12.7]} />
            </mesh>
          ))}
          {drains > 0.02 ? (
            <group>
              <Bar a={[-110, -2.2, 0]} b={[110, -2.2, 0]} r={0.7} color="#4a4a48" />
              <Bar a={[0, -2.2, -80]} b={[0, -2.2, 80]} r={0.7} color="#4a4a48" />
            </group>
          ) : null}
        </group>
      ) : lakebed > 0.02 ? (
        <group>
          <mesh geometry={groundRingGeo} material={mats.ground} position={[0, -0.3, 0]} receiveShadow />
          <mesh geometry={bankGeo} material={mats.bank} />
          <mesh geometry={bedGeo} material={mats.clay} receiveShadow />
          {lake > 0.02 ? <mesh geometry={waterGeo} material={mats.water} position={[0, waterY, 0]} /> : null}
          {/* emissários no fundo da bacia */}
          {drains > 0.02 ? (
            <group>
              <Bar a={[-110, -2.2, 0]} b={[110, -2.2, 0]} r={0.7} color="#4a4a48" />
              <Bar a={[0, -2.2, -80]} b={[0, -2.2, 80]} r={0.7} color="#4a4a48" />
            </group>
          ) : null}
        </group>
      ) : (
        <mesh geometry={groundGeo} material={mats.ground} position={[0, -0.3, 0]} receiveShadow />
      )}
      {/* anel de concreto de 12 m (despejado de baixo para cima), sob o muro externo */}
      {foundation > 0.01 ? (
        <group position={[0, -FOUNDATION_DEPTH, 0]} scale={[1, Math.max(0.001, foundation), 1]}>
          <mesh geometry={ringGeo} material={mats.concrete} position={[0, 0, 0]} />
        </group>
      ) : null}
      {/* Domus Aurea: pórtico com colunas ao norte do lago + pavilhão */}
      {domus > 0.02 ? (
        <group scale={[1, domus, 1]}>
          {Array.from({ length: 22 }, (_, k) => -105 + k * 10).map((x) => (
            <mesh key={"dc" + x} position={[x, 4.5, -118]} material={mats.marble}>
              <cylinderGeometry args={[0.7, 0.8, 9, 8]} />
            </mesh>
          ))}
          <mesh position={[0, 9.8, -118]} material={mats.stucco} castShadow>
            <boxGeometry args={[214, 1.6, 5]} />
          </mesh>
          <mesh position={[0, 11.4, -118]} material={mats.roof}>
            <boxGeometry args={[216, 1.6, 7]} />
          </mesh>
          <mesh position={[-80, 8, -150]} material={mats.stucco} castShadow>
            <boxGeometry args={[64, 16, 30]} />
          </mesh>
          <mesh position={[-80, 17, -150]} material={mats.roof} castShadow>
            <boxGeometry args={[66, 2.4, 32]} />
          </mesh>
          <mesh position={[70, 6, -146]} material={mats.stucco} castShadow>
            <boxGeometry args={[40, 12, 26]} />
          </mesh>
          <mesh position={[70, 13, -146]} material={mats.roof} castShadow>
            <boxGeometry args={[42, 2.2, 28]} />
          </mesh>
        </group>
      ) : null}
      {/* três colinas */}
      {HILLS.map((h, i) => (
        <mesh key={i} position={h.p} scale={h.s} material={mats.hill}>
          <sphereGeometry args={[1, 14, 8]} />
        </mesh>
      ))}
      {/* cidade, Via Tiburtina e jazida de Tívoli */}
      <Instanced items={cityItems} geometry={UNIT_BOX} material={mats.block} color={null} />
      {roadItems.length ? (
        <group>
          <Instanced items={roadItems} geometry={UNIT_BOX} material={mats.sand} />
          {quarry > 0.02 ? (
            <group position={[QUARRY[0], 0, QUARRY[2]]} scale={[1, quarry, 1]}>
              <mesh position={[14, 4, -8]} material={mats.travertine} castShadow receiveShadow>
                <boxGeometry args={[44, 8, 14]} />
              </mesh>
              <mesh position={[14, 8.4, -8]} material={mats.travertine}>
                <boxGeometry args={[46, 0.8, 16]} />
              </mesh>
              {Array.from({ length: 9 }, (_, k) => (
                <mesh key={"qb" + k} position={[-14 + (k % 5) * 5.5, 0.8, 6 + Math.floor(k / 5) * 5]} material={mats.travertine} castShadow>
                  <boxGeometry args={[2.6, 1.6, 1.8]} />
                </mesh>
              ))}
            </group>
          ) : null}
        </group>
      ) : null}
      {/* palácios de Roma (cena 7): a pedra do anel sul vira estes blocos */}
      {palaces > 0.02 ? (
        <group>
          {([
            { p: [100, 13, 118], s: [30, 26, 24] },
            { p: [138, 11, 128], s: [38, 22, 22] },
            { p: [112, 12, 158], s: [36, 24, 20] },
          ] as { p: Vec3; s: Vec3 }[]).map((b, i) => (
            <group key={i} position={[b.p[0], 0, b.p[2]]} scale={[1, palaces, 1]}>
              <mesh position={[0, b.s[1] / 2, 0]} material={mats.palace} castShadow receiveShadow>
                <boxGeometry args={[b.s[0], b.s[1], b.s[2]]} />
              </mesh>
              <mesh position={[0, b.s[1] + 0.8, 0]} material={mats.roof}>
                <boxGeometry args={[b.s[0] + 1.5, 1.6, b.s[2] + 1.5]} />
              </mesh>
            </group>
          ))}
        </group>
      ) : null}
    </group>
  );
};
