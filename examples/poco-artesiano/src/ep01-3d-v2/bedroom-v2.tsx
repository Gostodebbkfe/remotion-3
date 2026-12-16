import { RoundedBox } from "@react-three/drei";
import React from "react";
import { fabricTexture, skyTexture, wallArtTexture, wallTexture, woodTexture } from "./textures";

// ————— Quarto v2 —————
// Contrato espacial IDÊNTICO à v1 (ROOM, cortina lenVar, janela a leste,
// cama a oeste, tapete e pontos de contato preservados) com qualidade visual
// elevada: texturas procedurais, painéis na porta, edredum com dobras,
// 2 travesseiros, criado-mudo com livro, quadro, relógio, luminária de canto,
// janela com peitoril/mullions duplos + skyline enriquecido e cortina com
// pregos verticais e anéis.

export const ROOM = {
  w: 5.0, // x ∈ [-2.5, 2.5]
  d: 4.4, // z ∈ [-2.2, 2.2]
  h: 2.7,
  win: { z0: -0.45, z1: 1.25, y0: 0.95, y1: 2.15 },
  rod: { x: 2.42, y: 2.24, z0: -0.55, z1: 1.35 },
  curtainFixedZ: -0.45,
  curtainLenClosed: 1.62,
  gripY: 1.34,
};

// compat API (anim usa as versões da v1 — mesmas fórmulas)
export const curtainEdgeZ = (lenVar: number): number => ROOM.curtainFixedZ + lenVar;
export const curtainLenAt = (pull: number): number =>
  ROOM.curtainLenClosed - pull * (ROOM.curtainLenClosed - 0.75);

const M = {
  wall: "#232833",
  floor: "#3a332c",
  trim: "#2c313b",
  bedWood: "#4a4038",
  sheet: "#aab0bc",
  blanket: "#565f70",
  pillow: "#c3c8d1",
  curtain: "#a6acb6",
  rod: "#7d838d",
  door: "#3b3630",
  metal: "#9aa0a8",
  rug: "#4a4f5c",
  table: "#463c33",
  lampShade: "#d8c9a8",
};

const fabricMap = fabricTexture();
const wallMap = wallTexture();
const woodMap = woodTexture();
const artMap = wallArtTexture();
const skyMap = skyTexture();

const Wall: React.FC<{ position: [number, number, number]; rotation: [number, number, number]; w: number; h: number }> = ({
  position, rotation, w, h,
}) => (
  <mesh position={position} rotation={rotation} receiveShadow>
    <planeGeometry args={[w, h]} />
    <meshStandardMaterial color={M.wall} roughness={1} side={2} map={wallMap} />
  </mesh>
);

export const RoomV2: React.FC = () => {
  const halfW = ROOM.w / 2;
  const halfD = ROOM.d / 2;
  const { z0, z1, y0, y1 } = ROOM.win;
  return (
    <group>
      {/* piso de madeira */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM.w, ROOM.d]} />
        <meshStandardMaterial color={M.floor} roughness={0.62} metalness={0.05} map={woodMap} />
      </mesh>
      {/* tapete macio com borda */}
      <RoundedBox args={[3.3, 0.02, 1.8]} radius={0.02} smoothness={2} position={[0.2, 0.01, 0.72]} receiveShadow>
        <meshStandardMaterial color={M.rug} roughness={1} map={fabricMap} />
      </RoundedBox>
      <RoundedBox args={[3.0, 0.012, 1.5]} radius={0.01} smoothness={2} position={[0.2, 0.024, 0.72]} receiveShadow>
        <meshStandardMaterial color="#8a7c68" roughness={1} map={fabricMap} />
      </RoundedBox>

      {/* paredes (frente = leste com janela recortada) */}
      <Wall position={[-halfW, ROOM.h / 2, 0]} rotation={[0, Math.PI / 2, 0]} w={ROOM.d} h={ROOM.h} />
      <Wall position={[0, ROOM.h / 2, -halfD]} rotation={[0, 0, 0]} w={ROOM.w} h={ROOM.h} />
      <Wall position={[0, ROOM.h / 2, halfD]} rotation={[0, Math.PI, 0]} w={ROOM.w} h={ROOM.h} />
      {(() => {
        const x = halfW;
        const band = (cy: number, cz: number, sw: number, sh: number, key: string) => (
          <mesh key={key} position={[x, cy, cz]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[sw, sh]} />
            <meshStandardMaterial color={M.wall} roughness={1} side={2} map={wallMap} />
          </mesh>
        );
        return (
          <group>
            {band(y0 / 2, 0, ROOM.d, y0, "below")}
            {band((y1 + ROOM.h) / 2, 0, ROOM.d, ROOM.h - y1, "above")}
            {band((y0 + y1) / 2, (z0 - halfD) / 2, z0 + halfD, y1 - y0, "north")}
            {band((y0 + y1) / 2, (z1 + halfD) / 2, halfD - z1, y1 - y0, "south")}
          </group>
        );
      })()}

      {/* rodapés */}
      {[[-halfW + 0.02, 0, 0, Math.PI / 2], [0, 0, -halfD + 0.02, 0], [0, 0, halfD - 0.02, Math.PI]].map((b, i) => (
        <mesh key={i} position={[b[0], 0.05, b[2]]} rotation={[0, b[3], 0]} receiveShadow>
          <boxGeometry args={[i === 0 ? ROOM.d : ROOM.w, 0.1, 0.03]} />
          <meshStandardMaterial color={M.trim} roughness={0.95} />
        </mesh>
      ))}

      {/* cama (parede oeste), cabeça ao norte */}
      <group position={[-1.75, 0, 0.78]}>
        <RoundedBox args={[1.24, 0.3, 1.78]} radius={0.03} smoothness={2} position={[0, 0.22, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={M.bedWood} roughness={0.85} map={woodMap} />
        </RoundedBox>
        <RoundedBox args={[1.16, 0.24, 1.7]} radius={0.06} smoothness={3} position={[0, 0.46, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={M.sheet} roughness={1} map={fabricMap} />
        </RoundedBox>
        {/* lençol por cima */}
        <RoundedBox args={[1.13, 0.05, 1.66]} radius={0.02} smoothness={2} position={[0, 0.585, 0.02]}>
          <meshStandardMaterial color="#c3c9d2" roughness={1} map={fabricMap} />
        </RoundedBox>
        {/* cobertor com dobras */}
        <group position={[0, 0.63, 0.38]}>
          <RoundedBox args={[1.18, 0.1, 0.92]} radius={0.045} smoothness={3} castShadow receiveShadow>
            <meshStandardMaterial color={M.blanket} roughness={1} map={fabricMap} />
          </RoundedBox>
          <mesh position={[-0.2, 0.05, -0.1]} rotation={[0, 0.25, Math.PI / 2]} scale={[1, 1, 0.6]}>
            <capsuleGeometry args={[0.03, 0.7, 4, 10]} />
            <meshStandardMaterial color="#4d5666" roughness={1} />
          </mesh>
          <mesh position={[0.26, 0.045, 0.14]} rotation={[0, -0.2, Math.PI / 2]} scale={[1, 1, 0.55]}>
            <capsuleGeometry args={[0.026, 0.55, 4, 10]} />
            <meshStandardMaterial color="#5d6779" roughness={1} />
          </mesh>
        </group>
        {/* travesseiros */}
        <RoundedBox args={[0.78, 0.14, 0.4]} radius={0.06} smoothness={3} position={[0, 0.65, -0.6]} rotation={[0, 0.05, 0]} castShadow>
          <meshStandardMaterial color={M.pillow} roughness={1} map={fabricMap} />
        </RoundedBox>
        <RoundedBox args={[0.5, 0.12, 0.32]} radius={0.05} smoothness={3} position={[0.12, 0.69, -0.5]} rotation={[0, -0.12, 0.05]} castShadow>
          <meshStandardMaterial color="#b9bec8" roughness={1} map={fabricMap} />
        </RoundedBox>
        {/* cabeceira */}
        <RoundedBox args={[1.26, 0.72, 0.07]} radius={0.03} smoothness={2} position={[0, 0.62, -0.89]} castShadow>
          <meshStandardMaterial color={M.bedWood} roughness={0.85} map={woodMap} />
        </RoundedBox>
      </group>

      {/* criado-mudo + luminária + livro */}
      <group position={[-2.2, 0, -0.35]}>
        <RoundedBox args={[0.42, 0.44, 0.4]} radius={0.02} smoothness={2} position={[0, 0.22, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={M.table} roughness={0.9} map={woodMap} />
        </RoundedBox>
        <mesh position={[0.215, 0.3, 0]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.16, 8]} />
          <meshStandardMaterial color={M.metal} roughness={0.5} metalness={0.5} />
        </mesh>
        {/* livro */}
        <group position={[-0.06, 0.47, 0.05]} rotation={[0, 0.3, 0]}>
          <RoundedBox args={[0.2, 0.045, 0.26]} radius={0.008} smoothness={2}>
            <meshStandardMaterial color="#6e4a3d" roughness={0.9} />
          </RoundedBox>
          <mesh position={[0.101, 0, 0]}>
            <boxGeometry args={[0.01, 0.038, 0.24]} />
            <meshStandardMaterial color="#d9d2c2" roughness={1} />
          </mesh>
        </group>
        {/* luminária */}
        <mesh position={[0.08, 0.55, -0.06]} castShadow>
          <cylinderGeometry args={[0.03, 0.05, 0.2, 10]} />
          <meshStandardMaterial color={M.metal} roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0.08, 0.7, -0.06]} castShadow>
          <cylinderGeometry args={[0.1, 0.13, 0.12, 14]} />
          <meshStandardMaterial color={M.lampShade} roughness={0.9} emissive="#ffd9a0" emissiveIntensity={0.55} />
        </mesh>
        <pointLight position={[0.08, 0.66, -0.06]} intensity={0.5} distance={2.4} decay={2} color="#ffd9a0" />
      </group>

      {/* porta na parede norte (com painéis) */}
      <group position={[-0.9, 0, -halfD + 0.03]}>
        <mesh position={[0, 1.02, 0]} receiveShadow>
          <planeGeometry args={[0.98, 2.04]} />
          <meshStandardMaterial color={M.door} roughness={0.9} map={woodMap} />
        </mesh>
        <mesh position={[0, 1.5, 0.012]}>
          <planeGeometry args={[0.66, 0.78]} />
          <meshStandardMaterial color="#322e29" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.55, 0.012]}>
          <planeGeometry args={[0.66, 0.66]} />
          <meshStandardMaterial color="#322e29" roughness={0.9} />
        </mesh>
        <mesh position={[0.34, 1.0, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />
          <meshStandardMaterial color={M.metal} roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, 1.05, -0.01]}>
          <boxGeometry args={[1.1, 2.16, 0.04]} />
          <meshStandardMaterial color={M.trim} roughness={0.95} />
        </mesh>
      </group>

      {/* quadro acima da cama (parede oeste) */}
      <group position={[-halfW + 0.04, 1.72, 0.78]} rotation={[0, Math.PI / 2, 0]}>
        <RoundedBox args={[0.6, 0.46, 0.03]} radius={0.008} smoothness={2}>
          <meshStandardMaterial color="#312a22" roughness={0.85} map={woodMap} />
        </RoundedBox>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.54, 0.4]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} map={artMap} />
        </mesh>
      </group>

      {/* relógio (parede norte) */}
      <group position={[1.1, 2.0, -halfD + 0.03]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.04, 24]} />
          <meshStandardMaterial color="#3f444b" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <circleGeometry args={[0.132, 24]} />
          <meshStandardMaterial color="#ece7dc" roughness={0.9} />
        </mesh>
        <mesh position={[0.038, 0.01, 0.028]} rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.08, 0.012, 0.006]} />
          <meshStandardMaterial color="#22252a" roughness={0.6} />
        </mesh>
        <mesh position={[-0.02, 0.05, 0.028]} rotation={[0, 0, 1.0]}>
          <boxGeometry args={[0.1, 0.01, 0.005]} />
          <meshStandardMaterial color="#22252a" roughness={0.6} />
        </mesh>
      </group>

      {/* luminária de canto (canto sudoeste) */}
      <group position={[-2.2, 0, 1.75]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.17, 0.04, 16]} />
          <meshStandardMaterial color="#3f444b" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 1.56, 10]} />
          <meshStandardMaterial color="#3f444b" roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0, 1.62, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.22, 0.26, 18]} />
          <meshStandardMaterial color="#ded3b6" roughness={0.95} emissive="#ffe2ae" emissiveIntensity={0.22} />
        </mesh>
        <pointLight position={[0, 1.55, 0]} intensity={0.45} distance={3.0} decay={2} color="#ffd9a0" />
      </group>
    </group>
  );
};

// ————— janela (leste) + mundo lá fora —————
export const WindowV2: React.FC = () => {
  const halfW = ROOM.w / 2;
  const { z0, z1, y0, y1 } = ROOM.win;
  const cz = (z0 + z1) / 2;
  const cy = (y0 + y1) / 2;
  const wz = z1 - z0;
  const wh = y1 - y0;
  const trimMat = <meshStandardMaterial color={M.trim} roughness={0.95} map={wallMap} />;
  return (
    <group>
      {/* moldura + vidro + cruz (contrato da v1) */}
      <mesh position={[halfW, cy, cz]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[wz + 0.1, wh + 0.1]} />
        {trimMat}
      </mesh>
      <mesh position={[halfW - 0.02, cy, cz]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[wz - 0.08, wh - 0.08]} />
        <meshStandardMaterial color="#7d93b8" roughness={0.18} metalness={0.2} transparent opacity={0.4} emissive="#41597f" emissiveIntensity={0.45} />
      </mesh>
      {/* cruz horizontal + duplo vertical (mullions) */}
      <mesh position={[halfW - 0.03, cy, cz]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[wz - 0.06, 0.05]} />
        {trimMat}
      </mesh>
      {[cz - 0.42, cz, cz + 0.42].map((mz) => (
        <mesh key={mz} position={[halfW - 0.03, cy, mz]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.05, wh - 0.06]} />
          {trimMat}
        </mesh>
      ))}
      {/* peitoril interno */}
      <RoundedBox args={[0.16, 0.05, wz + 0.14]} radius={0.015} smoothness={2}
        position={[halfW - 0.07, y0 - 0.02, cz]} receiveShadow castShadow>
        <meshStandardMaterial color="#343a45" roughness={0.9} map={wallMap} />
      </RoundedBox>

      {/* vista lá fora: fundo noturno + prédios com janelas acesas */}
      <group position={[halfW + 1.6, 0, 0]}>
        <mesh position={[0.6, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[11, 6.0]} />
          <meshBasicMaterial map={skyMap} toneMapped={false} />
        </mesh>
        {[
          { z: -1.6, h: 3.4, w: 1.4 },
          { z: 0.6, h: 4.4, w: 1.8 },
          { z: 2.6, h: 2.9, w: 1.2 },
          { z: -3.4, h: 4.9, w: 1.5 },
          { z: 4.2, h: 3.8, w: 1.6 },
        ].map((b, i) => (
          <group key={i} position={[0.9 + (i % 2) * 0.2, 0, b.z]}>
            <mesh position={[0, b.h / 2, 0]}>
              <boxGeometry args={[b.w, b.h, 0.9]} />
              <meshStandardMaterial color="#141a24" roughness={1} />
            </mesh>
            {[
              [-0.3, b.h - 0.7], [0.25, b.h - 1.5], [-0.1, b.h - 2.2], [0.3, b.h - 2.9],
            ]
              .filter((w) => w[1] > 0.4)
              .map((w, j) => (
                <mesh key={j} position={[w[0] * 0.7, w[1], -0.46]} rotation={[0, Math.PI, 0]}>
                  <planeGeometry args={[0.22, 0.3]} />
                  <meshStandardMaterial color="#e8c47a" emissive="#e8c47a" emissiveIntensity={1.6} />
                </mesh>
              ))}
          </group>
        ))}
      </group>
    </group>
  );
};

// ————— cortina v2: mesma dinâmica da v1 (lenVar) + pregos + tecido —————
export const CurtainV2: React.FC<{ lenVar: number }> = ({ lenVar }) => {
  const base = ROOM.curtainLenClosed;
  const height = 1.55;
  const centerZ = ROOM.curtainFixedZ + lenVar / 2;
  const uPos = [-0.7, -0.35, 0, 0.35, 0.7];
  return (
    <group position={[ROOM.rod.x - 0.05, ROOM.rod.y - 0.06 - height / 2, centerZ]} rotation={[0, Math.PI / 2, 0]}>
      <mesh scale={[lenVar / base, 1, 1]} castShadow receiveShadow>
        <planeGeometry args={[base, height, 22, 1]} />
        <meshStandardMaterial color="#b2b8c2" roughness={1} side={2} map={fabricMap}
          emissive="#39434f" emissiveIntensity={0.5} />
      </mesh>
      {/* pregas verticais sutis (volume do tecido) */}
      {uPos.map((u) => (
        <mesh key={`p${u}`} position={[u * lenVar * 0.5, -0.02, -0.03]} scale={[lenVar / base, 1, 1]} castShadow>
          <capsuleGeometry args={[0.011, height - 0.16, 4, 8]} />
          <meshStandardMaterial color="#aab0ba" roughness={1} map={fabricMap}
            emissive="#39434f" emissiveIntensity={0.5} />
        </mesh>
      ))}
      {/* anéis no topo */}
      {uPos.map((u, i) => (
        <mesh key={i} position={[u * lenVar * 0.5, height / 2 - 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.03, 0.008, 6, 12]} />
          <meshStandardMaterial color={M.rod} roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
      {/* ganchos na barra */}
      {uPos.map((u) => (
        <mesh key={`h${u}`} position={[u * lenVar * 0.5, height / 2 + 0.03, 0]}>
          <torusGeometry args={[0.035, 0.007, 6, 12]} />
          <meshStandardMaterial color={M.rod} roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
};
