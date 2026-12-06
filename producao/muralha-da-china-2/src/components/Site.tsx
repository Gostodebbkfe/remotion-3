import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ROBE_COLORS, WorkerFigureSet, type WorkerPose } from "./WorkerFigure";
import { isVisible, track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";
import {terrain} from "./wallConstants";
import { makeSoftTexture } from "./wallMaterials";

// Cena 7 (como 3): a encosta SUL da crista — a trilha de terra onde sobem os carregadores com cestas e os burros
// (`carriers.walk` 0→1 move a fila), e as formas de madeira do hangtu no topo do muro de terra (cena 5,
// visíveis com `earth.layers`). Cenário: low-poly fosco, figuras 0,6 u3d (1,5 m).

// ---------------------------------------------------------------- altura da superfície REAL da malha do Ridge
// Ridge.tsx desloca uma PlaneGeometry(200, 230, 150, 165) por terrain(x, z); entre vértices a superfície é plana
// (dois triângulos por célula). Amostrar a função analógica faria a trilha/figuras afundarem nas encostas —
// aqui reproduzimos a interpolação da malha.
const RX = 200, RZ = 230, RSX = 150, RSZ = 165, ROX = 10, ROZ = 10;
const DX = RX / RSX, DZ = RZ / RSZ;
const vertexY = (ix: number, iy: number) => terrain(-RX / 2 + ix * DX + ROX, -RZ / 2 + iy * DZ + ROZ);

/** Altura da superfície renderizada do Ridge em (x, z) (mesmos triângulos do PlaneGeometry). */
export const terrainMesh = (x: number, z: number) => {
  const gx = (x - ROX + RX / 2) / DX, gz = (z - ROZ + RZ / 2) / DZ;
  const ix = Math.min(RSX - 1, Math.max(0, Math.floor(gx))), iy = Math.min(RSZ - 1, Math.max(0, Math.floor(gz)));
  const fx = clamp(gx - ix, 0, 1), fz = clamp(gz - iy, 0, 1);
  const ya = vertexY(ix, iy), yb = vertexY(ix, iy + 1), yc = vertexY(ix + 1, iy + 1), yd = vertexY(ix + 1, iy);
  return fx + fz <= 1 ? ya + fx * (yd - ya) + fz * (yb - ya) : yc + (1 - fx) * (yb - yc) + (1 - fz) * (yd - yc);
};

// ---------------------------------------------------------------- trilha (zigue-zague na encosta sul)
// Pontos de controle (x, z): do vale (sul, z = 21) até o pé da face sul da muralha (z ≈ 1,7), em zigue-zague.
const TRAIL_XZ: [number, number][] = [
  [0, 22.5], [-7.5, 18.5], [-1.5, 14.5], [-9, 10.5], [-2.5, 6.8], [-6.5, 3.4], [-8, 1.75],
];
const trailCurve = new THREE.CatmullRomCurve3(TRAIL_XZ.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, "centripetal");
const TRAIL_N = 140;
// amostras da curva (espaçadas) com a altura da superfície REAL da malha e a tangente no plano xz
const trailSamples = (() => {
  const pts = trailCurve.getSpacedPoints(TRAIL_N);
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const t = new THREE.Vector2(b.x - a.x, b.z - a.z).normalize();
    return { x: p.x, z: p.z, y: terrainMesh(p.x, p.z), tx: t.x, tz: t.y };
  });
})();

/** Ponto da trilha em u ∈ [0,1] (vale → crista), sobre a superfície da malha. */
export const trailPoint = (u: number): { x: number; y: number; z: number; tx: number; tz: number } => {
  const k = clamp(u, 0, 1) * (TRAIL_N - 1);
  const i = Math.min(TRAIL_N - 2, Math.floor(k)), f = k - i;
  const a = trailSamples[i], b = trailSamples[i + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, tx: a.tx, tz: a.tz };
};

/** Fita de terra clara sobre a encosta (um pouco acima da superfície + polygonOffset contra z-fighting). */
export const Trail: React.FC = () => {
  const geometry = useMemo(() => {
    const w = 0.34;
    const pos: number[] = [];
    for (let i = 0; i < TRAIL_N - 1; i++) {
      const a = trailSamples[i], b = trailSamples[i + 1];
      const na = [-a.tz, a.tx], nb = [-b.tz, b.tx];
      const al = [a.x + na[0] * w, a.y + 0.06, a.z + na[1] * w], ar = [a.x - na[0] * w, a.y + 0.06, a.z - na[1] * w];
      const bl = [b.x + nb[0] * w, b.y + 0.06, b.z + nb[1] * w], br = [b.x - nb[0] * w, b.y + 0.06, b.z - nb[1] * w];
      pos.push(...al, ...bl, ...ar, ...ar, ...bl, ...br);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  useLayoutEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial color="#cdb37e" roughness={1} metalness={0} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
    </mesh>
  );
};

// ---------------------------------------------------------------- carregadores e burros
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};

/** Burro low-poly (0,6 u3d de altura na cernelha), virado para +z: corpo, pescoço, cabeça, orelhas, 4 pernas, rabo. */
const donkeyGeometry = () =>
  mergeGeometries([
    box(0.3, 0.32, 0.8, 0, 0.5, 0),
    box(0.14, 0.34, 0.14, 0, 0.72, 0.42).rotateX(-0.5) as THREE.BufferGeometry,
    box(0.16, 0.16, 0.34, 0, 0.88, 0.6),
    box(0.04, 0.14, 0.06, -0.06, 1.02, 0.5),
    box(0.04, 0.14, 0.06, 0.06, 1.02, 0.5),
    box(0.07, 0.36, 0.07, -0.1, 0.18, 0.3),
    box(0.07, 0.36, 0.07, 0.1, 0.18, 0.3),
    box(0.07, 0.36, 0.07, -0.1, 0.18, -0.3),
    box(0.07, 0.36, 0.07, 0.1, 0.18, -0.3),
    box(0.04, 0.26, 0.04, 0, 0.42, -0.44).rotateX(0.5) as THREE.BufferGeometry,
  ]);
/** Alforjes (cestos laterais) do burro. */
const pannierGeometry = () => mergeGeometries([box(0.14, 0.26, 0.4, -0.23, 0.56, 0), box(0.14, 0.26, 0.4, 0.23, 0.56, 0)]);

const CARRIER_N = 36;
const DONKEY_U = [0.18, 0.5, 0.82];

export const Carriers: React.FC = () => {
  const frame = useCurrentFrame();
  const walk = clamp(track("carriers.walk", frame, 0), 0, 1);
  const geos = useMemo(() => ({ donkey: donkeyGeometry(), pannier: pannierGeometry() }), []);
  const mats = useMemo(
    () => ({
      donkey: new THREE.MeshStandardMaterial({ color: "#8d7b66", roughness: 0.95, flatShading: true }),
      pannier: new THREE.MeshStandardMaterial({ color: "#b8452f", roughness: 0.95, flatShading: true }),
    }),
    [],
  );
  const spots = useMemo(
    () => Array.from({ length: CARRIER_N }, (_, i) => ({ u0: i / CARRIER_N, side: (rand(`cs:${i}`) - 0.5) * 0.7, robe: Math.floor(rand(`cr:${i}`) * ROBE_COLORS.length), phase: rand(`cp:${i}`) * 6.28 })),
    [],
  );
  /** Carregadores sobem a trilha em fila (zigue-zague na encosta sul), de frente para a tangente, cesta nas costas. */
  const carrierPose = (i: number): WorkerPose => {
    const sp = spots[i];
    const u = (sp.u0 + walk * 0.45) % 1;
    const p = trailPoint(u);
    // deslocamento lateral ( perpendicular à tangente ) para a fila não ser uma linha única
    const nx = p.tz, nz = -p.tx;
    const x = p.x + nx * sp.side, z = p.z + nz * sp.side;
    return { x, y: p.y + 0.02 + 0.025 * Math.sin(frame * 0.55 + sp.phase), z, yaw: Math.atan2(p.tx, p.tz), scale: 1, robe: sp.robe, basket: true };
  };
  const on = walk > 0.001;
  if (!on) return null;
  return (
    <group>
      <WorkerFigureSet count={CARRIER_N} poses={carrierPose} />
      {DONKEY_U.map((u0, k) => {
        const u = (u0 + walk * 0.45) % 1;
        const p = trailPoint(u);
        return (
          <group key={k} position={[p.x, p.y + 0.02 + 0.02 * Math.sin(frame * 0.4 + k), p.z]} rotation={[0, Math.atan2(p.tx, p.tz), 0]}>
            <mesh geometry={geos.donkey} material={mats.donkey} castShadow />
            <mesh geometry={geos.pannier} material={mats.pannier} castShadow />
          </group>
        );
      })}
    </group>
  );
};

// ---------------------------------------------------------------- formas de madeira do hangtu (cena 5)
/** Trecho de muro em obra (cena 5), no alto da crista (x −15…−10): um BLOCO de terra socada com camadas HORIZONTAIS
 *  (como na técnica real), fundado sobre a rampa por uma base de pedra onde a crista é mais baixa. A metade oeste
 *  (x −15…−13,2) já está pronta — é onde as camadas aparecem de frente, sem tábuas; a metade leste (x −13,2…−10) tem as
 *  FORMAS (tábuas, prumos, escoras), a terra solta e a turma de pilões. As camadas crescem com a trilha earth.layers e
 *  as formas sobem junto (como na obra real). */
const STACK_X = [-15, -10];
const STACK_LEN = STACK_X[1] - STACK_X[0];
const FORM_X = [-13.2, -10];
const FORM_LEN = FORM_X[1] - FORM_X[0];
const FORM_IN = 1.9; // largura interna (z)
const FORM_H = 0.32; // formas baixas (≈ 80 cm), montadas sobre a pilha
export const LAYERS_N = 5; // camadas de terra socada expostas
const LAYER_H = 0.2;
const STACK_H = LAYERS_N * LAYER_H; // 1,0 — camadas grossas para ler como estratos
const STACK_BASE_Y = 16.6; // base do bloco: a crista em x −12,5 (mais a leste o bloco se embute no muro)
export const STACK_TOP_Y = STACK_BASE_Y + STACK_H;
const FOUND_X = [-15, -12.4]; // base de pedra: aparece onde a crista é mais baixa que a base do bloco
const LOOSE = "#c9aa72"; // terra recém-despejada
const PACKED = ["#c9a068", "#7a5230", "#c49a62", "#6e4a2a", "#c8a06a"]; // camadas alternadas: claro / escuro
const JOINT = "#46301c"; // junta escura entre camadas socadas
const STONE = "#8a8478"; // base de pedra
const CAP = "#a9834f"; // topo do trecho já socado
/** Altura da pilha de camadas socadas para a fração `layers` (0 → 1) da trilha earth.layers. */
export const stackHeight = (layers: number) => STACK_H * clamp(layers, 0, 1);
/** Altura do chão da turma = topo da pilha + camada solta dentro das formas. */
export const fillTop = (_x: number, layers: number) => STACK_BASE_Y + stackHeight(layers) + 0.08;
/** Ponto de referência das camadas expostas (face sul do trecho pronto), à meia altura da pilha atual. */
export const strataMid = (layers: number): [number, number, number] => [-14.1, STACK_BASE_Y + 0.5 * stackHeight(layers) + 0.03, 0.97];
/** Fração visível da camada i (cada uma "cai" na pilha em ~10 % da trilha). */
export const layerPop = (layers: number, i: number) => clamp((layers * LAYERS_N - i) / 0.5, 0, 1);

export const Forms: React.FC = () => {
  const frame = useCurrentFrame();
  const layers = clamp(track("earth.layers", frame, 0), 0, 1);
  const era = clamp(track("wall.era", frame, 1), 0, 1);
  // as formas aparecem rapidamente no começo da trilha (25 %) e ficam de pé enquanto as camadas sobem
  const k = layers > 0.002 ? (1 - era) * clamp(layers * 4, 0, 1) : 0;
  const geos = useMemo(
    () => ({
      plank: new THREE.BoxGeometry(1.0, FORM_H, 0.08),
      post: new THREE.BoxGeometry(0.1, FORM_H + 0.22, 0.1),
      brace: new THREE.BoxGeometry(0.07, FORM_H + 0.3, 0.07),
      slab: new THREE.BoxGeometry(STACK_LEN - 0.1, LAYER_H - 0.03, FORM_IN),
      joint: new THREE.BoxGeometry(STACK_LEN - 0.06, 0.035, FORM_IN + 0.05),
      cap: new THREE.BoxGeometry(FORM_X[0] - STACK_X[0] - 0.08, 0.03, FORM_IN - 0.12),
      found: new THREE.BoxGeometry(FOUND_X[1] - FOUND_X[0], STACK_BASE_Y - 15.0, FORM_IN - 0.1),
      loose: new THREE.BoxGeometry(FORM_LEN - 0.3, 0.08, FORM_IN - 0.3),
      pile: new THREE.BoxGeometry(1.3, 0.22, 1.4),
    }),
    [],
  );
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a6a3e", roughness: 0.9, flatShading: true }), []);
  const slabMats = useMemo(
    () => Array.from({ length: LAYERS_N }, (_, i) => new THREE.MeshStandardMaterial({ color: PACKED[i], roughness: 1, flatShading: true })),
    [],
  );
  const looseMat = useMemo(() => new THREE.MeshStandardMaterial({ color: LOOSE, roughness: 1, flatShading: true }), []);
  const jointMat = useMemo(() => new THREE.MeshStandardMaterial({ color: JOINT, roughness: 1, flatShading: true }), []);
  const capMat = useMemo(() => new THREE.MeshStandardMaterial({ color: CAP, roughness: 1, flatShading: true }), []); // topo do trecho já socado
  const stoneMat = useMemo(() => new THREE.MeshStandardMaterial({ color: STONE, roughness: 1, flatShading: true }), []);
  const mid = (FORM_X[0] + FORM_X[1]) / 2;
  const stackMid = (STACK_X[0] + STACK_X[1]) / 2;
  const foundMid = (FOUND_X[0] + FOUND_X[1]) / 2;
  const top0 = STACK_BASE_Y;
  const stackRef = useRef<THREE.Group>(null);
  const formRef = useRef<THREE.Group>(null);
  const slabRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pileRef = useRef<THREE.Mesh>(null);

  useLayoutEffect(() => {
    for (let i = 0; i < LAYERS_N; i++) {
      const mesh = slabRefs.current[i];
      if (!mesh) continue;
      const pop = layerPop(layers, i);
      mesh.scale.y = Math.max(0.001, pop);
      mesh.position.y = LAYER_H * i + (LAYER_H * pop) / 2;
      mesh.visible = k > 0.01 && pop > 0.001;
    }
    // as formas sobem junto com a pilha
    if (formRef.current) {
      formRef.current.position.y = stackHeight(layers);
      formRef.current.scale.y = Math.max(0.001, k);
    }
    if (pileRef.current) pileRef.current.visible = k > 0.01 && layers < 0.98;
  }, [k, layers]);

  if (k <= 0.01) return null;
  const planks: number[] = [];
  for (let x = FORM_X[0] + 0.5; x < FORM_X[1]; x += 1.0) planks.push(x);
  const posts: number[] = [];
  for (let x = FORM_X[0]; x <= FORM_X[1] + 0.01; x += 1.75) posts.push(x);
  const seed = rand("forms");
  return (
    <group position={[0, top0, 0]}>
      {/* base de pedra: fundação do bloco onde a crista é mais baixa (fica embutida no muro a leste) */}
      <mesh geometry={geos.found} material={stoneMat} position={[foundMid, -(STACK_BASE_Y - 15.0) / 2, 0]} receiveShadow />
      {/* pilha de camadas socadas, HORIZONTAIS, de baixo para cima — tons alternados, juntas marcadas pela aresta de cada bloco */}
      <group ref={stackRef}>
        {Array.from({ length: LAYERS_N }, (_, i) => (
          <group key={`l${i}`}>
            <mesh ref={(el) => { slabRefs.current[i] = el; }} geometry={geos.slab} material={slabMats[i]} position={[stackMid, LAYER_H * (i + 0.5), 0]} castShadow receiveShadow />
            {/* junta escura (levemente saliente) na BASE de cada camada — só quando a camada já "caiu" na pilha; nada no topo */}
            {i > 0 ? <mesh geometry={geos.joint} material={jointMat} position={[stackMid, LAYER_H * i, 0]} visible={layerPop(layers, i) > 0.98} /> : null}
          </group>
        ))}
      </group>
      {/* topo do trecho já socado (oeste): terra compactada, um pouco mais escura que a terra solta das formas */}
      <mesh geometry={geos.cap} material={capMat} position={[(STACK_X[0] + FORM_X[0]) / 2, stackHeight(layers) + 0.015, 0]} visible={k > 0.01 && layers > 0.6} receiveShadow />
      {/* formas de madeira no topo da pilha: tábuas, prumos e escoras */}
      <group ref={formRef} position={[0, 0, 0]}>
        {[-1, 1].map((side) => (
          <group key={side}>
            {planks.map((x) => (
              <mesh key={`p${x}`} geometry={geos.plank} material={mat} position={[x, FORM_H / 2, side * 1.06]} castShadow />
            ))}
            {posts.map((x, i) => (
              <group key={`o${x}`}>
                <mesh geometry={geos.post} material={mat} position={[x, (FORM_H + 0.22) / 2, side * 1.14]} castShadow />
                {/* escora inclinada para fora, alternando o lado */}
                <mesh geometry={geos.brace} material={mat} position={[x + (i % 2 ? 0.35 : -0.35), (FORM_H + 0.3) / 2 - 0.05, side * 1.4]} rotation={[side * 0.6, 0, 0]} castShadow />
              </group>
            ))}
          </group>
        ))}
        {/* camada solta recém-despejada dentro das formas + pilha por socar */}
        <mesh geometry={geos.loose} material={looseMat} position={[mid, 0.04, 0]} />
        <mesh ref={pileRef} geometry={geos.pile} material={looseMat} position={[mid + 1.2 * (seed - 0.5), 0.18, 0]} castShadow />
      </group>
    </group>
  );
};

// ---------------------------------------------------------------- turma de pilões detalhada (cena 5)
/** Início da cena 5 (s) e tempo (96 bpm): os baques da turma coincidem com os da trilha (music.py, crew_groove). */
const S5_START = 1262 / 30; // quadro do corte da cena 5 (hangtu)
const BEAT = 60 / 96;
/** Fração do ciclo de pilão: 0 = baque (em S5_START + BEAT e a cada 2 tempos), 1 = pilão no alto. */
export const rammerLift = (frame: number) => {
  const u = (((frame / 30 - S5_START - BEAT) / (2 * BEAT)) % 1 + 1) % 1;
  const ss = (x: number) => x * x * (3 - 2 * x);
  return u < 0.62 ? ss(u / 0.62) : 1 - ss((u - 0.62) / 0.38);
};
/** Turma junto às formas: [x, z, cor da túnica]. Duas fileiras de 4 DENTRO das formas (x −13,2…−10), sobre a camada em trabalho. */
const CREW_SPOTS: [number, number, number][] = [
  [-12.85, 0.42, 0], [-12.35, 0.4, 1], [-11.85, 0.44, 2], [-11.35, 0.4, 3],
  [-12.6, -0.4, 3], [-12.1, -0.42, 0], [-11.6, -0.38, 1], [-11.1, -0.42, 2],
];
const CREW_SCALE = 1.05; // figuras ~0,8 u3d (≈1,3 m na escala do muro) para ler bem no close sem invadir o selo
const CREW_FACE = Math.PI; // de frente para +z (sul), onde a câmera do close fica (hangtuClose az 325°)
const ROBE = ["#8a6a46", "#6f6a5a", "#9a7b4f", "#5f6a7a"];
const box0 = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};
/** Corpo de um trabalhador (0,62 u3d) sem os braços: pernas, túnica, cabeça. Braços e chapéu são malhas próprias. */
const workerBodyGeometry = () => {
  const head = new THREE.SphereGeometry(0.085, 7, 6);
  head.translate(0, 0.57, 0);
  return mergeGeometries([box0(0.08, 0.26, 0.09, -0.065, 0.13, 0), box0(0.08, 0.26, 0.09, 0.065, 0.13, 0), box0(0.24, 0.32, 0.16, 0, 0.42, 0), head]);
};
/** Braço (0,3 u3d) com a origem no ombro — aponta para −y; rotacionado em X para alcançar a haste do pilão. */
const armGeometry = () => {
  const g = new THREE.BoxGeometry(0.065, 0.3, 0.065);
  g.translate(0, -0.15, 0);
  return g;
};
/** Pilão: haste longa + bloco pesado na base + travessa no topo (pegadas). Origem = base do bloco. */
const rammerGeometry = () => mergeGeometries([box0(0.05, 0.8, 0.05, 0, 0.6, 0), box0(0.2, 0.22, 0.2, 0, 0.11, 0), box0(0.3, 0.05, 0.05, 0, 0.95, 0)]);
const RAMMER_LIFT = 0.3; // altura (u3d) que o pilão sobe entre baque e baque

export const RammerCrew: React.FC = () => {
  const frame = useCurrentFrame();
  const on = isVisible("crew", frame);
  const layers = clamp(track("earth.layers", frame, 0), 0, 1);
  const era = clamp(track("wall.era", frame, 1), 0, 1);
  const workers = clamp(track("workers.count", frame, 0), 0, 1);
  const k = on ? workers * (1 - era) * clamp(layers * 4, 0, 1) : 0;
  const lift = rammerLift(frame);
  const lifts = useMemo(() => CREW_SPOTS.map((_, i) => rammerLift(frame + ((i % 3) - 1) * 2)), [frame]); // leve dessincronia natural
  const geos = useMemo(
    () => ({
      body: workerBodyGeometry(),
      arm: armGeometry(),
      rammer: rammerGeometry(),
      hat: new THREE.ConeGeometry(0.19, 0.1, 8),
      dust: makeSoftTexture("rgba(255,255,255,1)", "rgba(255,255,255,0.35)"),
    }),
    [],
  );
  const mats = useMemo(
    () => ({
      robe: ROBE.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true })),
      skin: new THREE.MeshStandardMaterial({ color: "#c9956a", roughness: 0.9, flatShading: true }),
      hat: new THREE.MeshStandardMaterial({ color: "#c9a95a", roughness: 1, flatShading: true }),
      wood: new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.9, flatShading: true }),
      dust: new THREE.SpriteMaterial({ map: geos.dust, color: "#d8c49c", transparent: true, opacity: 0, depthWrite: false }),
    }),
    [geos],
  );
  const dustRefs = useRef<(THREE.Sprite | null)[]>([]);

  // poeira no baque: aparece quando o pilão chega embaixo (lift < 0,3) e some quando sobe
  const dustOpacity = clamp(1 - lift / 0.3, 0, 1) * 0.6 * k;
  const dustScale = 0.5 + 0.7 * clamp(lift / 0.3, 0, 1);
  useLayoutEffect(() => {
    dustRefs.current.forEach((sp) => {
      if (!sp) return;
      sp.material.opacity = dustOpacity;
      sp.scale.set(dustScale, dustScale * 0.7, 1);
    });
  }, [dustOpacity, dustScale]);

  if (k <= 0.01) return null;
  return (
    <group>
      {CREW_SPOTS.map(([x, z, robe], i) => {
        const ground = fillTop(x, layers);
        const lift = lifts[i];
        const armAngle = 0.55 + 0.95 * lift; // braços alcançam a haste (−z); mais erguidos quando o pilão sobe
        const lean = -0.16 * (1 - lift) + 0.07 * lift; // inclina para frente (−z) no baque
        return (
          <group key={i} position={[x, ground, z]} rotation={[0, CREW_FACE, 0]} scale={[k * CREW_SCALE, k * CREW_SCALE, k * CREW_SCALE]}>
            {/* corpo: agacha e inclina para frente no baque */}
            <group position={[0, -0.04 * (1 - lift), 0]} rotation={[lean, 0, 0]}>
              <mesh geometry={geos.body} material={mats.robe[robe]} castShadow />
              <mesh geometry={geos.hat} material={mats.hat} position={[0, 0.7, 0]} castShadow />
              {/* braços: pivô no ombro, alcançando a haste do pilão à frente */}
              <mesh geometry={geos.arm} material={mats.robe[robe]} position={[-0.13, 0.52, 0]} rotation={[armAngle, 0, 0.25]} castShadow />
              <mesh geometry={geos.arm} material={mats.robe[robe]} position={[0.13, 0.52, 0]} rotation={[armAngle, 0, -0.25]} castShadow />
            </group>
            {/* pilão à frente do trabalhador (−z); o bloco bate na camada em trabalho */}
            <group position={[0, lift * RAMMER_LIFT, -0.32]}>
              <mesh geometry={geos.rammer} material={mats.wood} castShadow />
            </group>
            {/* poeira do baque */}
            <sprite ref={(el) => { dustRefs.current[i] = el; }} material={mats.dust} position={[0, 0.12, -0.32]} />
          </group>
        );
      })}
    </group>
  );
};

