import { useCurrentFrame } from "remotion";
import { Crankcase, ConRod, Crankshaft, CylinderJacket, PistonPart } from "./Engine";
import { ENGINE, FIRING_ORDER, isVisible, track } from "../data/scenes";
import { PALETTE } from "../theme";
import { clamp, pulse } from "../utils/animation";
import { R, pistonTravel, pistonTopness } from "./kinematics";

// Cenário persistente do motor boxer. Lê as trilhas no frame GLOBAL: o virabrequim gira no mesmo
// ângulo em todos os cortes e cada peça é função pura do frame.

const ORDER = FIRING_ORDER;

/** Chama de combustão no cabeçote do pistão que está no topo do curso. */
const CombustionFlash: React.FC<{ theta: number; strength: number }> = ({ theta, strength }) => {
  if (strength <= 0.01) return null;
  return (
    <group>
      {([0, 1, 2, 3] as const).map((i) => {
        const top = pistonTopness(theta, i);
        const s = pistonTravel(theta, i);
        const sign = i < 2 ? -1 : 1;
        const z = i === 0 || i === 2 ? -ENGINE.bankOffset : ENGINE.bankOffset;
        const lit = clamp((top - 0.72) / 0.28, 0, 1) * strength;
        if (lit <= 0.02) return null;
        return (
          <group key={i} position={[sign * (s + 0.16), 0, z]}>
            <mesh>
              <sphereGeometry args={[0.16 + 0.1 * lit, 8, 6]} />
              <meshStandardMaterial color={PALETTE.flame} emissive={PALETTE.amber} emissiveIntensity={2.2 * lit} transparent opacity={0.85 * lit} flatShading />
            </mesh>
            <pointLight color={PALETTE.flame} intensity={1.6 * lit} distance={2.2} />
          </group>
        );
      })}
    </group>
  );
};

export const World: React.FC = () => {
  const frame = useCurrentFrame();

  const theta = track("crank.angle", frame);
  const caseAppear = clamp(track("case.appear", frame, 1), 0, 1);
  const bankAppear = clamp(track("bank.appear", frame, 1), 0, 1);
  const pistonAppear = clamp(track("piston.appear", frame, 1), 0, 1);
  const separation = clamp(track("bank.separation", frame, 1), 0, 1);
  const rodHighlight = clamp(track("rod.highlight", frame, 0), 0, 1);
  const pinPulse = clamp(track("pin.pulse", frame, 0), 0, 1);
  const combustion = clamp(track("combustion.p1", frame, 0), 0, 1) * 0.65 + clamp(track("combustion.p2", frame, 0), 0, 1) * 0.65;
  const dimAppear = clamp(track("dimension.appear", frame, 0), 0, 1);
  const groundAppear = clamp(track("ground.appear", frame, 0), 0, 1);

  const showCase = isVisible("crankcase", frame);
  const showCrank = isVisible("crank", frame);
  const showBanks = isVisible("bankL", frame) || isVisible("bankR", frame);
  const showPistons = isVisible("pistons", frame);
  const showRods = isVisible("conrods", frame);
  const showCombustion = isVisible("combustion", frame);
  const showMeasures = isVisible("measures", frame);

  // A "separação" abre levemente os bancos: 0 = montado, 1 = em oposição (V raso de 180°).
  const bankSpread = 1 + 0.06 * separation;

  return (
    // motor inclinado para preencher o quadro vertical (eixos X/Y girados no plano da tela)
    <group rotation={[0, 0, -0.26]} position={[0, 0.05, 0]}>
      {showCase ? <Crankcase appear={caseAppear} /> : null}
      {showCrank ? <Crankshaft theta={theta} appear={clamp(caseAppear + 0.2, 0, 1)} /> : null}

      {showBanks ? (
        <group scale={[bankSpread, 1, 1]}>
          {([0, 1, 2, 3] as const).map((i) => (
            <CylinderJacket key={`j${i}`} index={i} appear={bankAppear} />
          ))}
        </group>
      ) : null}

      {showPistons ? (
        <group scale={[bankSpread, 1, 1]}>
          {([0, 1, 2, 3] as const).map((i) => (
            <PistonPart
              key={`p${i}`}
              theta={theta}
              index={i}
              appear={pistonAppear}
              glow={showCombustion ? clamp(combustion * 1.4, 0, 1) : 0.18 + 0.12 * pulse(frame, 50, i * 5)}
            />
          ))}
        </group>
      ) : null}

      {showRods ? (
        <group scale={[bankSpread, 1, 1]}>
          {([0, 1, 2, 3] as const).map((i) => (
            <ConRod key={`r${i}`} theta={theta} index={i} appear={1} highlight={rodHighlight} />
          ))}
        </group>
      ) : null}

      {showCombustion ? <CombustionFlash theta={theta} strength={combustion + 0.35} /> : null}

      {/* aro do pino em destaque (cena 3) */}
      {pinPulse > 0.01 ? (
        <group>
          {[-ENGINE.bankOffset, ENGINE.bankOffset].map((z) => (
            <mesh key={z} position={[R * 0.6, R * 0.62, z]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.2 + 0.16 * pinPulse, 0.022, 4, 16]} />
              <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={1.2 * pinPulse} transparent opacity={0.9 * pinPulse} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* cota do curso (cena 5): barra dupla do centro ao topo do pistão */}
      {showMeasures && dimAppear > 0.01 ? (
        <group scale={dimAppear}>
          {[-ENGINE.bankOffset, ENGINE.bankOffset].map((z) => {
            const s = pistonTravel(theta, z < 0 ? 0 : 1);
            return (
              <group key={z} position={[0, 0, z + 0.02]}>
                <mesh position={[s / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <boxGeometry args={[s, 0.02, 0.02]} />
                  <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={0.6} />
                </mesh>
                {[0, s].map((x, k) => (
                  <mesh key={k} position={[x, 0, 0]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[0.02, 0.22, 0.02]} />
                    <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={0.6} />
                  </mesh>
                ))}
              </group>
            );
          })}
        </group>
      ) : null}

      {/* base/estúdio: piso discreto que aparece na cena final */}
      {groundAppear > 0.01 ? (
        <group position={[0, -1.55, 0]} scale={[1, groundAppear, 1]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[3.4, 3.4, 0.08, 32, 1]} />
            <meshStandardMaterial color={PALETTE.floorTop} roughness={0.9} metalness={0.1} transparent opacity={0.85} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
            <ringGeometry args={[2.9, 3.35, 40]} />
            <meshBasicMaterial color={PALETTE.cobalt} transparent opacity={0.35} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};
