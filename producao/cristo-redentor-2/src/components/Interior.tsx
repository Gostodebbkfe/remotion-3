import { useCurrentFrame } from "remotion";
import { isVisible, track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";

// Interior do monumento (cena 5, corte transversal): 13 lajes como um prédio de 13 andares, as duas
// vigas dos braços saindo em balanço (balançam antes de "travar") e as setas de força na raiz.

export const FLOORS = 13;
export const floorY = (i: number) => 22.6 + (i * 5.2) / (FLOORS - 1);
export const BEAM_Y = 28.0;

export const Interior: React.FC = () => {
  const frame = useCurrentFrame();
  if (!isVisible("floors", frame)) return null;
  const cut = track("cut.reveal", frame);
  const light = track("floors.light", frame);
  const wobble = track("beams.wobble", frame);
  const lock = track("beams.lock", frame);
  const arrows = track("arrows.reveal", frame);
  const lit = Math.floor(light + 1e-6);
  const showFloors = cut > 0.01;
  return (
    <group>
      {showFloors
        ? Array.from({ length: FLOORS }, (_, i) => {
            const on = i < lit;
            return (
              <mesh key={i} position={[0, floorY(i), 0]} castShadow>
                <boxGeometry args={[1.9 - i * 0.045, 0.1, 0.85]} />
                <meshStandardMaterial color={on ? PALETTE.warning : PALETTE.rebar} emissive={on ? PALETTE.warning : "#000000"} emissiveIntensity={on ? 0.5 : 0} {...MATTE} />
              </mesh>
            );
          })
        : null}
      {[1, -1].map((side) => {
        const ang = 0.055 * Math.sin(frame * 0.45) * wobble * side;
        return (
          <group key={side} position={[side * 0.4, BEAM_Y, 0]} rotation={[0, 0, ang]}>
            <mesh position={[side * 1.3, 0, 0]} castShadow>
              {/* contida no bloco dos braços da casca (x até ±3,0; a casca vai até ±3,15) */}
              <boxGeometry args={[2.6, 0.4, 0.4]} />
              <meshStandardMaterial color={lock > 0.5 ? PALETTE.concrete : PALETTE.concreteDark} {...MATTE} />
            </mesh>
          </group>
        );
      })}
      {arrows > 0.001
        ? [1, -1].map((side) => (
            <mesh key={`a${side}`} position={[side * 1.15, BEAM_Y, 0]} rotation={[0, 0, (side * Math.PI) / 2]} scale={Math.max(0.001, arrows)} castShadow>
              <coneGeometry args={[0.16, 0.46, 6]} />
              <meshStandardMaterial color={PALETTE.alpinist} emissive={PALETTE.alpinist} emissiveIntensity={0.35} {...MATTE} />
            </mesh>
          ))
        : null}
    </group>
  );
};
