import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { isVisible, track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { MATTE, PALETTE } from "../theme";
import { LEVEL1_Y, PIER_TOP, TOP_Y, halfWidth, ironHeight, legCenter, legHalf } from "./towerConstants";

// Pátio de montagem a sul da torre (trilha yard.pieces: pilhas de peças, chapas, barris de rebite, mesa de desenhos,
// guindaste de madeira), andaimes de madeira em volta do 1º andar (scaffold.on) e os guindastes trepadores nas pernas
// (cranes.on) que sobem junto com a frente de montagem (tower.build).

const WOOD = { color: PALETTE.wood, ...MATTE };
const WOOD_DARK = { color: PALETTE.woodDark, ...MATTE };
const IRON = { color: PALETTE.iron, ...MATTE };
const IRON_LIGHT = { color: PALETTE.ironLight, ...MATTE };
const BLUE = "#2f5d9a";

/** Viga treliçada pré-fabricada (2 montantes + diagonais suggestionadas por barras), deitada ao longo de x. */
const Girder: React.FC<{ x: number; y: number; z: number; len: number }> = ({ x, y, z, len }) => (
  <group position={[x, y, z]}>
    <mesh position={[0, 0.1, -0.28]} castShadow><boxGeometry args={[len, 0.16, 0.14]} /><meshStandardMaterial {...IRON_LIGHT} /></mesh>
    <mesh position={[0, 0.1, 0.28]} castShadow><boxGeometry args={[len, 0.16, 0.14]} /><meshStandardMaterial {...IRON_LIGHT} /></mesh>
    {Array.from({ length: Math.round(len / 1.4) }, (_, i) => (
      <mesh key={i} position={[-len / 2 + 0.7 + i * 1.4, 0.1, 0]} rotation={[0.5 * (i % 2 ? 1 : -1), 0, 0]}>
        <boxGeometry args={[0.1, 0.1, 0.72]} />
        <meshStandardMaterial {...IRON} />
      </mesh>
    ))}
  </group>
);

const GirderStack: React.FC<{ x: number; z: number; layers: number; len?: number }> = ({ x, z, layers, len = 14 }) => (
  <group position={[x, 0, z]}>
    {Array.from({ length: layers }, (_, i) => (
      <Girder key={i} x={(i % 2) * 0.3 - 0.15} y={0.02 + i * 0.3} z={(i % 2) * 0.5 - 0.25} len={len - (i % 3) * 0.8} />
    ))}
  </group>
);

const Barrel: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 0.5, 0]} castShadow><cylinderGeometry args={[0.42, 0.38, 1.0, 10]} /><meshStandardMaterial {...WOOD} /></mesh>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.44, 0.44, 0.08, 10]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
    <mesh position={[0, 0.72, 0]}><cylinderGeometry args={[0.44, 0.44, 0.08, 10]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
  </group>
);

export const Yard: React.FC = () => {
  const frame = useCurrentFrame();
  const on = clamp(track("yard.pieces", frame, 0), 0, 1);
  const blue = useMemo(() => new THREE.MeshStandardMaterial({ color: BLUE, ...MATTE }), []);
  const paper = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e9e2cc", ...MATTE }), []);
  // (hooks SEMPRE antes do return — a visibilidade alterna durante a reprodução)
  if (!isVisible("yard", frame) || on <= 0.002) return null;
  const k = Math.max(0.001, on);
  return (
    <group>
      <group scale={[1, k, 1]}>
        {/* pilhas de vigas treliçadas (as 18.038 peças) */}
        <GirderStack x={-4} z={77} layers={5} />
        <GirderStack x={-14} z={80} layers={3} />
        <GirderStack x={-6} z={70} layers={7} len={12} />
        <GirderStack x={9} z={74} layers={2} len={9} />
        {/* chapas de junção (peças com os furos) */}
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[-17.5, 0.08 + i * 0.16, 64]} rotation={[0, 0.3 + i * 0.06, 0]} castShadow>
            <boxGeometry args={[2.4, 0.14, 1.8]} />
            <meshStandardMaterial {...IRON} />
          </mesh>
        ))}
        {Array.from({ length: 4 }, (_, i) => (
          <mesh key={`b${i}`} position={[-14.5, 0.08 + i * 0.16, 66.5]} rotation={[0, -0.2, 0]} castShadow>
            <boxGeometry args={[2.4, 0.14, 1.8]} />
            <meshStandardMaterial {...IRON_LIGHT} />
          </mesh>
        ))}
        {/* barris de rebites */}
        {[[5.5, 63], [6.7, 64.2], [5.2, 65.3], [7.9, 62.6], [8.6, 64.6], [6.3, 66.4], [-21, 60.5]].map(([x, z], i) => (
          <Barrel key={i} x={x} z={z} />
        ))}
        {/* mesa dos desenhos (planta dos furos) */}
        <group position={[-6, 0, 86]}>
          <mesh position={[0, 0.62, 0]} castShadow><boxGeometry args={[2.8, 0.1, 1.8]} /><meshStandardMaterial {...WOOD} /></mesh>
          {[[-1.2, -0.75], [1.2, -0.75], [-1.2, 0.75], [1.2, 0.75]].map(([x, z], i) => (
            <mesh key={i} position={[x, 0.3, z]}><boxGeometry args={[0.12, 0.6, 0.12]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
          ))}
          <mesh position={[0, 0.68, 0]} rotation={[-Math.PI / 2, 0, 0]} material={blue}><planeGeometry args={[2.2, 1.3]} /></mesh>
          <mesh position={[0, 0.69, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paper}><planeGeometry args={[0.08, 1.1]} /></mesh>
          <mesh position={[0, 0.69, 0]} rotation={[-Math.PI / 2, 0, 0]} material={paper}><planeGeometry args={[2.0, 0.06]} /></mesh>
          {[-0.6, 0, 0.6].map((x) => (
            <mesh key={x} position={[x, 0.69, 0.35]} rotation={[-Math.PI / 2, 0, 0]} material={paper}><circleGeometry args={[0.1, 10]} /></mesh>
          ))}
          {[-0.9, 0.2, 1.0].map((x, i) => (
            <mesh key={i} position={[x, 0.75, -0.55]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.08, 0.08, 1.0, 8]} /><meshStandardMaterial {...paper} /></mesh>
          ))}
        </group>
        {/* barracão da obra */}
        <group position={[13, 0, 64]}>
          <mesh position={[0, 1.6, 0]} castShadow><boxGeometry args={[6, 3.2, 4.5]} /><meshStandardMaterial {...WOOD} /></mesh>
          <mesh position={[0, 3.6, 0]} castShadow><boxGeometry args={[6.8, 0.4, 5.3]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
        </group>
        {/* guindaste de madeira do pátio */}
        <group position={[-20, 0, 72]}>
          <mesh position={[0, 3.5, 0]} castShadow><boxGeometry args={[0.5, 7, 0.5]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
          <mesh position={[2.2, 6.5, 0]} rotation={[0, 0, -0.6]} castShadow><boxGeometry args={[5.2, 0.3, 0.3]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
          <mesh position={[4.3, 4.5, 0]}><boxGeometry args={[0.06, 4, 0.06]} /><meshStandardMaterial color="#3a3430" /></mesh>
          <mesh position={[4.3, 2.3, 0]} castShadow><boxGeometry args={[1.2, 0.5, 0.8]} /><meshStandardMaterial {...IRON} /></mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 2.4, 5.0, 0]} rotation={[0, 0, s * 0.9]}><boxGeometry args={[0.2, 5.6, 0.2]} /><meshStandardMaterial {...WOOD} /></mesh>
          ))}
        </group>
        {/* vagões de peças */}
        {[[14, 82, 0.3], [-17, 86, -0.4]].map(([x, z, r], i) => (
          <group key={i} position={[x, 0, z]} rotation={[0, r, 0]}>
            <mesh position={[0, 0.8, 0]} castShadow><boxGeometry args={[2.6, 1.0, 1.6]} /><meshStandardMaterial {...WOOD} /></mesh>
            <mesh position={[0, 1.35, 0]} castShadow><boxGeometry args={[2.2, 0.3, 1.2]} /><meshStandardMaterial {...IRON} /></mesh>
            {[-0.9, 0.9].map((wx) => (
              <mesh key={wx} position={[wx, 0.3, 0.85]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.1, 10]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
};

/** Andaimes de madeira em volta do 1º andar (nascem do nível da plataforma). */
export const Scaffold: React.FC = () => {
  const frame = useCurrentFrame();
  const on = clamp(track("scaffold.on", frame, 0), 0, 1);
  const half = 14.6;
  const posts = useMemo(() => Array.from({ length: 10 }, (_, i) => -half + (i * 2 * half) / 9), []);
  if (on <= 0.002) return null;
  return (
    <group position={[0, LEVEL1_Y - 1.2, 0]} scale={[1, Math.max(0.001, on), 1]}>
      {[-1, 1].map((s) => (
        <group key={s}>
          {posts.map((p) => (
            <group key={p}>
              <mesh position={[p, 1.1, s * (half + 1.3)]} castShadow><boxGeometry args={[0.2, 2.2, 0.2]} /><meshStandardMaterial {...WOOD} /></mesh>
              <mesh position={[s * (half + 1.3), 1.1, p]} castShadow><boxGeometry args={[0.2, 2.2, 0.2]} /><meshStandardMaterial {...WOOD} /></mesh>
            </group>
          ))}
          {[0.6, 1.6].map((y) => (
            <group key={y}>
              <mesh position={[0, y, s * (half + 1.3)]}><boxGeometry args={[2 * half + 2.6, 0.12, 0.12]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
              <mesh position={[s * (half + 1.3), y, 0]}><boxGeometry args={[0.12, 0.12, 2 * half + 2.6]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
            </group>
          ))}
          <mesh position={[0, 1.0, s * (half + 0.7)]} castShadow receiveShadow><boxGeometry args={[2 * half + 2.6, 0.12, 1.5]} /><meshStandardMaterial {...WOOD} /></mesh>
          <mesh position={[s * (half + 0.7), 1.0, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 0.12, 2 * half + 2.6]} /><meshStandardMaterial {...WOOD} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** Guindastes trepadores: sobem nas pernas NO e SE junto com a frente de montagem. */
export const Cranes: React.FC = () => {
  const frame = useCurrentFrame();
  const on = clamp(track("cranes.on", frame, 0), 0, 1);
  const ironY = ironHeight(clamp(track("tower.build", frame, 0), 0, 1));
  if (on <= 0.002) return null;
  const y = Math.min(Math.max(ironY, PIER_TOP + 3), TOP_Y - 10);
  const swing = Math.sin(frame / 23) * 0.35;
  const leg = (sx: number, sz: number) => {
    const c = legCenter(y), h = legHalf(y);
    return [sx * (c + h - 0.7), y, sz * (c + h - 0.7)] as [number, number, number];
  };
  const Crane: React.FC<{ sx: number; sz: number; yaw: number }> = ({ sx, sz, yaw }) => (
    <group position={leg(sx, sz)} rotation={[0, yaw + swing, 0]} scale={[1, Math.min(1, on * 1.5), 1]}>
      <mesh position={[0, 3.5, 0]} castShadow><boxGeometry args={[0.5, 7, 0.5]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
      <mesh position={[2.6, 7.2, 0]} rotation={[0, 0, -0.5]} castShadow><boxGeometry args={[6, 0.35, 0.35]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
      <mesh position={[-1.3, 7.2, 0]} rotation={[0, 0, 0.35]} castShadow><boxGeometry args={[2.6, 0.3, 0.3]} /><meshStandardMaterial {...WOOD_DARK} /></mesh>
      <mesh position={[5.1, 4.6, 0]}><boxGeometry args={[0.07, 5, 0.07]} /><meshStandardMaterial color="#3a3430" /></mesh>
      <mesh position={[5.1, 1.9, 0]} castShadow><boxGeometry args={[1.4, 0.5, 0.9]} /><meshStandardMaterial {...IRON} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.2, 3.0, 0]} rotation={[0, 0, s * 0.95]}><boxGeometry args={[0.18, 5, 0.18]} /><meshStandardMaterial {...WOOD} /></mesh>
      ))}
    </group>
  );
  return (
    <group>
      <Crane sx={-1} sz={-1} yaw={-2.4} />
      <Crane sx={1} sz={1} yaw={0.7} />
    </group>
  );
};

/** Meia-largura externa da torre (para rótulos). */
export const towerHalf = halfWidth;
