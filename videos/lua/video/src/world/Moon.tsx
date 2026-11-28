import { useMemo } from "react";
import { PALETTE } from "../theme";
import { craterGeometry, rockGeometry } from "./Shapes";

// Lua low-poly com "face" (crateras + marca branca). A marca é o que prova o travamento:
// se o giro total é igual ao orbital, ela olha sempre para a Terra.

const CRATERS = [
  // [lat, lon, raioRel] (rad)
  [0.62, 2.6, 0.2],
  [-0.42, -2.2, 0.16],
  [0.22, -1.05, 0.23],
  [-0.66, 0.5, 0.13],
  [0.78, 0.2, 0.1],
  [-0.15, 1.35, 0.11],
  [0.05, -2.85, 0.09],
  [0.5, -0.6, 0.12],
] as const;

const toVec = (lat: number, lon: number, r: number) => {
  const y = Math.sin(lat);
  const ring = Math.cos(lat);
  return [Math.cos(lon) * ring * r, y * r, Math.sin(lon) * ring * r] as [number, number, number];
};

export const Moon: React.FC<{
  radius: number;
  spin: number;
  position: [number, number, number];
  mark?: boolean;
  highlight?: number;
}> = ({ radius, spin, position, mark = true, highlight = 1 }) => {
  const body = useMemo(() => rockGeometry(2, "lua", 0.07), []);
  const crater = useMemo(() => craterGeometry(), []);
  const markGeo = useMemo(() => rockGeometry(1, "marca", 0), []);
  return (
    <group position={position} rotation={[0.25, spin, 0.12]}>
      <mesh geometry={body} scale={radius}>
        <meshStandardMaterial color={PALETTE.moon} roughness={0.95} metalness={0} flatShading />
      </mesh>
      {CRATERS.map(([lat, lon, r], i) => {
        const p = toVec(lat, lon, radius * 0.99);
        return (
          <mesh key={i} geometry={crater} position={p} scale={[r * radius, r * radius * 0.42, r * radius]}>
            <meshStandardMaterial color={PALETTE.moonDark} roughness={1} metalness={0} flatShading />
          </mesh>
        );
      })}
      {mark ? (
        <group position={toVec(0, Math.PI / 2, radius * 0.93)}>
          {/* "rosto": três manchas claras formando olhos + boca (só no lado que encara a Terra) */}
          <mesh geometry={markGeo} position={[-0.3 * radius, 0.22 * radius, 0]} scale={[0.17 * radius, 0.17 * radius, 0.06 * radius]}>
            <meshStandardMaterial color={PALETTE.moonMark} roughness={0.55} metalness={0} flatShading emissive={PALETTE.atmosphere} emissiveIntensity={0.55 * highlight} />
          </mesh>
          <mesh geometry={markGeo} position={[0.3 * radius, 0.22 * radius, 0]} scale={[0.17 * radius, 0.17 * radius, 0.06 * radius]}>
            <meshStandardMaterial color={PALETTE.moonMark} roughness={0.55} metalness={0} flatShading emissive={PALETTE.atmosphere} emissiveIntensity={0.55 * highlight} />
          </mesh>
          <mesh geometry={markGeo} position={[0, -0.3 * radius, 0.02 * radius]} scale={[0.34 * radius, 0.08 * radius, 0.05 * radius]}>
            <meshStandardMaterial color={PALETTE.moonMark} roughness={0.55} metalness={0} flatShading emissive={PALETTE.atmosphere} emissiveIntensity={0.55 * highlight} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};
