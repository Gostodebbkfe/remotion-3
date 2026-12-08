import { useMemo } from "react";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import { clamp, rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, segment, type Instance } from "./Instanced";
import { TREASURY, TRENCH, TRENCH_DEPTH, TRENCH_LEN, TRENCH_WID, VISITOR_CENTER, WADI_MUSA } from "./siteConstants";

// Petra hoje (cena 8 e gancho): a cidade de Wadi Musa no platô leste (casas claras de 2–4 andares, tanques no terraço),
// o centro de visitantes, a trincheira de escavação com estacas e linhas no pátio do Tesouro e a poeira fina que escorre
// da cornija do Tesouro (a erosão de ~1 cm por milênio). Tudo cresce no lugar com as trilhas (não há popping).
const houseMat = new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE });
const tankMat = new THREE.MeshStandardMaterial({ color: "#e9eef2", ...MATTE });
const darkMat = new THREE.MeshStandardMaterial({ color: "#4a3a2c", ...MATTE });
const woodMat = new THREE.MeshStandardMaterial({ color: PALETTE.wood, ...MATTE });
const stringMat = new THREE.MeshStandardMaterial({ color: "#f1e6c8", ...MATTE });
const moteMat = new THREE.MeshStandardMaterial({ color: "#f0d9c2", ...MATTE, transparent: true, opacity: 0.85 });
// trincheira: estratos do corte (3 faixas, do claro ao vermelho), piso, metal, plástico, terracota, achado de pedra
const STRATA = ["#d9bc8e", "#c79c6d", "#ab7d53"].map((c) => new THREE.MeshStandardMaterial({ color: c, ...MATTE }));
const floorMat = new THREE.MeshStandardMaterial({ color: "#9a6f48", ...MATTE });
const metalMat = new THREE.MeshStandardMaterial({ color: "#6d7a84", ...MATTE });
const plasticMat = new THREE.MeshStandardMaterial({ color: "#2f6fb0", ...MATTE });
const redMat = new THREE.MeshStandardMaterial({ color: "#d4402f", ...MATTE });
const paleMat = new THREE.MeshStandardMaterial({ color: "#f4f0e6", ...MATTE });
const terracottaMat = new THREE.MeshStandardMaterial({ color: "#b5633c", ...MATTE });
const findMat = new THREE.MeshStandardMaterial({ color: "#e8dcc4", ...MATTE });
const sandbagMat = new THREE.MeshStandardMaterial({ color: "#cdb28b", ...MATTE });
const spoilMat = new THREE.MeshStandardMaterial({ color: "#c9a676", ...MATTE });
const meshMat = new THREE.MeshStandardMaterial({ color: "#e4d8bc", ...MATTE, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
const L = TRENCH_LEN;
const WD = TRENCH_WID;
const D = TRENCH_DEPTH;
const BAND = D / 3;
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
  // estacas da malha (quadriculado de 5 m) nas duas bordas longas, cordéis em duas alturas e travessas
  const stakes = useMemo(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 14; i++) {
      const g = clamp(trench * 14 - i, 0, 1);
      out.push({ p: [TRENCH[0] - 12 + (i % 7) * 4, 0.6 * g, TRENCH[2] + (i < 7 ? -(WD / 2 + 0.6) : WD / 2 + 0.6)], s: [0.12, 1.2 * g, 0.12] });
    }
    return out;
  }, [trench]);
  const sandbags = useMemo(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 15; i++) {
      const g = clamp(trench * 15 - i, 0, 1);
      out.push({ p: [TRENCH[0] - 12.2 + i * 1.75, 0.2 * g, TRENCH[2] + WD / 2 + 0.75 + (i % 2) * 0.1], r: [0, (rand(`sb${i}`) - 0.5) * 0.3, 0], s: [1.5 * g, 0.42 * g, 0.6 * g] });
    }
    return out;
  }, [trench]);
  const buckets: Instance[] = [
    { p: [TRENCH[0] - 3.5, -D + 0.22, TRENCH[2] + 1.6], s: [0.27, 0.44, 0.27] },
    { p: [TRENCH[0] + 2.5, -D + 0.22, TRENCH[2] - 1.3], s: [0.27, 0.44, 0.27] },
    { p: [TRENCH[0] - 9, 0.28, TRENCH[2] + WD / 2 + 1.1], s: [0.27, 0.44, 0.27] },
    { p: [TRENCH[0] + 10.5, 0.28, TRENCH[2] - WD / 2 - 1.0], s: [0.27, 0.44, 0.27] },
  ];
  const rungs: Instance[] = Array.from({ length: 7 }, (_, k) => ({ p: [TRENCH[0] + L / 2 - 0.55, -D + 0.2 + k * 0.4, TRENCH[2]], s: [0.08, 0.07, 0.9] }));
  const poleSegs: Instance[] = Array.from({ length: 5 }, (_, k) => ({ p: [TRENCH[0] - 9.5, -D + 0.25 + k * 0.5, TRENCH[2] - 2.0], s: [0.06, 0.5, 0.06] }));
  const flags: { p: Vec3; red: boolean }[] = [
    { p: [TRENCH[0] - 6, -D, TRENCH[2] + 1.2], red: true },
    { p: [TRENCH[0] + 4.5, -D, TRENCH[2] - 1.6], red: true },
    { p: [TRENCH[0] + 8.5, -D, TRENCH[2] + 0.4], red: false },
    { p: [TRENCH[0] - 1.5, -D, TRENCH[2] - 2.2], red: false },
  ];
  const tripod: Instance[] = [0, 1, 2].map((k) => segment([TRENCH[0] - 11.5, 1.55, TRENCH[2] + WD / 2 + 1.4], [TRENCH[0] - 11.5 + Math.cos((k * 2.1 * Math.PI) / 3) * 0.7, 0.05, TRENCH[2] + WD / 2 + 1.4 + Math.sin((k * 2.1 * Math.PI) / 3) * 0.7], 0.035));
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
      {/* trincheira de escavação: um buraco DE VERDADE no chão da praça (o recorte está em Cliffs, controlado por trench.on)
          com paredes em três estratos, banco de acesso na parede sul, escoramento de madeira nas cabeceiras, escada,
          achados ainda semi-enterrados no piso, bandeirinhas de marcação, balde, carrinho de mão, peneira, estação total
          na borda, montes de terra ao norte e sacos de areia na borda sul; por cima, a malha de estacas e cordéis (5 m). */}
      {trench > 0.5 ? (
        <group position={[TRENCH[0], 0, TRENCH[2]]}>
          {STRATA.map((m, k) => (
            <group key={k}>
              <mesh position={[0, -0.06 - BAND * (k + 0.5), -(WD / 2 + 0.15)]} material={m} receiveShadow>
                <boxGeometry args={[L + 0.6, BAND, 0.3]} />
              </mesh>
              <mesh position={[0, -0.06 - BAND * (k + 0.5), WD / 2 + 0.15]} material={m} receiveShadow>
                <boxGeometry args={[L + 0.6, BAND, 0.3]} />
              </mesh>
              <mesh position={[-(L / 2 + 0.15), -0.06 - BAND * (k + 0.5), 0]} material={m} receiveShadow>
                <boxGeometry args={[0.3, BAND, WD + 0.6]} />
              </mesh>
              <mesh position={[L / 2 + 0.15, -0.06 - BAND * (k + 0.5), 0]} material={m} receiveShadow>
                <boxGeometry args={[0.3, BAND, WD + 0.6]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, -0.06 - D - 0.15, 0]} material={floorMat} receiveShadow>
            <boxGeometry args={[L + 0.6, 0.3, WD + 0.6]} />
          </mesh>
          {/* banco (degrau) na parede sul, a 1,3 m de profundidade */}
          <mesh position={[0, -1.3, WD / 2 - 0.55]} material={STRATA[1]} receiveShadow>
            <boxGeometry args={[L, 0.26, 1.1]} />
          </mesh>
          {/* escoramento de madeira nas cabeceiras */}
          <mesh position={[-(L / 2 - 0.14), -0.95, 0]} material={woodMat}>
            <boxGeometry args={[0.22, 1.9, WD - 0.2]} />
          </mesh>
          <mesh position={[L / 2 - 0.14, -0.95, 0]} material={woodMat}>
            <boxGeometry args={[0.22, 1.9, WD - 0.2]} />
          </mesh>
          {/* escada de mão na cabeceira leste */}
          <mesh position={[L / 2 - 0.55, -1.2, -0.42]} material={woodMat}>
            <boxGeometry args={[0.1, 3.4, 0.1]} />
          </mesh>
          <mesh position={[L / 2 - 0.55, -1.2, 0.42]} material={woodMat}>
            <boxGeometry args={[0.1, 3.4, 0.1]} />
          </mesh>
          {/* achados semi-enterrados no piso: dois blocos lavrados e uma ânfora quebrada */}
          <mesh position={[1.5, -D + 0.3, 0.8]} material={findMat} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.6, 1.4]} />
          </mesh>
          <mesh position={[3.4, -D + 0.25, -0.6]} material={findMat} castShadow receiveShadow rotation={[0, 0.4, 0]}>
            <boxGeometry args={[1.2, 0.5, 0.9]} />
          </mesh>
          <mesh position={[-1.6, -D + 0.45, -1.1]} material={terracottaMat} castShadow>
            <cylinderGeometry args={[0.42, 0.3, 0.9, 10]} />
          </mesh>
          <mesh position={[-1.6, -D + 1.08, -1.1]} material={terracottaMat}>
            <cylinderGeometry args={[0.18, 0.3, 0.4, 10]} />
          </mesh>
          {/* mastro de sondagem (vermelho e branco) */}
          {poleSegs.map((sg, k) => (
            <mesh key={k} position={sg.p} rotation={sg.r} material={k % 2 ? paleMat : redMat}>
              <boxGeometry args={sg.s as Vec3} />
            </mesh>
          ))}
          {/* bandeirinhas de marcação no piso */}
          {flags.map((f, k) => (
            <group key={k} position={f.p}>
              <mesh position={[0, 0.35, 0]} material={paleMat}>
                <boxGeometry args={[0.04, 0.7, 0.04]} />
              </mesh>
              <mesh position={[0.16, 0.6, 0]} material={f.red ? redMat : paleMat}>
                <boxGeometry args={[0.3, 0.2, 0.03]} />
              </mesh>
            </group>
          ))}
          {/* carrinho de mão na borda norte */}
          <group position={[10.5, 0, -(WD / 2 + 1.3)]} rotation={[0, -0.5, 0]}>
            <mesh position={[0, 0.72, 0]} material={metalMat} castShadow>
              <boxGeometry args={[1.3, 0.45, 0.9]} />
            </mesh>
            <mesh position={[0.75, 0.3, 0]} material={darkMat} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.3, 0.3, 0.12, 10]} />
            </mesh>
            <mesh position={[-0.55, 0.25, -0.35]} material={metalMat}>
              <boxGeometry args={[0.08, 0.5, 0.08]} />
            </mesh>
            <mesh position={[-0.55, 0.25, 0.35]} material={metalMat}>
              <boxGeometry args={[0.08, 0.5, 0.08]} />
            </mesh>
            <mesh position={[-1.1, 0.72, -0.4]} material={woodMat}>
              <boxGeometry args={[1.0, 0.06, 0.06]} />
            </mesh>
            <mesh position={[-1.1, 0.72, 0.4]} material={woodMat}>
              <boxGeometry args={[1.0, 0.06, 0.06]} />
            </mesh>
          </group>
          {/* peneira de terra na borda norte */}
          <group position={[-5.5, 0, -(WD / 2 + 1.6)]}>
            {[[-0.9, 0], [0.9, 0]].map(([x], k) => (
              <mesh key={k} position={[x, 0.55, 0]} material={woodMat}>
                <boxGeometry args={[0.08, 1.1, 0.08]} />
              </mesh>
            ))}
            {[-0.65, 0.65].map((z, k) => (
              <mesh key={`z${k}`} position={[0, 1.1, z]} material={woodMat}>
                <boxGeometry args={[1.9, 0.1, 0.1]} />
              </mesh>
            ))}
            {[-0.9, 0.9].map((x, k) => (
              <mesh key={`x${k}`} position={[x, 1.1, 0]} material={woodMat}>
                <boxGeometry args={[0.1, 0.1, 1.4]} />
              </mesh>
            ))}
            <mesh position={[0, 1.1, 0]} material={meshMat}>
              <boxGeometry args={[1.8, 0.02, 1.3]} />
            </mesh>
          </group>
          {/* estação total no tripé, na borda sul */}
          <Instanced items={tripod} geometry={UNIT_CYLINDER} material={woodMat} />
          <group position={[-11.5, 1.55, WD / 2 + 1.4]} rotation={[0, 0.6, 0]}>
            <mesh position={[0, 0.25, 0]} material={tankMat} castShadow>
              <boxGeometry args={[0.42, 0.36, 0.5]} />
            </mesh>
            <mesh position={[0, 0.25, 0.28]} material={darkMat}>
              <boxGeometry args={[0.2, 0.2, 0.1]} />
            </mesh>
            <mesh position={[-0.24, 0.42, 0]} material={darkMat}>
              <boxGeometry args={[0.08, 0.2, 0.3]} />
            </mesh>
          </group>
          {/* montes de terra escavada ao norte */}
          {[-7.5, 0.5, 8].map((x, k) => (
            <mesh key={k} position={[x, -0.1, -(WD / 2 + 3.2 + (k % 2) * 0.6)]} scale={[3.4 - k * 0.4, 1.0, 2.2]} material={spoilMat} castShadow receiveShadow>
              <sphereGeometry args={[1, 10, 6]} />
            </mesh>
          ))}
          {/* baldes */}
          {buckets.map((b, k) => (
            <mesh key={k} position={b.p} material={plasticMat} castShadow>
              <cylinderGeometry args={[0.27, 0.22, 0.44, 10]} />
            </mesh>
          ))}
          <Instanced items={rungs} geometry={UNIT_BOX} material={woodMat} />
        </group>
      ) : null}
      <Instanced items={sandbags} geometry={UNIT_BOX} material={sandbagMat} />
      <Instanced items={stakes} geometry={UNIT_BOX} material={woodMat} />
      {trench > 0.9 ? (
        <group position={[TRENCH[0], 0.95, TRENCH[2]]}>
          {/* cordéis ao longo das duas bordas + travessas: malha de 4 m */}
          {[-(WD / 2 + 0.6), WD / 2 + 0.6].map((z, k) => (
            <mesh key={k} position={[0, 0, z]} material={stringMat}>
              <boxGeometry args={[24, 0.05, 0.05]} />
            </mesh>
          ))}
          {[-8, -4, 0, 4, 8].map((x, k) => (
            <mesh key={`t${k}`} position={[x, 0, 0]} material={stringMat}>
              <boxGeometry args={[0.05, 0.05, WD + 1.2]} />
            </mesh>
          ))}
        </group>
      ) : null}
      <Instanced items={motes} geometry={UNIT_BOX} material={moteMat} />
    </group>
  );
};

