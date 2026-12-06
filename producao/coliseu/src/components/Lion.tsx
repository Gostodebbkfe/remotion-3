// Leão low-poly (1 u3d = 1 m): origem nas patas, olhando para +x local. Usado na jaula do elevador (cena 6) e nas
// jaulas do hipogeu. Tronco, quadril, juba, cabeça com focinho/orelhas/olhos, quatro patas, cauda com tufo.
import * as THREE from "three";
import { Bar } from "./Bar";
import { MATTE } from "../theme";

const fur = new THREE.MeshStandardMaterial({ color: "#c9924a", ...MATTE });
const furDark = new THREE.MeshStandardMaterial({ color: "#b07f3f", ...MATTE });
const mane = new THREE.MeshStandardMaterial({ color: "#7a4b22", ...MATTE });
const eye = new THREE.MeshStandardMaterial({ color: "#1a1612", ...MATTE });

export const Lion: React.FC<{ yaw?: number; scale?: number }> = ({ yaw = 0, scale = 1 }) => (
  <group rotation={[0, yaw, 0]} scale={scale}>
    <mesh position={[0, 0.74, 0]} material={fur} castShadow>
      <boxGeometry args={[1.7, 0.68, 0.6]} />
    </mesh>
    <mesh position={[-0.95, 0.8, 0]} material={furDark}>
      <boxGeometry args={[0.5, 0.56, 0.52]} />
    </mesh>
    <mesh position={[0.95, 1.0, 0]} material={mane} castShadow>
      <boxGeometry args={[0.5, 0.92, 0.96]} />
    </mesh>
    <mesh position={[1.3, 1.0, 0]} material={fur}>
      <boxGeometry args={[0.5, 0.5, 0.46]} />
    </mesh>
    <mesh position={[1.6, 0.92, 0]} material={furDark}>
      <boxGeometry args={[0.22, 0.26, 0.3]} />
    </mesh>
    {[1, -1].map((s) => (
      <mesh key={"ear" + s} position={[1.22, 1.3, s * 0.17]} material={mane}>
        <boxGeometry args={[0.12, 0.14, 0.12]} />
      </mesh>
    ))}
    {[1, -1].map((s) => (
      <mesh key={"eye" + s} position={[1.5, 1.1, s * 0.13]} material={eye}>
        <boxGeometry args={[0.07, 0.07, 0.07]} />
      </mesh>
    ))}
    {[
      [0.55, 0.2],
      [0.55, -0.2],
      [-0.6, 0.2],
      [-0.6, -0.2],
    ].map(([x, z], k) => (
      <mesh key={"leg" + k} position={[x, 0.22, z]} material={fur}>
        <boxGeometry args={[0.2, 0.44, 0.2]} />
      </mesh>
    ))}
    <Bar a={[-1.15, 0.85, 0]} b={[-1.75, 1.15, 0.15]} r={0.05} color="#c9924a" />
    <mesh position={[-1.78, 1.17, 0.16]} material={mane}>
      <boxGeometry args={[0.14, 0.14, 0.14]} />
    </mesh>
  </group>
);
