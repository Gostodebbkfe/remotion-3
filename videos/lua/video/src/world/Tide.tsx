import { useMemo } from "react";
import { PALETTE } from "../theme";

// Maré de gravidade: dois bojos na Terra (voltados e opostos à Lua) + linhas de força.
// `appear` 0→1 controla a entrada; `pulse` 0→1 dá o "aperto" no momento em que a voz diz TRAVOU.

export const TideBulge: React.FC<{ earthRadius: number; axisAngle: number; appear: number; pulse?: number }> = ({
  earthRadius,
  axisAngle,
  appear,
  pulse = 0,
}) => {
  if (appear <= 0.01) return null;
  const stretch = 0.22 * appear + 0.1 * pulse;
  return (
    <group rotation={[0, 0, axisAngle]}>
      {[0, Math.PI].map((a, i) => (
        <group key={i} rotation={[0, 0, a]}>
          <mesh position={[earthRadius * (1 + stretch * 0.55), 0, 0]} scale={[earthRadius * 0.16 * (0.5 + appear), earthRadius * 0.24 * (0.5 + appear), earthRadius * 0.18]}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#63e6ff" emissive="#39c8ff" emissiveIntensity={1.1 + 0.9 * pulse} transparent opacity={0.42 * appear} roughness={0.9} metalness={0} flatShading depthWrite={false} />
          </mesh>
        </group>
      ))}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <ringGeometry args={[earthRadius * 1.02, earthRadius * (1.05 + 0.14 * appear), 48]} />
        <meshBasicMaterial color="#63e6ff" transparent opacity={0.22 * appear} side={2} />
      </mesh>
    </group>
  );
};

/** Linhas de força Terra→Lua (duas curvas tracejadas), reforço didático da gravidade. */
export const ForceLines: React.FC<{ from: [number, number, number]; to: [number, number, number]; appear: number }> = ({
  from,
  to,
  appear,
}) => {
  if (appear <= 0.01) return null;
  const mid: [number, number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 0.55, (from[2] + to[2]) / 2];
  const mid2: [number, number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 0.55, (from[2] + to[2]) / 2];
  return (
    <group>
      {[mid, mid2].map((m, i) => (
        <mesh key={i} position={m} rotation={[0, 0, Math.atan2(to[1] - from[1], to[0] - from[0])]} scale={[1, 1, 1]}>
          <icosahedronGeometry args={[0.055 * appear, 0]} />
          <meshBasicMaterial color={PALETTE.accent} transparent opacity={0.55 * appear} />
        </mesh>
      ))}
      {/* pontinhos ao longo da corda */}
      {Array.from({ length: 7 }).map((_, i) => {
        const t = (i + 1) / 8;
        const x = from[0] + (to[0] - from[0]) * t;
        const y = from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * 0.32;
        return (
          <mesh key={`d${i}`} position={[x, y, 0]} scale={0.03 * appear}>
            <icosahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color={PALETTE.atmosphere} transparent opacity={0.75 * appear} />
          </mesh>
        );
      })}
    </group>
  );
};
