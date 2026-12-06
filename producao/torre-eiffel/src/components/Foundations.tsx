import { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { MATTE, PALETTE } from "../theme";
import { CUT, PIER_HALF, PIER_TOP } from "./towerConstants";
import { FigureSet, type FigurePose } from "./Figure";

// Corte do solo da cena 4 (trilha found.cut): a "tampa" de terreno sobre a escavação do pilar NO fica transparente e
// revela um corte em três camadas (terra · areia/pedrisco · argila firme) e o pilar de alvenaria CORTADO EM QUARTO
// (o quadrante SE removido — convenção de corte didático: as faces da seção voltadas para a câmera e para o sol), mostrando na base
// a CÁPSULA DE AR COMPRIMIDO: câmara estanque com borda de aço, teto de concreto, tubo de ar até a superfície e dois
// escavadores dentro. A trilha caisson.sink afunda a cápsula (e o pilar cresce por cima, como na obra real).

const PIER_X = -20, PIER_Z = -20; // pilar NO (lado do Sena)
const SINK_DEPTH = 4.4; // percurso da borda de corte (u3d) ≈ 11 m (esquemático)
const EDGE0 = -0.6; // altura da borda de corte no início (logo sob o terreno)
const WALL = 0.5, SHOE = 0.35, INNER_H = 1.9, ROOF = 0.5; // câmara ~4,8 m (exagerada para leitura; real ~3 m)
const OUTER_H = SHOE + INNER_H + ROOF; // 2.75

/** Retângulo [x0, x1] × [z0, z1] menos o quadrante SE (x > PIER_X e z > PIER_Z — o lado da câmera e do sol) → 2 caixas. */
const quarterCut = (x0: number, x1: number, z0: number, z1: number): [number, number, number, number][] => [
  [x0, PIER_X, z0, z1], // metade oeste (toda a profundidade)
  [PIER_X, x1, z0, PIER_Z], // quarto nordeste
];
const Box: React.FC<{ r: [number, number, number, number]; y0: number; y1: number; mat: THREE.Material; shadow?: boolean }> = ({ r, y0, y1, mat, shadow }) => {
  const [x0, x1, z0, z1] = r;
  return (
    <mesh position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} material={mat} castShadow={shadow} receiveShadow>
      <boxGeometry args={[x1 - x0, y1 - y0, z1 - z0]} />
    </mesh>
  );
};

const STRATA: [number, number, string][] = [[-2.4, 0, "#8a7554"], [-4.6, -2.4, "#c9b482"], [CUT.floorY, -4.6, "#72849c"]];
const FULL: [number, number, number, number] = [PIER_X - PIER_HALF, PIER_X + PIER_HALF, PIER_Z - PIER_HALF, PIER_Z + PIER_HALF];
const INNER: [number, number, number, number] = [FULL[0] + WALL, FULL[1] - WALL, FULL[2] + WALL, FULL[3] - WALL];

export const Foundations: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = clamp(track("found.cut", frame, 0), 0, 1);
  const sink = clamp(track("caisson.sink", frame, 0), 0, 1);
  const mats = useMemo(
    () => ({
      concrete: new THREE.MeshStandardMaterial({ color: PALETTE.concrete, ...MATTE }),
      stone: new THREE.MeshStandardMaterial({ color: PALETTE.limestoneDark, ...MATTE }),
      section: new THREE.MeshStandardMaterial({ color: "#8f8574", ...MATTE }),
      steel: new THREE.MeshStandardMaterial({ color: PALETTE.ironDark, roughness: 0.55, metalness: 0.35, flatShading: true }),
      dirt: new THREE.MeshStandardMaterial({ color: "#6b5636", ...MATTE }),
      metal: new THREE.MeshStandardMaterial({ color: PALETTE.metal, roughness: 0.45, metalness: 0.5, flatShading: true }),
      wood: new THREE.MeshStandardMaterial({ color: PALETTE.wood, ...MATTE }),
      strata: STRATA.map(([, , c]) => new THREE.MeshStandardMaterial({ color: c, ...MATTE })),
      patch: new THREE.MeshStandardMaterial({ color: PALETTE.gravel, ...MATTE, transparent: true, opacity: 1 }),
    }),
    [],
  );
  useLayoutEffect(() => {
    mats.patch.opacity = 1 - cut;
    mats.patch.depthWrite = cut < 0.5;
  }, [cut, mats]);

  const W = CUT.x1 - CUT.x0, D = CUT.z1 - CUT.z0, cx = (CUT.x0 + CUT.x1) / 2, cz = (CUT.z0 + CUT.z1) / 2;
  const groupY = EDGE0 - sink * SINK_DEPTH;
  const blockTop = PIER_TOP - groupY; // topo do pilar (mundo) na coordenada local do grupo
  const pipeTop = 4.6 - groupY;
  const dig = 0.5 + 0.5 * Math.sin((frame * Math.PI * 2) / 34);
  const poses = useMemo<FigurePose[]>(() => [
    { x: PIER_X - 1.6, y: SHOE + 0.3, z: PIER_Z + 2.4, yaw: 1.3, scale: 0.95, robe: 1, hat: 1, bend: 0.55, rArm: 0.7 + 0.4 * dig, rTool: 3, lArm: 0.6 + 0.4 * dig },
    { x: PIER_X - 3.2, y: SHOE + 0.3, z: PIER_Z + 0.8, yaw: -1.8, scale: 0.95, robe: 3, hat: 1, bend: 0.5, rArm: 1.1 - 0.4 * dig, rTool: 3, lArm: 1.0 - 0.4 * dig },
    { x: PIER_X - 0.8, y: SHOE + 0.3, z: PIER_Z + 0.2, yaw: 2.6, scale: 0.95, robe: 5, hat: 1, bend: 0.2, rArm: 0.9, rTool: 3, lArm: 0.9 },
  ], [dig]);

  return (
    <group>
      {/* tampa de terreno que "abre" com found.cut */}
      <mesh position={[cx, -0.13, cz]} material={mats.patch} receiveShadow>
        <boxGeometry args={[W, 0.26, D]} />
      </mesh>
      <group visible={cut > 0.002}>
        {/* camadas do solo nas 4 paredes da escavação */}
        {STRATA.map(([y0, y1], i) => {
          const h = y1 - y0, y = (y0 + y1) / 2;
          return (
            <group key={i}>
              <mesh position={[cx, y, CUT.z1 + 0.3]} material={mats.strata[i]} receiveShadow><boxGeometry args={[W + 1.2, h, 0.6]} /></mesh>
              <mesh position={[cx, y, CUT.z0 - 0.3]} material={mats.strata[i]}><boxGeometry args={[W + 1.2, h, 0.6]} /></mesh>
              <mesh position={[CUT.x1 + 0.3, y, cz]} material={mats.strata[i]}><boxGeometry args={[0.6, h, D]} /></mesh>
              <mesh position={[CUT.x0 - 0.3, y, cz]} material={mats.strata[i]}><boxGeometry args={[0.6, h, D]} /></mesh>
            </group>
          );
        })}
        <mesh position={[cx, CUT.floorY - 0.3, cz]} material={mats.strata[2]} receiveShadow><boxGeometry args={[W, 0.6, D]} /></mesh>
        {/* pilar NO cortado em quarto + cápsula (afundam juntos com caisson.sink) */}
        <group position={[0, groupY, 0]}>
          {/* alvenaria acima do teto da câpsula (cresce conforme a cápsula afunda) + topo intacto */}
          {quarterCut(FULL[0], FULL[1], FULL[2], FULL[3]).map((r, i) => (
            <Box key={i} r={r} y0={OUTER_H} y1={blockTop} mat={i === 0 ? mats.concrete : mats.section} shadow />
          ))}
          <Box r={[FULL[0] - 0.4, FULL[1] + 0.4, FULL[2] - 0.4, FULL[3] + 0.4]} y0={blockTop} y1={blockTop + 0.36} mat={mats.stone} shadow />
          {/* teto da câmara */}
          {quarterCut(FULL[0], FULL[1], FULL[2], FULL[3]).map((r, i) => (
            <Box key={`r${i}`} r={r} y0={SHOE + INNER_H} y1={OUTER_H} mat={i === 0 ? mats.concrete : mats.section} shadow />
          ))}
          {/* paredes da câmara — coerentes com o quadrante SE removido — com borda de aço */}
          {([
            [INNER[0], PIER_X, INNER[3], FULL[3]], // sul, metade oeste
            [INNER[1], FULL[1], FULL[2], PIER_Z], // leste, metade norte
            [PIER_X, INNER[1], FULL[2], INNER[2]], // norte, trecho NE
            [INNER[0], PIER_X, FULL[2], INNER[2]], // norte, trecho NO
            [FULL[0], INNER[0], FULL[2], INNER[3]], // oeste, inteira
          ] as [number, number, number, number][]).map((r, i) => (
            <group key={i}>
              <Box r={r} y0={SHOE} y1={SHOE + INNER_H} mat={mats.concrete} shadow />
              <Box r={r} y0={0} y1={SHOE} mat={mats.steel} shadow />
            </group>
          ))}
          {/* terra sendo escavada dentro da câmara + escavadores */}
          {quarterCut(INNER[0], INNER[1], INNER[2], INNER[3]).map((r, i) => (
            <Box key={`d${i}`} r={r} y0={SHOE - 0.02} y1={SHOE + 0.3} mat={mats.dirt} />
          ))}
          <FigureSet poses={poses} />
          {/* lampião dentro da câmara (o interior fica todo em sombra) */}
          <pointLight position={[PIER_X - 3, SHOE + INNER_H - 0.3, PIER_Z + 1.2]} color="#ffd9a0" intensity={140} distance={22} decay={2} />
          <mesh position={[PIER_X - 3, SHOE + INNER_H - 0.32, PIER_Z + 1.2]} material={mats.metal}><boxGeometry args={[0.22, 0.3, 0.22]} /></mesh>
          {/* tubo de ar comprimido até a superfície + comporta */}
          <mesh position={[PIER_X - 4.3, (OUTER_H + pipeTop) / 2, PIER_Z - 4.3]} material={mats.metal} castShadow><boxGeometry args={[0.3, pipeTop - OUTER_H, 0.3]} /></mesh>
          <mesh position={[PIER_X - 4.3, pipeTop + 0.45, PIER_Z - 4.3]} material={mats.metal} castShadow><boxGeometry args={[0.9, 0.9, 0.9]} /></mesh>
        </group>
        {/* casa do compressor de ar, fora da escavação */}
        <group position={[-38, 0, -6]}>
          <mesh position={[0, 1.1, 0]} material={mats.wood} castShadow><boxGeometry args={[3.2, 2.2, 2.4]} /></mesh>
          <mesh position={[0, 2.55, 0]} material={mats.steel} castShadow><boxGeometry args={[3.6, 0.3, 2.8]} /></mesh>
          <mesh position={[1.1, 3.4, -0.5]} material={mats.steel} castShadow><boxGeometry args={[0.4, 1.6, 0.4]} /></mesh>
        </group>
      </group>
    </group>
  );
};
