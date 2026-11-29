import { PALETTE, METAL, MATTE } from "../theme";
import { ENGINE } from "../data/scenes";
import { clamp } from "../utils/animation";
import { R, ROD, bankSign, pairZ, pistonTopness, pistonTravel, pinPosition } from "./kinematics";

// Peças do motor boxer em low-poly, todas derivadas da cinemática (kinematics.ts).
// Leitura visual: cada par tem uma RODA DE MANIVELA (disco) com o pino fora do centro; a biela
// liga o pino ao pistão, que corre dentro de um cilindro translúcido com aletas e cabeçote escuro.

const PISTON_R = 0.33;
const PISTON_LEN = 0.42;
const SLEEVE_R = PISTON_R + 0.07;
const WEB_R = 0.62;

/** Virabrequim: eixo, duas rodas de manivela (uma por par) e os pinos. */
export const Crankshaft: React.FC<{ theta: number; appear?: number }> = ({ theta, appear = 1 }) => {
  const pins = ([0, 1] as const).map((i) => pinPosition(theta, i));
  return (
    <group scale={clamp(appear, 0, 1)}>
      {/* eixo principal */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.11, 0.11, ENGINE.bankOffset * 2 + 1.5, 12, 1]} />
        <meshStandardMaterial {...METAL} color={PALETTE.steelDark} />
      </mesh>
      {([0, 1] as const).map((i) => {
        const pin = pins[i];
        const z = pairZ(i === 0 ? 0 : 1);
        const a = Math.atan2(pin[1], pin[0]);
        return (
          <group key={i} position={[0, 0, z]}>
            {/* roda de manivela: disco com recorte (dois setores) → rotação bem visível */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[WEB_R, WEB_R, 0.1, 16, 1]} />
              <meshStandardMaterial {...METAL} color={PALETTE.crank} />
            </mesh>
            {[0, Math.PI].map((k) => (
              <mesh key={k} position={[Math.cos(a + k) * (WEB_R * 0.55), Math.sin(a + k) * (WEB_R * 0.55), 0]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[WEB_R * 0.42, WEB_R * 0.42, 0.12, 8, 1]} />
                <meshStandardMaterial {...MATTE} color={PALETTE.graphite} />
              </mesh>
            ))}
            {/* contrapeso oposto ao pino */}
            <mesh position={[-Math.cos(a) * WEB_R * 0.45, -Math.sin(a) * WEB_R * 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[WEB_R * 0.5, WEB_R * 0.5, 0.13, 10, 1]} />
              <meshStandardMaterial {...MATTE} color={PALETTE.steelDark} />
            </mesh>
            {/* pino de manivela */}
            <mesh position={[pin[0], pin[1], 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.085, 0.085, 0.5, 10, 1]} />
              <meshStandardMaterial {...METAL} color={PALETTE.gold} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** Pistão: corpo curto, coroa clara e anéis; corre no eixo ±X do seu banco. */
export const PistonPart: React.FC<{ theta: number; index: 0 | 1 | 2 | 3; appear?: number; glow?: number }> = ({
  theta,
  index,
  appear = 1,
  glow = 0,
}) => {
  const s = pistonTravel(theta, index);
  const sign = bankSign(index);
  const z = pairZ(index);
  const top = pistonTopness(theta, index);
  if (appear <= 0.001) return null;
  return (
    <group position={[sign * s, 0, z]} scale={clamp(appear, 0, 1)}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[PISTON_R, PISTON_R, PISTON_LEN, 12, 1]} />
        <meshStandardMaterial {...MATTE} color={PALETTE.piston} />
      </mesh>
      {/* anéis escuros */}
      {[0.16, 0.05].map((d) => (
        <mesh key={d} position={[sign * (PISTON_LEN * d), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[PISTON_R + 0.015, PISTON_R + 0.015, 0.045, 12, 1]} />
          <meshStandardMaterial {...METAL} color={PALETTE.pistonRing} />
        </mesh>
      ))}
      {/* coroa (topo, virada para fora) — acende na combustão */}
      <mesh position={[sign * (PISTON_LEN / 2 + 0.015), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[PISTON_R * 0.9, PISTON_R * 0.9, 0.035, 12, 1]} />
        <meshStandardMaterial
          color={glow > 0.02 ? PALETTE.flame : PALETTE.alloy}
          emissive={PALETTE.flame}
          emissiveIntensity={glow * (0.4 + 2.2 * top)}
          roughness={0.4}
          metalness={0.3}
          flatShading
        />
      </mesh>
    </group>
  );
};

/** Cilindro: jaqueta translúcida azul-aço com aletas + cabeçote escuro no topo. */
export const CylinderJacket: React.FC<{ index: 0 | 1 | 2 | 3; appear?: number }> = ({ index, appear = 1 }) => {
  const sign = bankSign(index);
  const z = pairZ(index);
  const xCenter = sign * (R + ROD * 0.52);
  if (appear <= 0.001) return null;
  return (
    <group position={[xCenter, 0, z]} scale={clamp(appear, 0, 1)}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[SLEEVE_R, SLEEVE_R, ENGINE.cylinderLen, 14, 1, true]} />
        <meshStandardMaterial color={PALETTE.cobalt} transparent opacity={0.34} roughness={0.25} metalness={0.55} side={2} flatShading />
      </mesh>
      {[-0.46, -0.2, 0.06, 0.32].map((k) => (
        <mesh key={k} position={[k * ENGINE.cylinderLen, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[SLEEVE_R + 0.045, 0.022, 4, 16]} />
          <meshStandardMaterial {...METAL} color={PALETTE.steel} />
        </mesh>
      ))}
      {/* cabeçote: bloco escuro que fecha a ponta do cilindro */}
      <mesh position={[sign * (ENGINE.cylinderLen / 2 + 0.09), 0, 0]}>
        <boxGeometry args={[0.24, SLEEVE_R * 2.5, SLEEVE_R * 2.4]} />
        <meshStandardMaterial {...MATTE} color={PALETTE.graphite} />
      </mesh>
      {/* janela da câmara de combustão */}
      <mesh position={[sign * (ENGINE.cylinderLen / 2 + 0.215), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[PISTON_R * 0.62, PISTON_R * 0.62, 0.02, 10, 1]} />
        <meshStandardMaterial color={PALETTE.amber} emissive={PALETTE.amber} emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
};

/** Biela: haste do pino do virabrequim à saia do pistão. */
export const ConRod: React.FC<{ theta: number; index: 0 | 1 | 2 | 3; appear?: number; highlight?: number }> = ({
  theta,
  index,
  appear = 1,
  highlight = 0,
}) => {
  const pin = pinPosition(theta, index);
  const sign = bankSign(index);
  const s = pistonTravel(theta, index);
  const px = sign * (s - PISTON_LEN / 2 - 0.03);
  const dx = px - pin[0];
  const dy = pin[1];
  const len = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  if (appear <= 0.001) return null;
  return (
    <group position={[pin[0], 0, pin[2]]} rotation={[0, 0, angle]} scale={[clamp(appear, 0, 1), clamp(appear, 0, 1), 1]}>
      <mesh position={[len / 2, 0, 0]}>
        <boxGeometry args={[len, 0.18, 0.13]} />
        <meshStandardMaterial
          {...METAL}
          color={highlight > 0.3 ? PALETTE.gold : PALETTE.rod}
          emissive={PALETTE.gold}
          emissiveIntensity={highlight * 0.6}
        />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.13, 0.22, 12, 1]} />
        <meshStandardMaterial {...METAL} color={PALETTE.steelDark} />
      </mesh>
    </group>
  );
};

/** Cárter: berço discreto embaixo (não esconde o virabrequim nem vira "laje" no quadro). */
export const Crankcase: React.FC<{ appear?: number }> = ({ appear = 1 }) => {
  if (appear <= 0.001) return null;
  const w = 2.6;
  const d = ENGINE.bankOffset * 2 + 0.34;
  return (
    <group scale={clamp(appear, 0, 1)} position={[0, -1.12, 0]}>
      <mesh>
        <boxGeometry args={[w, 0.22, d]} />
        <meshStandardMaterial {...MATTE} color={PALETTE.graphite} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 0.17, (s * d) / 2]}>
          <boxGeometry args={[w, 0.14, 0.05]} />
          <meshStandardMaterial {...MATTE} color={PALETTE.steelDark} />
        </mesh>
      ))}
    </group>
  );
};
