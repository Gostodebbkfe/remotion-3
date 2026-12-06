import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { isVisible, track } from "../data/scenes";
import { MATTE, METAL, PALETTE } from "../theme";
import { clamp } from "../utils/animation";

// A estátua em todas as fases, sempre no mesmo lugar (pés em y = 22,1, topo da cabeça em y = 30,1):
// silhueta-projeto (cruz, globo, coração) → silhueta de braços abertos → esqueleto de concreto armado →
// moldes de gesso (cabeça e mãos) → casca de concreto crescendo → mosaico de pedra-sabão subindo →
// para-raios, alpinistas e lasca durante a tempestade. Tudo lê trilhas no frame GLOBAL.

export const FEET_Y = 22.1;
const FIGURE_H = 8.0;
export const SHOULDER_Y = FEET_Y + 5.9; // braços
export const HAND_X = 3.55;
export const HEAD_Y = FEET_Y + 7.5;

/** Partes da figura (coordenadas locais, pés em y=0). `original` acrescenta cruz, globo e coração. */
type Part = { key: string; geometry: THREE.BufferGeometry; position: [number, number, number]; rotation?: [number, number, number] };
const PARTS: Part[] = [
  { key: "robe", geometry: new THREE.CylinderGeometry(1.0, 1.6, 6.0, 8), position: [0, 3.0, 0] },
  { key: "shoulders", geometry: new THREE.BoxGeometry(2.6, 1.1, 1.0), position: [0, 6.45, 0] },
  { key: "arms", geometry: new THREE.BoxGeometry(7.5, 0.6, 0.5), position: [0, 5.9, 0] },
  { key: "handR", geometry: new THREE.BoxGeometry(0.45, 0.95, 0.35), position: [HAND_X, 5.1, 0] },
  { key: "handL", geometry: new THREE.BoxGeometry(0.45, 0.95, 0.35), position: [-HAND_X, 5.1, 0] },
  { key: "head", geometry: new THREE.BoxGeometry(0.85, 1.0, 0.8), position: [0, 7.5, 0] },
  { key: "crown", geometry: new THREE.BoxGeometry(0.95, 0.3, 0.9), position: [0, 7.85, 0] },
];
const ORIGINAL_PARTS: Part[] = [
  { key: "crossV", geometry: new THREE.BoxGeometry(0.1, 1.5, 0.1), position: [HAND_X, 6.55, 0] },
  { key: "crossH", geometry: new THREE.BoxGeometry(0.7, 0.1, 0.1), position: [HAND_X, 6.9, 0] },
  { key: "globe", geometry: new THREE.SphereGeometry(0.5, 10, 8), position: [-HAND_X, 5.55, 0] },
  { key: "heart", geometry: new THREE.SphereGeometry(0.22, 8, 6), position: [0, 6.0, 0.6] },
];

/** Arestas calculadas UMA vez por peça (nunca por frame). */
const EDGES = new Map<THREE.BufferGeometry, THREE.EdgesGeometry>();
const edgesOf = (g: THREE.BufferGeometry) => {
  let e = EDGES.get(g);
  if (!e) {
    e = new THREE.EdgesGeometry(g, 24);
    EDGES.set(g, e);
  }
  return e;
};

// ------------------------------------------------------------------ silhueta translúcida (projeto / braços abertos)
const GhostFigure: React.FC<{ opacity: number; scale: number; detail?: number; original?: boolean }> = ({ opacity, scale, detail = 1, original = false }) => {
  const parts = original ? [...PARTS, ...ORIGINAL_PARTS] : PARTS;
  return (
    <group position={[0, FEET_Y, 0]} scale={scale} visible={opacity > 0.002}>
      {parts.map((p) => {
        const d = original && ORIGINAL_PARTS.includes(p) ? detail : 1;
        return (
          <group key={p.key} position={p.position} scale={d}>
            <mesh geometry={p.geometry}>
              <meshBasicMaterial color={PALETTE.ghost} transparent opacity={opacity * 0.42} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
            <lineSegments geometry={edgesOf(p.geometry)}>
              <lineBasicMaterial color={PALETTE.ghost} transparent opacity={opacity * 0.95} depthWrite={false} />
            </lineSegments>
          </group>
        );
      })}
    </group>
  );
};

// ------------------------------------------------------------------ material do mosaico (concreto cinza -> pedra-sabão, por altura)
const mosaicMaterial = (plane: THREE.Plane) => {
  const uniforms = {
    uCover: { value: 0 },
    uGlow: { value: 0 },
    uStone: { value: new THREE.Color(PALETTE.soapstone) },
    uConcrete: { value: new THREE.Color(PALETTE.concrete) },
    uYMin: { value: FEET_Y },
    uYMax: { value: FEET_Y + FIGURE_H },
  };
  const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.82, metalness: 0, flatShading: true, clippingPlanes: [plane], clipShadows: true });
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorldPos;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vWorldPos;
uniform float uCover; uniform float uGlow; uniform vec3 uStone; uniform vec3 uConcrete; uniform float uYMin; uniform float uYMax;
float hash21(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
float hgt = clamp((vWorldPos.y - uYMin) / (uYMax - uYMin), 0.0, 1.0);
vec2 mp = vec2(vWorldPos.x + vWorldPos.z, vWorldPos.y) * 8.5;   // coordenada "desenrolada" da superfície
vec2 cell = floor(mp);
vec2 f = fract(mp) - 0.5;
float diag = f.x + f.y;                                            // divide a célula em 2 triângulos
float tri = step(0.0, diag);
float rnd = hash21(cell + vec2(tri * 7.0, tri * 3.0));
float edge = max(max(abs(f.x), abs(f.y)), abs(diag) * 0.7071);
float grout = smoothstep(0.40, 0.47, edge);                       // juntas escuras entre as pastilhas
vec3 stone = uStone * (0.86 + 0.14 * rnd);
stone = mix(stone, stone * 0.62, grout);
vec3 conc = uConcrete * (0.95 + 0.05 * rnd);
diffuseColor.rgb = mix(conc, stone, step(hgt, uCover));`,
      )
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uStone * uGlow * 0.5;");
  };
  mat.customProgramCacheKey = () => "mosaic-v1";
  return { mat, uniforms };
};

// ------------------------------------------------------------------ casca de concreto + mosaico
const Shell: React.FC<{ build: number; cover: number; glow: number }> = ({ build, cover, glow }) => {
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), FEET_Y), []);
  const { mat, uniforms } = useMemo(() => mosaicMaterial(plane), [plane]);
  useLayoutEffect(() => {
    plane.constant = FEET_Y + FIGURE_H * clamp(build, 0, 1) + 0.02;
    uniforms.uCover.value = clamp(cover, 0, 1);
    uniforms.uGlow.value = clamp(glow, 0, 1);
  }, [build, cover, glow, plane, uniforms]);
  if (build <= 0.001) return null;
  return (
    <group position={[0, FEET_Y, 0]}>
      {PARTS.map((p) => (
        <mesh key={p.key} geometry={p.geometry} position={p.position} material={mat} castShadow receiveShadow />
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ esqueleto de concreto armado
const Skeleton: React.FC<{ anchor: number; spine: number; arms: number }> = ({ anchor, spine, arms }) => {
  const floors = [3.6, 5.9, 7.4];
  return (
    <group>
      {/* fundação fincada na rocha (visível no corte) */}
      <mesh position={[0, 19.55, 0]} scale={anchor} castShadow>
        <boxGeometry args={[1.9, 1.5, 1.9]} />
        <meshStandardMaterial color={PALETTE.concreteDark} {...MATTE} />
      </mesh>
      {/* coluna: base em y=20 (rocha), cresce até a cabeça (y≈28,6) */}
      <group position={[0, 20, 0]}>
        <mesh position={[0, 4.3, 0]} scale={[1, Math.max(0.001, spine), 1]} castShadow>
          <boxGeometry args={[0.8, 8.6, 0.8]} />
          <meshStandardMaterial color={PALETTE.concreteDark} {...MATTE} />
        </mesh>
        {/* lajes internas: aparecem quando a coluna as alcança */}
        {floors.map((y, i) =>
          spine * 8.6 > y + 0.3 ? (
            <mesh key={i} position={[0, y, 0]} castShadow>
              <boxGeometry args={[2.3, 0.14, 0.95]} />
              <meshStandardMaterial color={PALETTE.rebar} {...MATTE} />
            </mesh>
          ) : null,
        )}
      </group>
      {/* vigas dos braços, estendendo-se para os dois lados */}
      {[1, -1].map((side) => (
        <group key={side} position={[side * 0.4, 28.0, 0]} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
          <mesh position={[1.65, 0, 0]} scale={[Math.max(0.001, arms), 1, 1]} castShadow>
            <boxGeometry args={[3.3, 0.45, 0.45]} />
            <meshStandardMaterial color={PALETTE.concreteDark} {...MATTE} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

// ------------------------------------------------------------------ moldes de gesso + guindaste
const HEAD_TARGET = new THREE.Vector3(0, HEAD_Y + 0.2, 0);
const HAND_TARGETS = [new THREE.Vector3(HAND_X, FEET_Y + 5.2, 0), new THREE.Vector3(-HAND_X, FEET_Y + 5.2, 0)];
const JIB_TIP = new THREE.Vector3(0.2, 31.2, 0.6);
const MAST_BASE = new THREE.Vector3(2.6, 20, 3.3);

const moldPath = (from: THREE.Vector3, to: THREE.Vector3) =>
  new THREE.CatmullRomCurve3([from, from.clone().add(new THREE.Vector3(0, 2.6, 0)), to.clone().add(new THREE.Vector3(0, 1.6, 0)), to], false, "catmullrom", 0.4);

const Mold: React.FC<{ path: THREE.CatmullRomCurve3; lift: number; place: number; fade: number; geometry: THREE.BufferGeometry; cableFrom?: THREE.Vector3 }> = ({ path, lift, place, fade, geometry, cableFrom }) => {
  const ref = useRef<THREE.Group>(null);
  const cable = useRef<THREE.Mesh>(null);
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    const p = path.getPoint(clamp(lift, 0, 1));
    g.position.copy(p);
    const sc = 0.85 + 0.15 * place;
    g.scale.setScalar(sc);
    if (cable.current && cableFrom) {
      const dir = p.clone().sub(cableFrom);
      const len = Math.max(0.01, dir.length());
      cable.current.position.copy(cableFrom).addScaledVector(dir, 0.5);
      cable.current.scale.set(1, len, 1);
      cable.current.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    }
  }, [lift, place, path, cableFrom]);
  if (fade <= 0.002) return null;
  return (
    <group>
      {cableFrom ? (
        <mesh ref={cable}>
          <cylinderGeometry args={[0.018, 0.018, 1, 5]} />
          <meshStandardMaterial color="#2a2a2a" transparent opacity={fade} />
        </mesh>
      ) : null}
      <group ref={ref}>
        <mesh geometry={geometry} castShadow>
          <meshStandardMaterial color={PALETTE.plaster} transparent opacity={fade} {...MATTE} />
        </mesh>
      </group>
    </group>
  );
};

const Molds: React.FC<{ lift: number; place: number; fade: number }> = ({ lift, place, fade }) => {
  const headPath = useMemo(() => moldPath(new THREE.Vector3(1.3, 20.55, 2.35), HEAD_TARGET), []);
  const handA = useMemo(() => moldPath(new THREE.Vector3(0.85, 20.2, 2.6), HAND_TARGETS[0]), []);
  const handB = useMemo(() => moldPath(new THREE.Vector3(1.8, 20.2, 2.1), HAND_TARGETS[1]), []);
  const headGeo = useMemo(() => new THREE.BoxGeometry(0.95, 1.1, 0.9), []);
  const handGeo = useMemo(() => new THREE.BoxGeometry(0.5, 1.05, 0.4), []);
  return (
    <group>
      {/* guindaste de obra */}
      <mesh position={[MAST_BASE.x, MAST_BASE.y + 5.6, MAST_BASE.z]} castShadow>
        <boxGeometry args={[0.14, 11.2, 0.14]} />
        <meshStandardMaterial color="#d9a21b" {...MATTE} />
      </mesh>
      <mesh position={[1.4, 31.1, 1.95]} rotation={[0, Math.atan2(2.4, 2.7), 0]} castShadow>
        <boxGeometry args={[3.7, 0.12, 0.12]} />
        <meshStandardMaterial color="#d9a21b" {...MATTE} />
      </mesh>
      <mesh position={[MAST_BASE.x, MAST_BASE.y + 9.0, MAST_BASE.z]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[0.1, 3.2, 0.1]} />
        <meshStandardMaterial color="#d9a21b" {...MATTE} />
      </mesh>
      <Mold path={headPath} lift={lift} place={place} fade={fade} geometry={headGeo} cableFrom={JIB_TIP} />
      <Mold path={handA} lift={Math.max(0, lift - 0.08) / 0.92} place={place} fade={fade} geometry={handGeo} />
      <Mold path={handB} lift={Math.max(0, lift - 0.16) / 0.84} place={place} fade={fade} geometry={handGeo} />
    </group>
  );
};

// ------------------------------------------------------------------ para-raios, alpinistas, lasca
const Rods: React.FC<{ install: number; glow: number }> = ({ install, glow }) => {
  const rodMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.metal, emissive: PALETTE.bolt, emissiveIntensity: 0, ...METAL }), []);
  useLayoutEffect(() => {
    rodMat.emissiveIntensity = glow * 1.6;
  }, [glow, rodMat]);
  if (install <= 0.001) return null;
  return (
    <group>
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.4, 30.05 + 0.22 * install, Math.sin(a) * 0.38]} scale={[1, install, 1]} castShadow material={rodMat}>
            <cylinderGeometry args={[0.035, 0.035, 0.44, 6]} />
          </mesh>
        );
      })}
      {[1, -1].map((side) => (
        <mesh key={side} position={[side * HAND_X, FEET_Y + 4.6 - 0.15 * install, 0]} scale={[1, install, 1]} material={rodMat}>
          <cylinderGeometry args={[0.03, 0.03, 0.32, 6]} />
        </mesh>
      ))}
    </group>
  );
};

const Alpinists: React.FC<{ descend: number; frame: number }> = ({ descend, frame }) => {
  if (descend <= 0.001) return null;
  const specs = [
    { x: 2.3, z: 0.32, len: 1.5, phase: 0 },
    { x: 2.75, z: -0.25, len: 1.1, phase: 2.1 },
  ];
  return (
    <group>
      {specs.map((s, i) => {
        const drop = s.len * descend;
        const sway = Math.sin(frame / 9 + s.phase) * 0.04 * descend;
        const top = SHOULDER_Y - 0.3;
        const y = top - drop;
        return (
          <group key={i}>
            <mesh position={[s.x + sway / 2, top - drop / 2, s.z]} rotation={[0, 0, -sway / Math.max(drop, 0.01)]}>
              <cylinderGeometry args={[0.012, 0.012, Math.max(0.02, drop), 4]} />
              <meshStandardMaterial color="#e8e2d0" />
            </mesh>
            <mesh position={[s.x + sway, y - 0.14, s.z]} castShadow>
              <boxGeometry args={[0.14, 0.26, 0.1]} />
              <meshStandardMaterial color={PALETTE.alpinist} {...MATTE} />
            </mesh>
            <mesh position={[s.x + sway, y + 0.05, s.z]}>
              <sphereGeometry args={[0.065, 6, 5]} />
              <meshStandardMaterial color="#f3d9b8" {...MATTE} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const chipGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.07, 0, 0), new THREE.Vector3(0.07, 0, 0), new THREE.Vector3(0, 0.12, 0)]);
chipGeo.computeVertexNormals();
const Chip: React.FC<{ fall: number }> = ({ fall }) => {
  if (fall <= 0.001 || fall >= 0.999) return null;
  const t = fall * 1.4;
  const x = HAND_X + 0.1 + 1.6 * fall;
  const y = FEET_Y + 4.55 - 4.9 * t * t;
  return (
    <mesh geometry={chipGeo} position={[x, y, 0.1]} rotation={[0.4, fall * 6, fall * 4]}>
      <meshStandardMaterial color={PALETTE.soapstone} side={THREE.DoubleSide} {...MATTE} />
    </mesh>
  );
};

// ------------------------------------------------------------------ composição: lê trilhas + visibilidade por cena
export const Statue: React.FC = () => {
  const frame = useCurrentFrame();
  const ghostOpacity = track("ghost.opacity", frame);
  const ghostScale = track("ghost.scale", frame);
  const originalOpacity = track("ghostOriginal.opacity", frame);
  const originalDetail = track("ghostOriginal.detail", frame);
  const skeleton = {
    anchor: track("skeleton.anchor", frame),
    spine: track("skeleton.spine", frame),
    arms: track("skeleton.arms", frame),
  };
  const build = track("shell.build", frame);
  const cover = track("mosaic.cover", frame);
  const glow = track("mosaic.glow", frame);
  const finalGlow = track("final.glow", frame);
  const showSkeleton = isVisible("skeleton", frame) && (skeleton.anchor > 0.001 || skeleton.spine > 0.001) && build < 0.999;
  const pedestalVisible = ghostOpacity > 0.02 || originalOpacity > 0.02 || skeleton.anchor > 0.001 || build > 0.001;

  return (
    <group>
      {/* pedestal (8 m) — só existe quando há algo em cima (silhueta, esqueleto ou casca) */}
      {pedestalVisible ? (
        <mesh position={[0, FEET_Y - 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 2.1, 3.0]} />
          <meshStandardMaterial color={PALETTE.pedestal} {...MATTE} />
        </mesh>
      ) : null}
      {isVisible("ghostOriginal", frame) ? <GhostFigure opacity={originalOpacity} scale={1} detail={originalDetail} original /> : null}
      {isVisible("ghost", frame) ? <GhostFigure opacity={ghostOpacity} scale={ghostScale} /> : null}
      {showSkeleton ? <Skeleton {...skeleton} /> : null}
      {isVisible("molds", frame) ? (
        <Molds lift={track("molds.lift", frame)} place={track("molds.place", frame)} fade={1 - clamp((build - 0.8) / 0.14, 0, 1)} />
      ) : null}
      {isVisible("shell", frame) ? <Shell build={build} cover={cover} glow={Math.max(glow, finalGlow * 0.7)} /> : null}
      {isVisible("rods", frame) ? <Rods install={track("rods.install", frame)} glow={track("rods.glow", frame)} /> : null}
      {isVisible("alpinists", frame) ? <Alpinists descend={track("alpinists.descend", frame)} frame={frame} /> : null}
      {isVisible("chip", frame) ? <Chip fall={track("chip.fall", frame)} /> : null}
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
