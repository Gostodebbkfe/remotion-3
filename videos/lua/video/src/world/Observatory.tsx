import { PALETTE } from "../theme";
import { LIGHT_METAL } from "../theme";

// Observatório low-poly na superfície da Terra (cúpula + tubo apontado para a Lua).
// Aparece só na cena 5 e ancora o laser de medição.

export const Observatory: React.FC<{ position: [number, number, number]; aim: number; appear: number }> = ({ position, aim, appear }) => {
  if (appear <= 0.01) return null;
  const s = 0.3 * appear;
  return (
    <group position={position} rotation={[0, 0, aim]} scale={s}>
      {/* base */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[1.1, 1.35, 0.7, 8]} />
        <meshStandardMaterial color="#e6ebf2" roughness={0.9} metalness={0} flatShading />
      </mesh>
      {/* cúpula */}
      <mesh position={[0, 0.62, 0]}>
        <sphereGeometry args={[0.95, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f2f6fb" roughness={0.8} metalness={0.05} flatShading />
      </mesh>
      {/* janela acesa */}
      <mesh position={[0, 0.42, 0.9]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.42, 0.26, 0.12]} />
        <meshBasicMaterial color="#ffd257" />
      </mesh>
      {/* fenda + tubo apontado para a Lua (+x local) */}
      <mesh position={[0.25, 1.05, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.17, 0.21, 1.5, 8]} />
        <meshStandardMaterial color={PALETTE.orbit} {...LIGHT_METAL} />
      </mesh>
      <mesh position={[0, 0.72, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.55, 0.12, 1.25]} />
        <meshBasicMaterial color={PALETTE.accent} transparent opacity={0.35} />
      </mesh>
    </group>
  );
};
