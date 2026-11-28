import { useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute, LineBasicMaterial } from "three";
import { PALETTE } from "../theme";

// Anel de orbita tracejado no plano XY (a Lua viaja por ele como um relogio).
// Segmentos sao gerados uma vez; o raio cresce com a recessao (cena 5).

const DASH = 0.075; // rad
const GAP = 0.055; // rad

export const orbitDashes = (radius: number, segments = 96) => {
  const pts: number[] = [];
  for (let i = 0; i < segments; i++) {
    const a0 = (i / segments) * Math.PI * 2;
    const a1 = a0 + DASH;
    pts.push(Math.cos(a0) * radius, Math.sin(a0) * radius, 0);
    pts.push(Math.cos(a1) * radius, Math.sin(a1) * radius, 0);
  }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pts, 3));
  return geo;
};

export const OrbitRing: React.FC<{ radius: number; opacity?: number }> = ({ radius, opacity = 0.55 }) => {
  const geo = useMemo(() => orbitDashes(radius), [radius]);
  const mat = useMemo(() => new LineBasicMaterial({ color: PALETTE.orbit, transparent: true, opacity }), [opacity]);
  return <lineSegments geometry={geo} material={mat} />;
};

/** Marcas nos 4 pontos do anel (reforcam a ideia de caminho percorrido). */
export const OrbitTicks: React.FC<{ radius: number; appear: number }> = ({ radius, appear }) => {
  if (appear <= 0.01) return null;
  return (
    <group>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 8;
        return (
          <mesh key={i} position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]} scale={0.05 * appear}>
            <icosahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={PALETTE.orbit} transparent opacity={0.85} />
          </mesh>
        );
      })}
    </group>
  );
};
