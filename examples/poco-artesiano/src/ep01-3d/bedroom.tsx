import { RoundedBox } from "@react-three/drei";
import React from "react";

// Cenário do quarto — kit modular reutilizável (parede, piso, cama, janela com
// cortina, porta, objetos). Estilo cartoon low-poly suave, paleta fria e sombria.

export const ROOM = {
  w: 5.0, // x ∈ [-2.5, 2.5]
  d: 4.4, // z ∈ [-2.2, 2.2]
  h: 2.7,
  // Janela na parede LESTE (x = +2.5)
  win: { z0: -0.45, z1: 1.25, y0: 0.95, y1: 2.15 },
  // Barra da cortina
  rod: { x: 2.42, y: 2.24, z0: -0.55, z1: 1.35 },
  // Borda fixa (norte) e curso da cortina
  curtainFixedZ: -0.45,
  curtainLenClosed: 1.62,
  gripY: 1.34,
};

const M = {
  wall: "#232833",
  wallDark: "#1d222b",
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

export const Wall: React.FC<{ position: [number, number, number]; rotation: [number, number, number]; w: number; h: number }> = ({
  position, rotation, w, h,
}) => (
  <mesh position={position} rotation={rotation} receiveShadow>
    <planeGeometry args={[w, h]} />
    <meshStandardMaterial color={M.wall} roughness={0.95} side={2} />
  </mesh>
);

export const Bedroom: React.FC = () => {
  const halfW = ROOM.w / 2;
  const halfD = ROOM.d / 2;
  return (
    <group>
      {/* Piso (madeira escura) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM.w, ROOM.d]} />
        <meshStandardMaterial color={M.floor} roughness={0.9} />
      </mesh>
      {/* Tapete macio — cobre cama, trajeto até a janela (contraste sob os pés) */}
      <RoundedBox args={[3.3, 0.02, 1.8]} radius={0.02} smoothness={2} position={[0.2, 0.01, 0.72]} receiveShadow>
        <meshStandardMaterial color={M.rug} roughness={1} />
      </RoundedBox>
      <RoundedBox args={[3.0, 0.008, 1.5]} radius={0.01} smoothness={2} position={[0.2, 0.022, 0.72]} receiveShadow>
        <meshStandardMaterial color="#8a7c68" roughness={1} />
      </RoundedBox>

      {/* Paredes (frente = leste com janela recortada) */}
      <Wall position={[-halfW, ROOM.h / 2, 0]} rotation={[0, Math.PI / 2, 0]} w={ROOM.d} h={ROOM.h} />
      <Wall position={[0, ROOM.h / 2, -halfD]} rotation={[0, 0, 0]} w={ROOM.w} h={ROOM.h} />
      <Wall position={[0, ROOM.h / 2, halfD]} rotation={[0, Math.PI, 0]} w={ROOM.w} h={ROOM.h} />
      {/* Parede leste: faixas em volta do vazio da janela */}
      {(() => {
        const x = halfW;
        const { z0, z1, y0, y1 } = ROOM.win;
        const band = (cy: number, cz: number, sw: number, sh: number, key: string) => (
          <mesh key={key} position={[x, cy, cz]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[sw, sh]} />
            <meshStandardMaterial color={M.wall} roughness={0.95} side={2} />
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

      {/* Rodapés */}
      {[[-halfW + 0.02, 0, 0, Math.PI / 2], [0, 0, -halfD + 0.02, 0], [0, 0, halfD - 0.02, Math.PI]].map((b, i) => (
        <mesh key={i} position={[b[0], 0.05, b[2]]} rotation={[0, b[3], 0]} receiveShadow>
          <boxGeometry args={[i === 0 ? ROOM.d : ROOM.w, 0.1, 0.03]} />
          <meshStandardMaterial color={M.trim} roughness={0.9} />
        </mesh>
      ))}

      {/* Cabeceira/estrutura da cama (parede oeste), cabeça ao norte */}
      <group position={[-1.75, 0, 0.78]}>
        {/* base */}
        <RoundedBox args={[1.24, 0.3, 1.78]} radius={0.03} smoothness={2} position={[0, 0.22, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={M.bedWood} roughness={0.85} />
        </RoundedBox>
        {/* colchão */}
        <RoundedBox args={[1.16, 0.24, 1.7]} radius={0.06} smoothness={3} position={[0, 0.46, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={M.sheet} roughness={0.95} />
        </RoundedBox>
        {/* cobertor (dobrado na metade sul) */}
        <RoundedBox args={[1.18, 0.1, 0.92]} radius={0.045} smoothness={3} position={[0, 0.6, 0.38]} castShadow receiveShadow>
          <meshStandardMaterial color={M.blanket} roughness={1} />
        </RoundedBox>
        {/* travesseiro (norte) */}
        <RoundedBox args={[0.78, 0.14, 0.4]} radius={0.06} smoothness={3} position={[0, 0.62, -0.6]} castShadow receiveShadow>
          <meshStandardMaterial color={M.pillow} roughness={1} />
        </RoundedBox>
        {/* cabeceira */}
        <RoundedBox args={[1.26, 0.72, 0.07]} radius={0.03} smoothness={2} position={[0, 0.62, -0.89]} castShadow receiveShadow>
          <meshStandardMaterial color={M.bedWood} roughness={0.85} />
        </RoundedBox>
      </group>

      {/* Mesa de cabeceira + luminária (acento quente) */}
      <group position={[-2.2, 0, -0.35]}>
        <RoundedBox args={[0.42, 0.44, 0.4]} radius={0.02} smoothness={2} position={[0, 0.22, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={M.table} roughness={0.9} />
        </RoundedBox>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.05, 0.2, 10]} />
          <meshStandardMaterial color={M.metal} roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.13, 0.12, 14]} />
          <meshStandardMaterial color={M.lampShade} roughness={0.9} emissive="#ffd9a0" emissiveIntensity={0.55} />
        </mesh>
      </group>

      {/* Porta na parede norte */}
      <group position={[-0.9, 0, -halfD + 0.03]}>
        <mesh position={[0, 1.02, 0]} receiveShadow>
          <planeGeometry args={[0.98, 2.04]} />
          <meshStandardMaterial color={M.door} roughness={0.85} />
        </mesh>
        <mesh position={[0.34, 1.0, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.14, 8]} />
          <meshStandardMaterial color={M.metal} roughness={0.4} metalness={0.6} />
        </mesh>
        {/* batente */}
        <mesh position={[0, 1.05, -0.01]}>
          <boxGeometry args={[1.1, 2.16, 0.04]} />
          <meshStandardMaterial color={M.trim} roughness={0.9} />
        </mesh>
      </group>

      {/* Janela: vidro + moldura + vista noturna */}
      <group position={[halfW, 0, 0]}>
        {/* moldura */}
        <mesh position={[0, (ROOM.win.y0 + ROOM.win.y1) / 2, (ROOM.win.z0 + ROOM.win.z1) / 2]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[ROOM.win.z1 - ROOM.win.z0 + 0.1, ROOM.win.y1 - ROOM.win.y0 + 0.1]} />
          <meshStandardMaterial color={M.trim} roughness={0.9} />
        </mesh>
        {/* vidro (levemente luminoso — luz da rua) */}
        <mesh position={[-0.02, (ROOM.win.y0 + ROOM.win.y1) / 2, (ROOM.win.z0 + ROOM.win.z1) / 2]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[ROOM.win.z1 - ROOM.win.z0 - 0.08, ROOM.win.y1 - ROOM.win.y0 - 0.08]} />
          <meshStandardMaterial color="#7d93b8" roughness={0.25} transparent opacity={0.42} emissive="#41597f" emissiveIntensity={0.5} />
        </mesh>
        {/* cruz horizontal/vertical da moldura */}
        <mesh position={[-0.03, (ROOM.win.y0 + ROOM.win.y1) / 2, (ROOM.win.z0 + ROOM.win.z1) / 2]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[ROOM.win.z1 - ROOM.win.z0 - 0.06, 0.05]} />
          <meshStandardMaterial color={M.trim} roughness={0.9} />
        </mesh>
        <mesh position={[-0.03, (ROOM.win.y0 + ROOM.win.y1) / 2, (ROOM.win.z0 + ROOM.win.z1) / 2]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.05, ROOM.win.y1 - ROOM.win.y0 - 0.06]} />
          <meshStandardMaterial color={M.trim} roughness={0.9} />
        </mesh>
        {/* parapeito interno */}
        <RoundedBox args={[0.16, 0.05, ROOM.win.z1 - ROOM.win.z0 + 0.14]} radius={0.015} smoothness={2}
          position={[-0.07, ROOM.win.y0 - 0.02, (ROOM.win.z0 + ROOM.win.z1) / 2]} receiveShadow castShadow>
          <meshStandardMaterial color={M.trim} roughness={0.9} />
        </RoundedBox>
      </group>

      {/* Vista lá fora: fundo noturno + prédios com janelas acesas */}
      <group position={[halfW + 1.6, 0, 0]}>
        <mesh position={[0.6, 2.2, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[10, 5.5]} />
          <meshStandardMaterial color="#0c1119" roughness={1} />
        </mesh>
        {[
          { z: -1.6, h: 3.4, w: 1.4 },
          { z: 0.6, h: 4.4, w: 1.8 },
          { z: 2.6, h: 2.9, w: 1.2 },
        ].map((b, i) => (
          <group key={i} position={[0.9 + i * 0.15, 0, b.z]}>
            <mesh position={[0, b.h / 2, 0]}>
              <boxGeometry args={[b.w, b.h, 0.9]} />
              <meshStandardMaterial color="#141a24" roughness={1} />
            </mesh>
            {/* janelas acesas */}
            {[
              [-0.3, b.h - 0.7], [0.25, b.h - 1.5], [-0.1, b.h - 2.2],
            ].map((w, j) => (
              <mesh key={j} position={[w[0] * 0.7, w[1], -0.46]} rotation={[0, Math.PI, 0]}>
                <planeGeometry args={[0.22, 0.3]} />
                <meshStandardMaterial color="#e8c47a" emissive="#e8c47a" emissiveIntensity={1.6} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Barra da cortina */}
      <mesh
        position={[ROOM.rod.x, ROOM.rod.y, (ROOM.rod.z0 + ROOM.rod.z1) / 2]}
        rotation={[Math.PI / 2, 0, 0]}
        castShadow
      >
        <cylinderGeometry args={[0.016, 0.016, ROOM.rod.z1 - ROOM.rod.z0, 10]} />
        <meshStandardMaterial color={M.rod} roughness={0.5} metalness={0.5} />
      </mesh>
    </group>
  );
};

// Cortina: painel ondulado que comprime (reúne) para o norte conforme é puxada.
// lenVar = comprimento atual (m). A borda SUL (livre) fica em fixedZ + lenVar.
export const Curtain: React.FC<{ lenVar: number }> = ({ lenVar }) => {
  const base = ROOM.curtainLenClosed;
  const height = 1.55;
  const centerZ = ROOM.curtainFixedZ + lenVar / 2;
  return (
    <group position={[ROOM.rod.x - 0.05, ROOM.rod.y - 0.06 - height / 2, centerZ]} rotation={[0, Math.PI / 2, 0]}>
      <mesh scale={[lenVar / base, 1, 1]} castShadow receiveShadow>
        <planeGeometry args={[base, height, 22, 1]} />
        <meshStandardMaterial color={M.curtain} roughness={1} side={2} />
      </mesh>
      {/* anéis no topo, acompanhando a largura do painel */}
      {[-0.7, -0.35, 0, 0.35, 0.7].map((u, i) => (
        <mesh key={i} position={[u * lenVar * 0.5, height / 2 - 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.03, 0.008, 6, 12]} />
          <meshStandardMaterial color={M.rod} roughness={0.5} metalness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

// Ponto exato da borda livre (onde a mão agarra) — única fonte de verdade.
// Puxão 1,62 → 0,75: borda de z=1,17 até z=0,30 (alcançável pelo braço; janela ~60% aberta).
export const curtainEdgeZ = (lenVar: number): number => ROOM.curtainFixedZ + lenVar;
export const curtainLenAt = (pull: number): number =>
  ROOM.curtainLenClosed - pull * (ROOM.curtainLenClosed - 0.75);
