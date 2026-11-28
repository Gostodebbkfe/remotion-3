import { useMemo } from "react";
import { BufferGeometry, Float32BufferAttribute, LineBasicMaterial } from "three";
import { PALETTE } from "../theme";

// Laser de medição: feixe fino do observatório até o refletor na Lua + pulso de brilho no alvo.

export const Laser: React.FC<{ from: [number, number, number]; to: [number, number, number]; opacity: number; frame: number }> = ({
  from,
  to,
  opacity,
  frame,
}) => {
  const geo = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute([...from, ...to], 3));
    return g;
  }, [from, to]);
  const mat = useMemo(() => new LineBasicMaterial({ color: "#8bf3ff", transparent: true, opacity: Math.min(1, opacity * 1.6) }), [opacity]);
  if (opacity <= 0.01) return null;
  const pulseT = (frame % 18) / 18;
  const px = from[0] + (to[0] - from[0]) * pulseT;
  const py = from[1] + (to[1] - from[1]) * pulseT;
  return (
    <group>
      <lineSegments geometry={geo} material={mat} />
      {/* "capa" de brilho: mesma linha com espessura de partículas ao longo do feixe */}
      {Array.from({ length: 12 }).map((_, i) => {
        const t2 = (i + 0.5) / 12;
        return (
          <mesh key={i} position={[from[0] + (to[0] - from[0]) * t2, from[1] + (to[1] - from[1]) * t2, 0]} scale={0.035 * opacity}>
            <icosahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#8bf3ff" transparent opacity={0.8 * opacity} />
          </mesh>
        );
      })}
      <mesh position={[px, py, 0]} scale={0.05}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.9 * opacity} />
      </mesh>
      <mesh position={to} scale={0.11 + 0.04 * Math.sin(frame / 3)}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={PALETTE.accent} transparent opacity={0.85 * opacity} />
      </mesh>
    </group>
  );
};
