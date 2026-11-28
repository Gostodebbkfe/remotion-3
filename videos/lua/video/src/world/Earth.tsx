import { useMemo } from "react";
import { IcosahedronGeometry } from "three";
import { PALETTE } from "../theme";
import { rockGeometry } from "./Shapes";

// Terra low-poly: esfera facetada azul, manchas de continente verde, atmosfera translúcida.
// Recebe o ângulo de giro (rad) pronto do chamador — nenhuma animação interna.

const CONTINENTS = [
  // [lat, lon, raio, escalaX, escalaY, escalaZ]
  [0.55, 0.3, 1, 0.62, 0.45, 0.34],
  [0.18, 1.9, 1, 0.5, 0.62, 0.4],
  [-0.42, 1.1, 1, 0.44, 0.34, 0.3],
  [0.32, 3.6, 1, 0.55, 0.4, 0.3],
  [-0.15, 4.6, 1, 0.4, 0.52, 0.26],
  [0.05, 5.7, 1, 0.5, 0.3, 0.24],
] as const;

const toVec = (lat: number, lon: number, r: number) => {
  const y = Math.sin(lat);
  const ring = Math.cos(lat);
  return [Math.cos(lon) * ring * r, y * r, Math.sin(lon) * ring * r] as [number, number, number];
};

export const Earth: React.FC<{ radius: number; spin: number; position?: [number, number, number] }> = ({
  radius,
  spin,
  position = [0, 0, 0],
}) => {
  const body = useMemo(() => rockGeometry(3, "terra", 0.012), []);
  const land = useMemo(() => new IcosahedronGeometry(1, 1), []);
  return (
    <group position={position} rotation={[0.15, -spin, 0]}>
      <mesh geometry={body} scale={radius}>
        <meshStandardMaterial color={PALETTE.earth} roughness={0.82} metalness={0.05} flatShading />
      </mesh>
      {/* continentes: icosaedros achatados colados na superfície */}
      {CONTINENTS.map(([lat, lon, , sx, sy, sz], i) => {
        const p = toVec(lat, lon, radius * 0.985);
        return (
          <mesh key={i} geometry={land} position={p} scale={[sx * radius, sy * radius, sz * radius]}>
            <meshStandardMaterial color={PALETTE.earthLand} roughness={0.85} metalness={0} flatShading />
          </mesh>
        );
      })}
      {/* atmosfera: casca levemente maior, translúcida */}
      <mesh geometry={body} scale={radius * 1.045}>
        <meshStandardMaterial color={PALETTE.atmosphere} transparent opacity={0.16} roughness={1} metalness={0} flatShading />
      </mesh>
    </group>
  );
};
