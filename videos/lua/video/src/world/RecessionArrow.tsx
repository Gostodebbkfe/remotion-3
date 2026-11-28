import { PALETTE } from "../theme";

// Seta de recessão: aponta radialmente para fora da órbita, no ponto da Lua (3,8 cm/ano).
// `scale` 0→1 vem de um spring; a seta inclui ponta (cone) e haste.

export const RecessionArrow: React.FC<{ angle: number; radius: number; scale: number }> = ({ angle, radius, scale }) => {
  if (scale <= 0.01) return null;
  const len = 0.6 * scale;
  const head = 0.2 * scale;
  return (
    <group rotation={[0, 0, angle]} position={[Math.cos(angle) * radius, Math.sin(angle) * radius, 0.2]}>
      <mesh position={[len / 2 + 0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.038, 0.038, len, 6]} />
        <meshStandardMaterial color={PALETTE.warning} emissive={PALETTE.warning} emissiveIntensity={0.35} roughness={0.6} metalness={0} flatShading />
      </mesh>
      <mesh position={[len + 0.05 + head * 0.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.1, head, 7]} />
        <meshStandardMaterial color={PALETTE.warning} emissive={PALETTE.warning} emissiveIntensity={0.45} roughness={0.6} metalness={0} flatShading />
      </mesh>
    </group>
  );
};
