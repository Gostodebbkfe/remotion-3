import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { isVisible, track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { clamp } from "../utils/animation";

// Cena 6: andaimes de madeira e ferro em três níveis em volta da estátua, operários, guindaste de cabo
// erguendo uma peça e a casinha de obra do mestre Heitor Levy (janela acende). Os andaimes sobem com
// scaffold.build e saem com scaffold.remove — a estátua fica pronta de cima para baixo (Statue.tsx).

const LEVELS = [4.0, 6.2, 8.8]; // alturas locais (base y = 20)
const PX = 2.5; // postes (x)
const PZ = 1.6; // postes (z)

const WORKERS: [number, number, number][] = [
  [-1.2, LEVELS[0], PZ],
  [0.8, LEVELS[0], -PZ],
  [PX, LEVELS[1], 0.6],
  [-PX, LEVELS[1], -0.8],
  [1.4, LEVELS[2], PZ],
  [-0.6, LEVELS[2], PZ],
  [PX, LEVELS[2], -1.0],
  [0.3, LEVELS[1], PZ],
];

const ease = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

export const Scaffold: React.FC = () => {
  const frame = useCurrentFrame();
  const build = track("scaffold.build", frame);
  const remove = track("scaffold.remove", frame);
  const craneLift = track("crane.lift", frame);
  const cabin = track("cabin.light", frame);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b98a4a", transparent: true, ...MATTE }), []);
  const iron = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a5f66", transparent: true, ...MATTE }), []);
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f26a2e", transparent: true, ...MATTE }), []);
  const windowMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a4a30", emissive: "#ffd27a", emissiveIntensity: 0 }), []);
  const cable = useRef<THREE.Mesh>(null);
  const piece = useRef<THREE.Mesh>(null);
  const visible = isVisible("scaffold", frame);
  useLayoutEffect(() => {
    const o = 1 - clamp(remove, 0, 1);
    wood.opacity = o;
    iron.opacity = o;
    skin.opacity = o;
    windowMat.emissiveIntensity = cabin * 1.8;
    if (cable.current && piece.current) {
      const py = 20.7 + 6.0 * clamp(craneLift, 0, 1);
      piece.current.position.set(1.0, py, 0.6);
      const len = Math.max(0.05, 30.9 - py);
      cable.current.position.set(1.0, py + len / 2 + 0.25, 0.6);
      cable.current.scale.set(1, len, 1);
    }
  }, [remove, cabin, craneLift, wood, iron, skin, windowMat]);
  if (!visible || remove >= 0.999) return null;
  const sy = Math.max(0.001, ease(build));
  return (
    <group>
      <group position={[0, 20, 0]} scale={[1, sy, 1]}>
        {[[PX, PZ], [PX, -PZ], [-PX, PZ], [-PX, -PZ]].map(([x, z], i) => (
          <mesh key={`post${i}`} position={[x, 5, z]} material={iron} castShadow>
            <boxGeometry args={[0.08, 10, 0.08]} />
          </mesh>
        ))}
        {LEVELS.map((y, li) => (
          <group key={`lv${li}`}>
            {[PZ, -PZ].map((z) => (
              <mesh key={`f${z}`} position={[0, y, z]} material={wood} castShadow>
                <boxGeometry args={[5.1, 0.06, 0.5]} />
              </mesh>
            ))}
            {[PX, -PX].map((x) => (
              <mesh key={`s${x}`} position={[x, y, 0]} material={wood} castShadow>
                <boxGeometry args={[0.5, 0.06, 2.8]} />
              </mesh>
            ))}
            {/* guarda-corpo */}
            {[PZ + 0.24, -PZ - 0.24].map((z) => (
              <mesh key={`r${z}`} position={[0, y + 0.5, z]} material={iron}>
                <boxGeometry args={[5.1, 0.04, 0.04]} />
              </mesh>
            ))}
          </group>
        ))}
        {/* escoras diagonais */}
        {[
          [PX, 3.1, PZ, 0, 0, 0.7],
          [-PX, 3.1, -PZ, 0, 0, -0.7],
          [PX, 7.5, -PZ, 0, 0, -0.7],
          [-PX, 7.5, PZ, 0, 0, 0.7],
        ].map(([x, y, z, rx, ry, rz], i) => (
          <mesh key={`br${i}`} position={[x, y, z]} rotation={[rx, ry, rz]} material={iron}>
            <boxGeometry args={[0.05, 2.6, 0.05]} />
          </mesh>
        ))}
      </group>
      {/* operários */}
      {WORKERS.map(([x, y, z], i) => (
        <group key={`w${i}`} position={[x, 20 + y + 0.03, z]} rotation={[0, i * 0.9, 0]} scale={sy}>
          <mesh position={[0, 0.14, 0]} material={skin} castShadow>
            <boxGeometry args={[0.13, 0.24, 0.09]} />
          </mesh>
          <mesh position={[0, 0.32, 0]}>
            <sphereGeometry args={[0.06, 6, 5]} />
            <meshStandardMaterial color="#f1c9a5" transparent opacity={1 - clamp(remove, 0, 1)} {...MATTE} />
          </mesh>
        </group>
      ))}
      {/* casinha de obra do mestre (janela acende) */}
      <group position={[-1.9, 20.3, 1.15]}>
        <mesh material={wood} castShadow>
          <boxGeometry args={[0.95, 0.6, 0.72]} />
        </mesh>
        <mesh position={[0, 0.34, 0]} material={iron} castShadow>
          <boxGeometry args={[1.05, 0.06, 0.82]} />
        </mesh>
        <mesh position={[0.49, 0.02, 0.05]} rotation={[0, Math.PI / 2, 0]} material={windowMat}>
          <planeGeometry args={[0.24, 0.22]} />
        </mesh>
      </group>
      {/* guindaste de cabo */}
      <mesh position={[3.0, 25.5, 2.4]} material={iron} castShadow>
        <boxGeometry args={[0.12, 11, 0.12]} />
      </mesh>
      <mesh position={[2.0, 30.9, 1.5]} rotation={[0, Math.atan2(2.0, 1.8) + Math.PI / 2, 0]} material={iron} castShadow>
        <boxGeometry args={[0.1, 0.1, 3.2]} />
      </mesh>
      <mesh position={[3.0, 29.6, 2.4]} rotation={[0, 0, -0.75]} material={iron}>
        <boxGeometry args={[0.08, 2.6, 0.08]} />
      </mesh>
      <mesh ref={cable}>
        <cylinderGeometry args={[0.015, 0.015, 1, 5]} />
        <meshStandardMaterial color="#2a2a2a" transparent opacity={1 - clamp(remove, 0, 1)} />
      </mesh>
      <mesh ref={piece} castShadow>
        <boxGeometry args={[0.42, 0.5, 0.36]} />
        <meshStandardMaterial color={PALETTE.concrete} transparent opacity={1 - clamp(remove, 0, 1)} {...MATTE} />
      </mesh>
    </group>
  );
};

