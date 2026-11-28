import { useMemo } from "react";
import { ExtrudeGeometry, IcosahedronGeometry, Shape, TorusGeometry } from "three";
import { MATTE } from "../theme";

// Geometrias low-poly reutilizáveis, todas determinísticas (sem Math.random).

/** Icosaedro levemente "amassado" por sementes: dá cara de rocha low-poly sem parecer esfera perfeita. */
export const rockGeometry = (detail: number, seed: string, amp = 0.05) => {
  const geo = new IcosahedronGeometry(1, detail);
  const pos = geo.attributes.position;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) & 0xffffffff;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + (hash % 1000) * 0.13) * 43758.5453;
    const f = 1 + (n - Math.floor(n) - 0.5) * amp * 2;
    pos.setXYZ(i, x * f, y * f, z * f);
  }
  geo.computeVertexNormals();
  return geo;
};

/** Anel fino (órbita tracejada) no plano XY. */
export const orbitRingGeometry = (radius: number, thickness = 0.012) => new TorusGeometry(radius, thickness, 6, 120);

/** Meia-esfera achatada (calota) usada como cratera: disco achatado no eixo +Y. */
export const craterGeometry = () => new IcosahedronGeometry(1, 0);

/** Peça extrudada a partir de um perfil 2D (dome do observatório, setas, etc.). */
export const extrude = (profile: Shape, depth: number) => {
  const geo = new ExtrudeGeometry(profile, { depth, bevelEnabled: false, curveSegments: 10 });
  geo.computeVertexNormals();
  return geo;
};

export const matteMaterial = (color: string, opts: { emissive?: string; emissiveIntensity?: number; transparent?: boolean; opacity?: number } = {}) => ({
  color,
  ...MATTE,
  ...opts,
});

/** Materiais base reaproveitados (evita alocar por frame). */
export const useMoonMaterial = () =>
  useMemo(
    () => ({
      color: "#c9ced6",
      roughness: 0.95,
      metalness: 0,
      flatShading: true,
    }),
    [],
  );
