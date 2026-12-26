import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../theme";
import { Toon } from "./Toon";

// Céu noturno estilizado (cena 8): cúpula de estrelas em pontos + a Estrela do Norte
// destacada, com duas constelações ligadas por linhas finas. Só aparece quando a
// câmera sobe no plano do alinhamento.

const STARS = 220;

export const Stars: React.FC<{ opacity: number; poleGlow?: number }> = ({ opacity, poleGlow = 0 }) => {
  const positions = useMemo(() => {
    const arr = new Float32Array(STARS * 3);
    for (let i = 0; i < STARS; i++) {
      const a = ((i * 137.5) % 360) * (Math.PI / 180);
      const r = 34 + ((i * 53) % 17);
      const y = 6 + ((i * 29) % 26);
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = Math.sin(a) * r;
    }
    return arr;
  }, []);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);
  if (opacity <= 0.001) return null;
  const pole: [number, number, number] = [-6, 26, -26];
  return (
    <group>
      <points geometry={geo}>
        <pointsMaterial color="#fff6dc" size={0.42} sizeAttenuation transparent opacity={opacity * 0.95} depthWrite={false} />
      </points>
      {/* Estrela do Norte */}
      <Toon color={PALETTE.gold} position={pole} outline={0} castShadow={false} receiveShadow={false} emissive={PALETTE.gold} emissiveIntensity={0.6 + poleGlow}>
        <sphereGeometry args={[0.32 + poleGlow * 0.14, 6, 5]} />
      </Toon>
      <Toon color={PALETTE.gold} position={pole} outline={0} castShadow={false} receiveShadow={false} opacity={0.35} emissive={PALETTE.gold} emissiveIntensity={0.8}>
        <sphereGeometry args={[0.9 + poleGlow * 0.3, 8, 6]} />
      </Toon>
      {/* constelações: linhas finas ligando estrelas próximas do polo */}
      {[
        [pole, [-3.2, 22.4, -27.5]],
        [pole, [-8.6, 23.5, -24.2]],
        [pole, [-9.4, 20.6, -28.4]],
        [[-3.2, 22.4, -27.5], [-1.2, 20.1, -25.6]],
      ].map((seg, i) => {
        const [a, b] = seg as [number[], number[]];
        const len = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        const mid: [number, number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const dir = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        const euler = new THREE.Euler().setFromQuaternion(quat);
        return (
          <Toon
            key={i}
            color={PALETTE.waterFoam}
            position={mid}
            rotation={[euler.x, euler.y, euler.z]}
            outline={0}
            opacity={opacity * 0.5}
            castShadow={false}
            receiveShadow={false}
            emissive={PALETTE.waterFoam}
            emissiveIntensity={0.4}
          >
            <cylinderGeometry args={[0.045, 0.045, len, 4]} />
          </Toon>
        );
      })}
    </group>
  );
};
