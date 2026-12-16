// Utilitários instanciados: malhas repetidas (vãos da fachada, colunas, mastros, cordas, entulho, plateia) em 1 draw call cada.
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Vec3 } from "../utils/animation";

/** `q` = quaternion [x, y, z, w] opcional (substitui `r`; útil para "giro primeiro, inclinação depois"). */
export type Instance = { p: Vec3; r?: Vec3; q?: [number, number, number, number]; s?: Vec3 | number; c?: string };

/** Malha instanciada: `items` são recompostos a cada mudança (matrizes + cores). count = items.length (>= 1). */
export const Instanced: React.FC<{
  items: Instance[];
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  color?: string | null;
  shadow?: boolean;
}> = ({ items, geometry, material, color, shadow }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = Math.max(1, items.length);
  const colors = useMemo(() => (color === null ? items.map((it) => it.c ?? "#ffffff") : null), [items, color]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      d.position.set(it.p[0], it.p[1], it.p[2]);
      if (it.q) d.quaternion.set(it.q[0], it.q[1], it.q[2], it.q[3]);
      else d.rotation.set(...(it.r ?? [0, 0, 0]));
      if (typeof it.s === "number") d.scale.setScalar(it.s);
      else if (it.s) d.scale.set(it.s[0], it.s[1], it.s[2]);
      else d.scale.set(1, 1, 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      if (colors) m.setColorAt(i, col.set(colors[i]));
    }
    m.count = items.length;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }); // sem deps: reaplica matrizes/cores a cada frame (stale de mount no renderMedia — review v6.3)
  return <instancedMesh ref={ref} args={[geometry, material, n]} castShadow={shadow} receiveShadow={shadow} frustumCulled={false} />;
};

/** Matriz de um segmento (cilindro unitário r=1, h=1, ao longo de y) entre dois pontos; `r` = raio em metros. */
export const segment = (a: Vec3, b: Vec3, r = 0.1): Instance => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.max(1e-4, Math.hypot(dx, dy, dz));
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
  const e = new THREE.Euler().setFromQuaternion(q);
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: [e.x, e.y, e.z], s: [r, len, r] };
};

export const UNIT_CYLINDER = new THREE.CylinderGeometry(1, 1, 1, 6, 1);
export const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);
export const UNIT_CONE = new THREE.ConeGeometry(1, 1, 6);
export const UNIT_SPHERE = new THREE.SphereGeometry(1, 8, 6);
/** Pirâmide de base quadrada alinhada aos eixos (meia-lado = 0,707), base em y = 0, ápice em y = 1: telhados de 4 águas, frontões. */
export const PYRAMID = new THREE.ConeGeometry(1, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0);
export const PYRAMID_HALF = Math.SQRT1_2; // multiplica a meia-largura desejada para dar o scale do PYRAMID
/** Telhado de duas-águas (referência fotográfica inca): prisma triangular com a base em y=0,
 *  ápice em y=1, eixo (cumeeira) ao longo de X; meia-largura na Z = √3/2 (compense no scale). */
export const GABLE = (() => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 3, 1);
  g.rotateZ(Math.PI / 2);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0.5, 0);
  g.scale(1, 1 / 1.5, 1);
  return g;
})();

/** Quaternion [x, y, z, w] de "yaw primeiro, depois inclinação `tilt` sobre o X local (negativo = topo para -z local), depois roll". */
export const yawTilt = (yaw: number, tilt: number, roll = 0): [number, number, number, number] => {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0));
  q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, 0, 0)));
  if (roll) q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, roll)));
  return [q.x, q.y, q.z, q.w];
};

/** Forma de elipse (em XY) com furo elíptico opcional, para extrudar anéis (degraus, lajes, muros). */
export const ringGeometry = (aOut: number, bOut: number, aIn: number, bIn: number, h: number, segments = 96): THREE.BufferGeometry => {
  const s = new THREE.Shape();
  s.absellipse(0, 0, aOut, bOut, 0, Math.PI * 2, false, 0);
  if (aIn > 0 && bIn > 0) {
    const hole = new THREE.Path();
    hole.absellipse(0, 0, aIn, bIn, 0, Math.PI * 2, true, 0);
    s.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: segments });
  g.rotateX(-Math.PI / 2); // extrusão ao longo de +y; a forma (x, y) vira (x, −z) — elipse simétrica, tanto faz
  return g;
};

/** Setor de ANEL de elipse entre os ângulos de MUNDO t0..t1 (a forma é espelhada em z pelo rotateX, por isso os
 *  ângulos da forma são −t). Para o corte do solo (raio-x) na cena 2. */
export const ringSectorGeometry = (aOut: number, bOut: number, aIn: number, bIn: number, t0: number, t1: number, h: number, segments = 48): THREE.BufferGeometry => {
  const s = new THREE.Shape();
  s.absellipse(0, 0, aOut, bOut, -t1, -t0, false, 0);
  s.absellipse(0, 0, aIn, bIn, -t0, -t1, true, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: segments });
  g.rotateX(-Math.PI / 2);
  return g;
};

/** Setor de elipse (torta) — para pisos parciais e cortes. */
export const sectorGeometry = (a: number, b: number, t0: number, t1: number, h = 0.1): THREE.BufferGeometry => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.absellipse(0, 0, a, b, t0, t1, false, 0);
  s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 64 });
  g.rotateX(-Math.PI / 2);
  return g;
};
