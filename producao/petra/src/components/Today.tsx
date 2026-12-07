import { useMemo } from "react";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, type Instance } from "./Instanced";
import { TREASURY, TRENCH, VISITOR_CENTER, WADI_MUSA } from "./siteConstants";

// Petra hoje (cena 8 e gancho): a cidade de Wadi Musa no platô leste (casas claras de 2–4 andares, tanques no terraço),
// o centro de visitantes, a trincheira de escavação com estacas e linhas no pátio do Tesouro e a poeira fina que escorre
// da cornija do Tesouro (a erosão de ~1 cm por milênio). Tudo cresce no lugar com as trilhas (não há popping).
const houseMat = new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE });
const tankMat = new THREE.MeshStandardMaterial({ color: "#e9eef2", ...MATTE });
const darkMat = new THREE.MeshStandardMaterial({ color: "#4a3a2c", ...MATTE });
const woodMat = new THREE.MeshStandardMaterial({ color: PALETTE.wood, ...MATTE });
const stringMat = new THREE.MeshStandardMaterial({ color: "#f1e6c8", ...MATTE });
const moteMat = new THREE.MeshStandardMaterial({ color: "#f0d9c2", ...MATTE, transparent: true, opacity: 0.85 });
const TINTS = [new THREE.Color("#f3ecdc"), new THREE.Color("#e2d3b8"), new THREE.Color("#cdb897"), new THREE.Color("#b89f7f")];
const ROOF = new THREE.Color("#a35a3c");

export const Today: React.FC<{ town: number; trench: number; erosion: number; frame: number }> = ({ town, trench, erosion, frame }) => {
  const tw = clamp(town, 0, 1);
  const houses = useMemo(() => {
    const bodies: Instance[] = [];
    const tanks: Instance[] = [];
    const roofs: Instance[] = [];
    let n = 0;
    for (let k = 0; k < 600 && n < 170; k++) {
      const x = WADI_MUSA.x0 + rand(`wx${k}`) * (WADI_MUSA.x1 - WADI_MUSA.x0);
      const side = rand(`ws${k}`) > 0.5 ? 1 : -1;
      const z = side * (40 + rand(`wz${k}`) * 120);
      if (Math.abs(z) < 36) continue;
      const w = 7 + rand(`ww${k}`) * 8;
      const d = 7 + rand(`wd${k}`) * 8;
      const h = 6 + Math.floor(rand(`wh${k}`) * 3) * 3.2;
      const g = clamp(tw * 170 - n, 0, 1);
      if (g > 0.01) {
        bodies.push({ p: [x, WADI_MUSA.y + (h / 2) * g, z], s: [w, h * g, d], c: TINTS[k % 4].getStyle() });
        if (k % 2 === 0) tanks.push({ p: [x + 1, WADI_MUSA.y + h * g + 0.9, z - 1], s: [1.2, 1.4 * g, 1.2] });
        else roofs.push({ p: [x, WADI_MUSA.y + h * g + 0.5, z], s: [w * 1.06, 1, d * 1.06], c: ROOF.getStyle() });
      }
      n++;
    }
    return { bodies, tanks, roofs };
  }, [tw]);
  const stakes = useMemo(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 12; i++) out.push({ p: [TRENCH[0] - 10 + (i % 6) * 4, 1.0 * clamp(trench * 12 - i, 0, 1), TRENCH[2] + (i < 6 ? -3 : 3)], s: [0.12, 2 * clamp(trench * 12 - i, 0, 1), 0.12] });
    return out;
  }, [trench]);
  // Grãos de poeira da erosão: pequenos, numerosos e CONTÍNUOS — descem a fachada a ~0,2 u por quadro (5–12 px na
  // câmera da cena 8, o olho acompanha o movimento) e encolhem nas pontas do percurso, de modo que o reinício no topo
  // não aparece. A versão anterior usava quadrados de 0,5 u que saltavam 2,5–5 u por quadro: lia-se como dezenas de
  // pontos brancos piscando sobre o Tesouro.
  const motes = useMemo(() => {
    const out: Instance[] = [];
    if (erosion <= 0.01) return out;
    const SPAN = 36;
    for (let k = 0; k < 64; k++) {
      const z0 = TREASURY.z - 12 + rand(`mz${k}`) * 24;
      const speed = 0.12 + rand(`mv${k}`) * 0.18;
      const phase = (frame * speed + rand(`my${k}`) * SPAN) % SPAN; // 0 na cornija → SPAN no chão
      const edge = Math.min(1, phase / 3, (SPAN - phase) / 3); // entra e sai encolhendo
      const sway = Math.sin(frame * 0.11 + rand(`ms${k}`) * 6.283) * 0.18;
      const s = Math.max(0.0001, 0.16 * erosion * edge);
      out.push({ p: [TREASURY.x + 2.4 + rand(`mx${k}`) * 1.2 + sway, 36 - phase, z0], s });
    }
    return out;
  }, [erosion, frame]);
  const vc = clamp(town * 1.5, 0, 1);
  return (
    <group>
      <Instanced items={houses.bodies} geometry={UNIT_BOX} material={houseMat} color={null} />
      <Instanced items={houses.tanks} geometry={UNIT_CYLINDER} material={tankMat} />
      <Instanced items={houses.roofs} geometry={UNIT_BOX} material={houseMat} color={null} />
      {vc > 0.01 ? (
        <group position={VISITOR_CENTER} scale={[1, vc, 1]}>
          <mesh position={[0, WADI_MUSA.y + 3, 0]} material={houseMat} castShadow>
            <boxGeometry args={[40, 6, 18]} />
          </mesh>
          <mesh position={[24, WADI_MUSA.y + 2.2, 4]} material={darkMat} castShadow>
            <boxGeometry args={[10, 4.4, 10]} />
          </mesh>
        </group>
      ) : null}
      {/* trincheira: recorte escuro no chão + estacas e linhas */}
      {trench > 0.01 ? (
        <group position={[TRENCH[0], 0, TRENCH[2]]} scale={[1, 1, trench]}>
          <mesh position={[0, 0.08, 0]} material={darkMat}>
            <boxGeometry args={[26, 0.2, 7]} />
          </mesh>
          <mesh position={[-13.5, 0.5, 0]} material={woodMat}>
            <boxGeometry args={[1, 1.2, 7.6]} />
          </mesh>
          <mesh position={[13.5, 0.5, 0]} material={woodMat}>
            <boxGeometry args={[1, 1.2, 7.6]} />
          </mesh>
        </group>
      ) : null}
      <Instanced items={stakes} geometry={UNIT_BOX} material={woodMat} />
      {trench > 0.9 ? (
        <>
          <mesh position={[TRENCH[0], 1.9, TRENCH[2] - 3]} material={stringMat}>
            <boxGeometry args={[22, 0.06, 0.06]} />
          </mesh>
          <mesh position={[TRENCH[0], 1.9, TRENCH[2] + 3]} material={stringMat}>
            <boxGeometry args={[22, 0.06, 0.06]} />
          </mesh>
        </>
      ) : null}
      <Instanced items={motes} geometry={UNIT_BOX} material={moteMat} />
    </group>
  );
};

