import { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { isVisible, track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";
import { FIGURE_PARTS, HEAD_Y } from "./Statue";

// A cabeça de gesso (3,75 m ≈ 1 u3d) da cena 3: JÁ está sobre as caixas numeradas quando a câmera chega
// à estação (sob a ficha de localização — nada "surge" no meio da fala), é uma CABEÇA (a mesma geometria
// lisa da estátua, em gesso: cabelo, barba, nariz e coroa), treme ("não subia inteira"), se parte em
// 50 blocos numerados e é remontada no topo da coluna — onde volta a ser a cabeça lisa.
// A cabeça montada fica lá (gesso) até a casca de concreto cobri-la na cena 6.

const NX = 5;
const NY = 5;
const NZ = 2;
export const BLOCKS = NX * NY * NZ;
/** Volume da cabeça (u3d) em que os 50 blocos começam, antes de se espalharem. */
const HEAD_SIZE: [number, number, number] = [0.85, 1.0, 0.8];
export const HEAD_CENTER: [number, number, number] = [0, HEAD_Y, 0];
/** Centro da cabeça inteira sobre a pilha de caixas, na estação do topo. */
export const STATION_HEAD: [number, number, number] = [1.45, 20.78, 2.35];
/** A cabeça de gesso é a cabeça da estátua em escala 0,78 (≈ 1,1 u3d do pescoço à coroa). */
const HEAD_SCALE = 0.78;
/** Altura do centro da cabeça na figura (unidades da figura: pés em 0). */
const HEAD_PIVOT = 7.5;

const ease = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

export const blockLocal = (i: number): [number, number, number] => {
  const ix = i % NX;
  const iy = Math.floor(i / NX) % NY;
  const iz = Math.floor(i / (NX * NY));
  return [((ix - (NX - 1) / 2) * HEAD_SIZE[0]) / NX, ((iy - (NY - 1) / 2) * HEAD_SIZE[1]) / NY, ((iz - (NZ - 1) / 2) * HEAD_SIZE[2]) / NZ];
};

type Scatter = { dir: [number, number, number]; dist: number; rot: [number, number, number] };
const SCATTER: Scatter[] = Array.from({ length: BLOCKS }, (_, i) => {
  const v = new THREE.Vector3(rand(`hx-${i}`) - 0.5, rand(`hy-${i}`) - 0.15, rand(`hz-${i}`) - 0.5).normalize();
  return {
    dir: [v.x, v.y, v.z],
    dist: 0.55 + 0.75 * rand(`hd-${i}`),
    rot: [(rand(`rx-${i}`) - 0.5) * 1.4, (rand(`ry-${i}`) - 0.5) * 1.4, (rand(`rz-${i}`) - 0.5) * 1.4],
  };
});

/** Posição/rotação do bloco `i` para os valores das trilhas split (0→1) e assemble (0→1). */
export const blockState = (i: number, split: number, assemble: number) => {
  const local = blockLocal(i);
  const s = ease(split);
  const a = clamp(assemble, 0, 1);
  const e = ease(clamp(a * 1.35 - (i / BLOCKS) * 0.35, 0, 1));
  const sc = SCATTER[i];
  const station: [number, number, number] = [STATION_HEAD[0] + local[0], STATION_HEAD[1] + local[1], STATION_HEAD[2] + local[2]];
  const scattered: [number, number, number] = [
    STATION_HEAD[0] + local[0] * 1.5 + sc.dir[0] * sc.dist,
    STATION_HEAD[1] + local[1] * 1.5 + sc.dir[1] * sc.dist + 0.25,
    STATION_HEAD[2] + local[2] * 1.5 + sc.dir[2] * sc.dist,
  ];
  const final: [number, number, number] = [HEAD_CENTER[0] + local[0], HEAD_CENTER[1] + local[1], HEAD_CENTER[2] + local[2]];
  const mid: [number, number, number] = [THREE.MathUtils.lerp(station[0], scattered[0], s), THREE.MathUtils.lerp(station[1], scattered[1], s), THREE.MathUtils.lerp(station[2], scattered[2], s)];
  const arc = Math.sin(Math.PI * e) * 1.2;
  const pos: [number, number, number] = [THREE.MathUtils.lerp(mid[0], final[0], e), THREE.MathUtils.lerp(mid[1], final[1], e) + arc, THREE.MathUtils.lerp(mid[2], final[2], e)];
  const rot: [number, number, number] = [sc.rot[0] * s * (1 - e), sc.rot[1] * s * (1 - e), sc.rot[2] * s * (1 - e)];
  return { pos, rot, fly: e };
};

const blockGeo = new THREE.BoxGeometry((HEAD_SIZE[0] / NX) * 0.96, (HEAD_SIZE[1] / NY) * 0.96, (HEAD_SIZE[2] / NZ) * 0.96);
const CRATES: { p: [number, number, number]; s: [number, number, number] }[] = [
  { p: [1.45, 20.05, 2.35], s: [0.95, 0.5, 0.75] },
  { p: [2.15, 20.08, 2.0], s: [0.4, 0.36, 0.4] },
  { p: [0.8, 20.05, 2.85], s: [0.46, 0.3, 0.36] },
  { p: [2.0, 20.42, 2.1], s: [0.3, 0.26, 0.3] },
];

/** Cabeça lisa (geometria da estátua) centrada em `center`, com a inclinação da cabeça da estátua. */
const HeadCore: React.FC<{ center: [number, number, number]; geometry: THREE.BufferGeometry[]; material: THREE.Material; tilt?: number; lift?: number }> = ({ center, geometry, material, tilt = 0, lift = 0 }) => (
  <group position={[center[0], center[1] + lift - HEAD_PIVOT * HEAD_SCALE, center[2]]} rotation={[0, 0, tilt]} scale={HEAD_SCALE}>
    {geometry.map((g, i) => (
      <mesh key={i} geometry={g} material={material} castShadow />
    ))}
  </group>
);

export const HeadPieces: React.FC = () => {
  const frame = useCurrentFrame();
  const appear = track("head.appear", frame);
  const slide = track("head.slide", frame);
  const split = track("head.split", frame);
  const assemble = track("head.assemble", frame);
  const build = track("shell.build", frame);
  const plaster = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.plaster, transparent: true, ...MATTE }), []);
  const plasterTop = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.plaster, transparent: true, ...MATTE }), []);
  const plasterBlocks = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.plaster, transparent: true, ...MATTE }), []);
  const crate = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.crate, transparent: true, ...MATTE }), []);
  const headGeo = useMemo(() => FIGURE_PARTS.filter((p) => p.key === "head" || p.key === "crown").map((p) => p.geometry), []);
  const covered = 1 - clamp((build - 0.02) / 0.08, 0, 1); // a casca de concreto cobre a cabeça na cena 6
  const shown = clamp(appear * 1.5, 0, 1) * covered;
  // cabeça lisa na estação: some enquanto se parte em blocos; no topo: aparece quando os blocos convergem
  const s = ease(clamp(split, 0, 1));
  const a = clamp(assemble, 0, 1);
  const coreStation = shown * (1 - ease(clamp(s * 1.5, 0, 1)));
  const coreTop = shown * clamp((a - 0.78) / 0.2, 0, 1);
  const blocksO = shown * clamp(s * 1.6 - 0.3, 0, 1) * (1 - clamp((a - 0.78) / 0.2, 0, 1));
  const wobble = Math.sin(Math.PI * clamp(slide, 0, 1));
  const tilt = 0.16 * Math.sin(2 * Math.PI * clamp(slide, 0, 1)) * (1 - split);
  const liftY = 0.24 * wobble * (1 - split);
  useLayoutEffect(() => {
    plaster.opacity = coreStation;
    plasterTop.opacity = coreTop;
    plasterBlocks.opacity = blocksO;
    crate.opacity = shown;
  }, [coreStation, coreTop, blocksO, shown, plaster, plasterTop, plasterBlocks, crate]);
  if (!isVisible("headMold", frame) || shown <= 0.002) return null;
  const sc = 0.55 + 0.45 * clamp(appear, 0, 1);
  return (
    <group>
      {CRATES.map((c, i) => (
        <mesh key={i} position={c.p} material={crate} castShadow>
          <boxGeometry args={c.s} />
        </mesh>
      ))}
      {coreStation > 0.002 ? <HeadCore center={STATION_HEAD} geometry={headGeo} material={plaster} tilt={tilt} lift={liftY} /> : null}
      {coreTop > 0.002 ? <HeadCore center={HEAD_CENTER} geometry={headGeo} material={plasterTop} /> : null}
      {blocksO > 0.002
        ? Array.from({ length: BLOCKS }, (_, i) => {
            const st = blockState(i, split, assemble);
            return (
              <mesh
                key={i}
                geometry={blockGeo}
                material={plasterBlocks}
                position={[st.pos[0], st.pos[1] + liftY * (1 - st.fly), st.pos[2]]}
                rotation={[st.rot[0], st.rot[1], st.rot[2] + tilt]}
                scale={sc}
                castShadow
              />
            );
          })
        : null}
    </group>
  );
};
