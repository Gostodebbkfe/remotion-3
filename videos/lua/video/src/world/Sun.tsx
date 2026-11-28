import { useMemo } from "react";
import { AdditiveBlending } from "three";
import { PALETTE } from "../theme";
import { rockGeometry } from "./Shapes";

// Sol low-poly fora do quadro central: fonte de luz visível à direita do diorama.

export const Sun: React.FC<{ position: [number, number, number]; radius?: number }> = ({ position, radius = 0.9 }) => {
  const geo = useMemo(() => rockGeometry(1, "sol", 0.03), []);
  return (
    <group position={position}>
      <mesh geometry={geo} scale={radius}>
        <meshBasicMaterial color={PALETTE.sun} />
      </mesh>
      <mesh geometry={geo} scale={radius * 1.3}>
        <meshBasicMaterial color="#ffab3d" transparent opacity={0.18} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh geometry={geo} scale={radius * 1.8}>
        <meshBasicMaterial color="#ff8a2a" transparent opacity={0.07} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
};
