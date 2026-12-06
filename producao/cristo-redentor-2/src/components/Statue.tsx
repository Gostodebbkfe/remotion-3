import { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { isVisible, track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { clamp } from "../utils/animation";

// A estátua do vídeo 2, sempre no mesmo lugar (pés em y = 22,1, topo da cabeça em y = 30,1):
// silhueta-fantasma (cena 1) → coluna do esqueleto (cenas 3–5) → casca de concreto crescendo DE CIMA
// PARA BAIXO (cena 6; inverso do vídeo 1) → pele de pedra-sabão → iluminação noturna (cenas 7–8).
// Tudo lê trilhas no frame GLOBAL.
//
// Qualidade superior ao cenário: o morro, a cidade e os andaimes são low-poly (faces planas); o Cristo é
// modelado com superfícies suaves — túnica por revolução com dobras verticais, braços em bloco
// arredondado, mãos caídas, cabeça com cabelo/barba/nariz e coroa de pontas, pedestal com cornija —
// sombreamento liso, mosaico de pedra-sabão fino e luz de recorte própria (Lighting.tsx).
// As cotas (pés, ombros, mãos, cabeça, topo) são as mesmas do vídeo 1, para o esqueleto, as lajes,
// os andaimes, a cabeça em 50 peças e o modelo de 4 m da oficina continuarem encaixando.

export const FEET_Y = 22.1;
export const FIGURE_H = 8.0;
export const SHOULDER_Y = FEET_Y + 5.9; // braços
export const HAND_X = 3.55;
export const HEAD_Y = FEET_Y + 7.5;
const HEAD_TOP = FEET_Y + FIGURE_H;

// ------------------------------------------------------------------ geometria da figura (unidades da figura: pés em y=0, altura 8)
/** Perfil da túnica (raio, altura). Barra levemente aberta, cintura, peito, ombros arredondados, pescoço. */
const ROBE_PROFILE: [number, number][] = [
  [1.28, 0.0], [1.27, 0.22], [1.2, 0.8], [1.1, 1.6], [1.02, 2.6], [1.0, 3.2], [1.04, 3.9],
  [1.12, 4.6], [1.21, 5.3], [1.3, 5.8], [1.22, 6.15], [0.9, 6.45], [0.44, 6.62], [0.3, 6.7],
];
/** Seção elíptica da túnica (profundidade / largura). */
const ROBE_Z = 0.8;
const HEAD_TILT = 0.1; // cabeça levemente inclinada para a frente
const HEAD_PIVOT_Y = 6.9;

/** Raio máximo da figura na altura y (unidades da figura) — usado pelos arames da oficina. */
export const figureRadiusAt = (y: number): number => {
  if (y > 6.7) return 0.5;
  if (y > 5.5 && y < 6.35) return HAND_X + 0.4;
  let r = ROBE_PROFILE[0][0];
  for (let i = 1; i < ROBE_PROFILE.length; i++) {
    const [r0, y0] = ROBE_PROFILE[i - 1];
    const [r1, y1] = ROBE_PROFILE[i];
    if (y <= y1) {
      const t = y1 > y0 ? clamp((y - y0) / (y1 - y0), 0, 1) : 1;
      r = r0 + (r1 - r0) * t;
      break;
    }
    r = r1;
  }
  return Math.max(r, y > 5.3 ? 1.36 : 0);
};

const robeGeometry = () => {
  const g = new THREE.LatheGeometry(ROBE_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 96);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const theta = Math.atan2(x, z);
    // dobras verticais: mais fortes na barra, sumindo nos ombros (16 dobras + variação irregular de 7)
    const w = Math.pow(clamp(1 - y / 6.3, 0, 1), 1.1);
    const f = 1 + w * (0.045 * Math.cos(theta * 16) + 0.014 * Math.cos(theta * 7 + 1.3));
    pos.setXYZ(i, x * f, y, z * f * ROBE_Z);
  }
  g.computeVertexNormals();
  g.rotateY(Math.PI); // a costura do torneado vai para as costas
  return g;
};

/** Gira uma geometria em torno do pescoço (inclinação da cabeça). */
const tiltHead = (g: THREE.BufferGeometry) => {
  g.translate(0, -HEAD_PIVOT_Y, 0);
  g.rotateX(HEAD_TILT);
  g.translate(0, HEAD_PIVOT_Y, 0);
  return g;
};

const headGeometry = () => {
  const neck = new THREE.CylinderGeometry(0.28, 0.33, 0.62, 32).translate(0, 6.95, 0);
  const cranium = new THREE.SphereGeometry(0.42, 40, 28).scale(0.95, 1.1, 1.0).translate(0, 7.53, 0.02);
  const hairCap = new THREE.SphereGeometry(0.435, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.44).translate(0, 7.555, -0.03);
  const hairBack = new THREE.CylinderGeometry(0.425, 0.38, 0.76, 32, 1, true, Math.PI * 0.55, Math.PI * 0.9).translate(0, 7.38, -0.03);
  const lockR = new THREE.CylinderGeometry(0.085, 0.06, 0.64, 16).translate(0.38, 7.24, -0.06);
  const lockL = new THREE.CylinderGeometry(0.085, 0.06, 0.64, 16).translate(-0.38, 7.24, -0.06);
  // barba: cunha para baixo, achatada, colada ao queixo
  const beard = new THREE.ConeGeometry(0.27, 0.52, 24).rotateX(Math.PI).scale(1.0, 1.0, 0.72).translate(0, 7.14, 0.16);
  const nose = new THREE.ConeGeometry(0.055, 0.2, 16).rotateX(Math.PI / 2 + 0.3).translate(0, 7.46, 0.41);
  const merged = mergeGeometries([neck, cranium, hairCap, hairBack, lockR, lockL, beard, nose]);
  return tiltHead(merged ?? cranium);
};

const crownGeometry = () => {
  const ring = new THREE.TorusGeometry(0.36, 0.035, 12, 48).rotateX(Math.PI / 2).translate(0, 7.9, 0);
  const spikes = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2;
    return new THREE.ConeGeometry(0.045, 0.15, 10).translate(Math.sin(a) * 0.36, 7.98, Math.cos(a) * 0.36);
  });
  const merged = mergeGeometries([ring, ...spikes]);
  return tiltHead(merged ?? ring);
};

const ARMS = { len: 6.3, h: 0.86, d: 0.66, y: 5.9 } as const;
const armsGeometry = () => new RoundedBoxGeometry(ARMS.len, ARMS.h, ARMS.d, 3, 0.2).translate(0, ARMS.y, 0);

const handGeometry = (side: 1 | -1) => {
  // mão = chata continuação da face superior do braço, caindo levemente para fora
  const palm = new RoundedBoxGeometry(0.84, 0.26, 0.9, 3, 0.09);
  palm.translate(HAND_X * side - 0.1 * side, ARMS.y + ARMS.h / 2 - 0.13, 0.02);
  palm.rotateZ(-0.1 * side);
  return palm;
};

const shouldersGeometry = () => new THREE.SphereGeometry(1, 40, 28).scale(1.3, 0.56, 0.96).translate(0, 6.05, 0);

/** Partes da figura (coordenadas locais já embutidas na geometria; pés em y=0). Exportadas para a oficina. */
export type Part = { key: string; geometry: THREE.BufferGeometry; position: [number, number, number] };
export const FIGURE_PARTS: Part[] = [
  { key: "robe", geometry: robeGeometry(), position: [0, 0, 0] },
  { key: "shoulders", geometry: shouldersGeometry(), position: [0, 0, 0] },
  { key: "arms", geometry: armsGeometry(), position: [0, 0, 0] },
  { key: "handR", geometry: handGeometry(1), position: [0, 0, 0] },
  { key: "handL", geometry: handGeometry(-1), position: [0, 0, 0] },
  { key: "head", geometry: headGeometry(), position: [0, 0, 0] },
  { key: "crown", geometry: crownGeometry(), position: [0, 0, 0] },
];

/** Pedestal (8 m): bloco arredondado, cornija e porta — também em superfície lisa. */
export const PEDESTAL_PARTS: THREE.BufferGeometry[] = [
  new RoundedBoxGeometry(3.0, 2.0, 3.0, 2, 0.08).translate(0, -1.1, 0),
  new RoundedBoxGeometry(3.24, 0.16, 3.24, 2, 0.05).translate(0, -0.08, 0),
  new RoundedBoxGeometry(3.3, 0.18, 3.3, 2, 0.05).translate(0, -2.0, 0),
];

/** Arestas calculadas UMA vez por peça (nunca por frame). */
const EDGES = new Map<THREE.BufferGeometry, THREE.EdgesGeometry>();
const edgesOf = (g: THREE.BufferGeometry) => {
  let e = EDGES.get(g);
  if (!e) {
    e = new THREE.EdgesGeometry(g, 48);
    EDGES.set(g, e);
  }
  return e;
};

// ------------------------------------------------------------------ silhueta translúcida (projeto)
export const GhostFigure: React.FC<{ opacity: number; scale: number }> = ({ opacity, scale }) => (
  <group position={[0, FEET_Y, 0]} scale={scale} visible={opacity > 0.002}>
    {FIGURE_PARTS.map((p) => (
      <group key={p.key} position={p.position}>
        <mesh geometry={p.geometry}>
          <meshBasicMaterial color={PALETTE.ghost} transparent opacity={opacity * 0.42} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
        <lineSegments geometry={edgesOf(p.geometry)}>
          <lineBasicMaterial color={PALETTE.ghost} transparent opacity={opacity * 0.95} depthWrite={false} />
        </lineSegments>
      </group>
    ))}
  </group>
);

// ------------------------------------------------------------------ material da casca (concreto cinza -> pedra-sabão, por altura)
const mosaicMaterial = (plane: THREE.Plane) => {
  const uniforms = {
    uCover: { value: 0 },
    uGlow: { value: 0 },
    uStone: { value: new THREE.Color(PALETTE.soapstone) },
    uConcrete: { value: new THREE.Color(PALETTE.concrete) },
    uYMin: { value: FEET_Y },
    uYMax: { value: FEET_Y + FIGURE_H },
  };
  // superfície lisa (sem flat shading), pedra-sabão acetinada
  const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.72, metalness: 0, clippingPlanes: [plane], clipShadows: true });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float hgt = clamp((vWorldPos.y - uYMin) / (uYMax - uYMin), 0.0, 1.0);
// mosaico de pastilhas triangulares (esquemático: ~30 cm aqui; na obra, 3 mm x 4 cm)
vec2 mp = vec2(vWorldPos.x + vWorldPos.z, vWorldPos.y) * 13.0;
vec2 cell = floor(mp);
vec2 f = fract(mp) - 0.5;
float diag = f.x + f.y;
float tri = step(0.0, diag);
float rnd = fract(sin(dot(cell + vec2(tri * 7.0, tri * 3.0), vec2(12.9898, 78.233))) * 43758.5453);
float edge = max(max(abs(f.x), abs(f.y)), abs(diag) * 0.7071);
float grout = smoothstep(0.42, 0.49, edge);
// veio suave da pedra
float vein = 0.5 + 0.5 * sin(vWorldPos.y * 9.0 + vWorldPos.x * 4.0 + vWorldPos.z * 6.0);
vec3 stone = uStone * (0.9 + 0.1 * rnd + 0.03 * vein);
stone = mix(stone, stone * 0.8, grout);
vec3 conc = uConcrete * (0.95 + 0.05 * rnd);
diffuseColor.rgb = mix(conc, stone, step(hgt, uCover));`,
      )
      // refletores acesos: a estátua INTEIRA fica iluminada (emissivo uniforme, um pouco mais forte na base, como
      // numa inundação de luz vinda de baixo) — cabeça, braços e mãos não ficam na sombra azul da noite
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uStone * uGlow * (0.9 - 0.25 * hgt) * vec3(1.0, 0.96, 0.88);");
  };
  mat.customProgramCacheKey = () => "mosaic-v4";
  return { mat, uniforms };
};

// ------------------------------------------------------------------ casca: cresce DE CIMA PARA BAIXO (cabeça primeiro)
const Shell: React.FC<{ build: number; cover: number; glow: number }> = ({ build, cover, glow }) => {
  // normal (0,1,0): mantém os pontos ACIMA do plano => a casca desce da cabeça (y=30,1) até os pés (y=22,1)
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -HEAD_TOP), []);
  const { mat, uniforms } = useMemo(() => mosaicMaterial(plane), [plane]);
  useLayoutEffect(() => {
    plane.constant = -(HEAD_TOP - FIGURE_H * clamp(build, 0, 1) + 0.02);
    uniforms.uCover.value = clamp(cover, 0, 1);
    uniforms.uGlow.value = clamp(glow, 0, 1);
  }, [build, cover, glow, plane, uniforms]);
  if (build <= 0.001) return null;
  return (
    <group position={[0, FEET_Y, 0]}>
      {FIGURE_PARTS.map((p) => (
        <mesh key={p.key} geometry={p.geometry} material={mat} castShadow receiveShadow />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ pedestal (base de 8 m)
const Pedestal: React.FC = () => (
  <group position={[0, FEET_Y, 0]}>
    {PEDESTAL_PARTS.map((g, i) => (
      <mesh key={i} geometry={g} castShadow receiveShadow>
        <meshStandardMaterial color={PALETTE.pedestal} roughness={0.8} metalness={0} />
      </mesh>
    ))}
    {/* porta na base (acesso ao interior) */}
    <mesh position={[0, -1.25, 1.51]}>
      <planeGeometry args={[0.5, 0.95]} />
      <meshStandardMaterial color="#2a2d33" {...MATTE} />
    </mesh>
  </group>
);

// ------------------------------------------------------------------ esqueleto: fundação + coluna (as lajes e vigas vivem em Interior.tsx)
const Skeleton: React.FC<{ anchor: number; spine: number }> = ({ anchor, spine }) => (
  <group>
    <mesh position={[0, 19.55, 0]} scale={Math.max(0.001, anchor)} castShadow>
      <boxGeometry args={[1.9, 1.5, 1.9]} />
      <meshStandardMaterial color={PALETTE.concreteDark} {...MATTE} />
    </mesh>
    <group position={[0, 20, 0]}>
      <mesh position={[0, 4.3, 0]} scale={[1, Math.max(0.001, spine), 1]} castShadow>
        <boxGeometry args={[0.7, 8.6, 0.7]} />
        <meshStandardMaterial color={PALETTE.concreteDark} {...MATTE} />
      </mesh>
    </group>
  </group>
);

// ------------------------------------------------------------------ composição: lê trilhas + visibilidade por cena
export const Statue: React.FC = () => {
  const frame = useCurrentFrame();
  const ghostOpacity = track("ghost.opacity", frame);
  const ghostScale = track("ghost.scale", frame);
  const anchor = track("skeleton.anchor", frame);
  const spine = track("skeleton.spine", frame);
  const build = track("shell.build", frame);
  const cover = track("mosaic.cover", frame);
  const glow = Math.max(track("final.glow", frame), track("lights.on", frame));
  const showSkeleton = isVisible("skeleton", frame) && (anchor > 0.001 || spine > 0.001) && build < 0.999;
  const pedestalVisible = ghostOpacity > 0.02 || anchor > 0.001 || build > 0.001 || isVisible("headMold", frame);

  return (
    <group>
      {pedestalVisible ? <Pedestal /> : null}
      {isVisible("ghost", frame) ? <GhostFigure opacity={ghostOpacity} scale={ghostScale} /> : null}
      {showSkeleton ? <Skeleton anchor={anchor} spine={spine} /> : null}
      {isVisible("shell", frame) ? <Shell build={build} cover={cover} glow={glow} /> : null}
    </group>
  );
};

/** Liga o recorte local por material (casca crescendo) no renderer. */
export const EnableLocalClipping: React.FC = () => {
  const gl = useThree((st) => st.gl);
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);
  return null;
};
