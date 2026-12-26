import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { PALETTE } from "../theme";
import { clamp } from "../timeline";

export type V3 = [number, number, number];
export type GroupProps = ThreeElements["group"];
export type Anchor = "center" | "top" | "bottom";

// Degradê de 3 degraus (sombra escura, meio-tom, luz): é o que dá o aspecto cel-shading.
const toneMap = new THREE.DataTexture(new Uint8Array([96, 172, 255]), 3, 1, THREE.RedFormat);
toneMap.minFilter = THREE.NearestFilter;
toneMap.magFilter = THREE.NearestFilter;
toneMap.needsUpdate = true;

const matCache = new Map<string, THREE.MeshToonMaterial>();
export function toon(color: string, opacity = 1): THREE.MeshToonMaterial {
  const key = `${color}|${opacity}`;
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshToonMaterial({
      color,
      gradientMap: toneMap,
      transparent: opacity < 1,
      opacity,
    });
    matCache.set(key, m);
  }
  return m;
}

// Contorno: casca invertida (BackSide) com cor escura, ampliada um pouco.
const outlineMat = new THREE.MeshBasicMaterial({ color: PALETTE.outline, side: THREE.BackSide });

const geoCache = new Map<string, THREE.BufferGeometry>();
function cachedGeo(key: string, make: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let g = geoCache.get(key);
  if (!g) {
    g = make();
    // Normais por face: sem isso o cone de 4 lados ficaria "suavizado" e perderia o aspecto low poly.
    g = g.toNonIndexed();
    g.computeVertexNormals();
    geoCache.set(key, g);
  }
  return g;
}

function anchorY(g: THREE.BufferGeometry, h: number, anchor: Anchor) {
  if (anchor === "top") g.translate(0, -h / 2, 0);
  if (anchor === "bottom") g.translate(0, h / 2, 0);
}

export function boxGeo(w: number, h: number, d: number, anchor: Anchor = "center") {
  return cachedGeo(`box:${w}:${h}:${d}:${anchor}`, () => {
    const g = new THREE.BoxGeometry(w, h, d);
    anchorY(g, h, anchor);
    return g;
  });
}

/** Cone com base em y = 0. `seg = 4` vira pirâmide de base quadrada. */
export function coneGeo(r: number, h: number, seg = 4) {
  return cachedGeo(`cone:${r}:${h}:${seg}`, () => {
    const g = new THREE.ConeGeometry(r, h, seg, 1);
    g.translate(0, h / 2, 0);
    return g;
  });
}

export function cylGeo(rTop: number, rBottom: number, h: number, seg = 6) {
  return cachedGeo(`cyl:${rTop}:${rBottom}:${h}:${seg}`, () => {
    const g = new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1);
    g.translate(0, h / 2, 0);
    return g;
  });
}

export function icoGeo(r: number, detail = 0) {
  return cachedGeo(`ico:${r}:${detail}`, () => new THREE.IcosahedronGeometry(r, detail));
}

/** Peça com contorno: malha de cor toon + casca escura por trás. */
export function Part({
  geo,
  color,
  outline = 0.035,
  opacity = 1,
  ...rest
}: { geo: THREE.BufferGeometry; color: string; outline?: number; opacity?: number } & GroupProps) {
  return (
    <group {...rest}>
      <mesh geometry={geo} material={toon(color, opacity)} castShadow receiveShadow />
      {outline > 0 && opacity >= 1 && (
        <mesh geometry={geo} material={outlineMat} scale={1 + outline} />
      )}
    </group>
  );
}

/** Segmento retangular entre dois pontos (rampas, cordas, trilhas). */
export function Segment({
  a,
  b,
  width = 0.5,
  thick = 0.12,
  color,
  outline = 0.03,
}: { a: V3; b: V3; width?: number; thick?: number; color: string; outline?: number }) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(1, 0, 0),
    d.clone().normalize(),
  );
  const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return (
    <Part
      geo={boxGeo(len, thick, width)}
      color={color}
      outline={outline}
      position={mid}
      quaternion={q}
    />
  );
}

export function Path({ pts, color = PALETTE.rampClay, width = 0.7 }: { pts: V3[]; color?: string; width?: number }) {
  return (
    <>
      {pts.slice(0, -1).map((p, i) => (
        <Segment key={i} a={p} b={pts[i + 1]} width={width} thick={0.12} color={color} />
      ))}
    </>
  );
}

/** Ponto a uma fração u (0..1) do comprimento de uma polilinha. */
export function alongPath(pts: V3[], u: number): V3 {
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    lens.push(l);
    total += l;
  }
  let target = clamp(u) * total;
  for (let i = 0; i < lens.length; i++) {
    if (target <= lens[i] || i === lens.length - 1) {
      const p = lens[i] === 0 ? 0 : clamp(target / lens[i]);
      const a = pts[i];
      const b = pts[i + 1];
      return [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p, a[2] + (b[2] - a[2]) * p];
    }
    target -= lens[i];
  }
  return pts[pts.length - 1];
}
