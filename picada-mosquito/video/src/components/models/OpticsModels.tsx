import { useMemo } from "react";
import { Quaternion, Vector3 } from "three";
import { PALETTE } from "../../theme";
import { clamp, lerp, type Vec3 } from "../../utils/animation";

// Geometrias óticas 3D determinísticas: raios sólidos/tracejados, transferidores angulares
// preenchidos com borda luminosa e régua retangular de chão (10 m × 10 m).

const UP = new Vector3(0, 1, 0);

/** Raio 3D sólido entre `from` e `to`, animado por `draw` (0→1). */
export const RayBeam: React.FC<{
  from: Vec3;
  to: Vec3;
  draw: number;
  color: string;
  radius?: number;
  dashed?: boolean;
  dashCount?: number;
  opacity?: number;
}> = ({ from, to, draw, color, radius = 0.048, dashed = false, dashCount = 14, opacity = 0.95 }) => {
  const d = clamp(draw, 0, 1);
  if (d <= 0.005) return null;

  const end: Vec3 = [lerp(from[0], to[0], d), lerp(from[1], to[1], d), lerp(from[2], to[2], d)];
  const dx = end[0] - from[0];
  const dy = end[1] - from[1];
  const dz = end[2] - from[2];
  const len = Math.hypot(dx, dy, dz);
  if (len <= 0.01) return null;

  const q = useMemo(() => {
    const dir = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]).normalize();
    return new Quaternion().setFromUnitVectors(UP, dir);
  }, [from[0], from[1], from[2], to[0], to[1], to[2]]);

  if (!dashed) {
    return (
      <mesh position={[(from[0] + end[0]) / 2, (from[1] + end[1]) / 2, (from[2] + end[2]) / 2]} quaternion={q}>
        <cylinderGeometry args={[radius, radius, len, 6]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.85}
          transparent={opacity < 1}
          opacity={opacity}
          roughness={0.35}
        />
      </mesh>
    );
  }

  return (
    <group>
      {Array.from({ length: dashCount }, (_, i) => {
        const t0 = i / dashCount;
        const t1 = Math.min(d, (i + 0.56) / dashCount);
        if (t1 <= t0) return null;
        const tm = (t0 + t1) / 2;
        const fullLen = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
        const segLen = fullLen * (t1 - t0);
        return (
          <mesh
            key={i}
            position={[lerp(from[0], to[0], tm), lerp(from[1], to[1], tm), lerp(from[2], to[2], tm)]}
            quaternion={q}
          >
            <cylinderGeometry args={[radius, radius, segLen, 6]} />
            <meshBasicMaterial color={color} transparent opacity={opacity} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Setor angular 3D no plano horizontal XZ (y fixo).
 * `startAngleRad` em coordenadas XZ (0 = +x, +PI/2 = +z no plano rotacionado -PI/2 em X).
 */
export const AngleSectorXZ: React.FC<{
  center: Vec3;
  radius: number;
  startDeg: number;
  sweepDeg: number;
  color: string;
  opacity?: number;
}> = ({ center, radius, startDeg, sweepDeg, color, opacity = 0.38 }) => {
  const absSweep = Math.abs(sweepDeg);
  if (absSweep <= 0.08) return null;
  const sRad = ((sweepDeg >= 0 ? startDeg : startDeg + sweepDeg) * Math.PI) / 180;
  const lenRad = (absSweep * Math.PI) / 180;

  return (
    <group position={center} rotation={[-Math.PI / 2, 0, 0]}>
      {/* Fatia translúcida preenchida */}
      <mesh>
        <circleGeometry args={[radius, Math.max(8, Math.ceil(absSweep / 3)), sRad, lenRad]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} side={2} depthWrite={false} />
      </mesh>
      {/* Borda externa luminosa */}
      <mesh position={[0, 0, 0.008]}>
        <ringGeometry args={[radius * 0.9, radius * 1.03, Math.max(8, Math.ceil(absSweep / 3)), 1, sRad, lenRad]} />
        <meshBasicMaterial color={color} transparent opacity={0.96} side={2} />
      </mesh>
    </group>
  );
};

/** Régua de chão luminosa 10 m × 10 m (1.8 × 1.8 u3d) para o experimento do poste (s5–s6). */
export const GroundRuler10m: React.FC<{ draw: number }> = ({ draw }) => {
  const d = clamp(draw, 0, 1);
  if (d <= 0.01) return null;

  // Triângulo entre walker inicial (0, 0.12, 3.2), poste herói (0, 0.12, 1.4) e walker final (1.8, 0.12, 3.2)
  const y = 0.11;
  return (
    <group>
      {/* Cateto Z: (0, y, 3.2) -> (0, y, 1.4) */}
      <RayBeam from={[0, y, 3.2]} to={[0, y, 1.4]} draw={clamp(d * 1.6, 0, 1)} color="#ffffff" radius={0.036} dashed dashCount={8} opacity={0.9} />
      {/* Cateto X: (0, y, 3.2) -> (1.8, y, 3.2) */}
      <RayBeam from={[0, y, 3.2]} to={[1.8, y, 3.2]} draw={clamp((d - 0.3) * 1.5, 0, 1)} color="#4fdcff" radius={0.044} opacity={0.95} />
      {/* Estacas nos vértices */}
      {[
        [0, 3.2, "#4fdcff"],
        [1.8, 3.2, "#4fdcff"],
        [0, 1.4, PALETTE.rayPost],
      ].map(([x, z, col], i) => (
        <mesh key={i} position={[x as number, y + 0.08, z as number]} scale={clamp(d * 2 - i * 0.25, 0, 1)}>
          <cylinderGeometry args={[0.075, 0.075, 0.18, 8]} />
          <meshStandardMaterial color={col as string} emissive={col as string} emissiveIntensity={0.7} />
        </mesh>
      ))}
      {/* Símbolo de ângulo reto ∟ em (0, y, 3.2) */}
      {d > 0.45 ? (
        <group position={[0.16, y + 0.01, 3.04]}>
          <mesh position={[0, 0, -0.14]}>
            <boxGeometry args={[0.32, 0.02, 0.04]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.14, 0, 0]}>
            <boxGeometry args={[0.04, 0.02, 0.32]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};
