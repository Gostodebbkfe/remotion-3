// Machu Picchu — o que ninguém vê: um "testemunho" do subsolo extraído ao lado da encosta leste
// (legível de qualquer câmera, sem furar o platô): camadas do terraço/platô — solo fértil →
// areia → cascalho → lascas brancas de granito (o dreno profundo) — com os tubos de dreno
// atravessando. cut.open ergue o bloco; cut.layers revela as camadas; cut.off recolhe;
// ghost.on (s8) reaparece translúcido + o volume subterrâneo em wireframe sob a cidade.
import { useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";

const LAYERS: Array<{ h: number; c: string }> = [
  { h: 1.4, c: PALETTE.soil },
  { h: 2.0, c: PALETTE.sand },
  { h: 2.6, c: PALETTE.gravel },
  { h: 4.0, c: PALETTE.chips },
];
const X = 150; // posição do testemunho, a leste do muro da cidade
const Z = -20;
const W = 44;
const D = 120;

export const Underground: React.FC = () => {
  const frame = useCurrentFrame();
  const open = track("cut.open", frame, 0) * track("cut.off", frame, 1);
  const layers = track("cut.layers", frame, 0);
  const ghost = track("ghost.on", frame, 0);
  const drains = track("drains.build", frame, 0);
  const flow = track("filter.flow", frame, 0);
  const a = Math.max(open, ghost * 0.8);
  if (a <= 0.02) return null;
  const opacity = ghost > open ? 0.55 : 0.97;
  const lift = ghost * 26;
  let y = -0.2;
  return (
    <group>
      {ghost > 0.02 ? (
        <group>
          {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([sx, sz]) => (
            <mesh key={`${sx}${sz}`} position={[X + (sx * W) / 2, lift / 2 - 2, Z + (sz * D) / 2]}>
              <cylinderGeometry args={[0.35, 0.35, lift + 4, 5]} />
              <meshBasicMaterial color={PALETTE.accent} transparent opacity={0.35 * ghost} />
            </mesh>
          ))}
        </group>
      ) : null}
      <group position={[0, lift, 0]} scale={[1, Math.max(0.01, open > 0.01 ? open : ghost), 1]}>
        {LAYERS.map((L, i) => {
          const p = Math.min(1, Math.max(0, layers * LAYERS.length - i));
          y -= L.h;
          const yc = y + L.h / 2;
          return (
            <mesh key={i} position={[X, yc, Z]} scale={[W, L.h * Math.max(0.01, p), D]}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color={L.c} transparent opacity={opacity} {...MATTE} />
            </mesh>
          );
        })}
        {/* drenos subterrâneos atravessando o cascalho */}
        {drains > 0.02 ? (
          <group scale={[Math.max(0.01, drains), 1, 1]}>
            {[-55, -20, 15, 50].flatMap((dz) =>
              [X + W / 2 + 0.5, X - W / 2 - 0.5].map((xx) => (
                <mesh key={`${dz}-${xx}`} position={[xx, -4.6, Z + dz]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[1.2, 1.2, D * 0.95, 6]} />
                  <meshStandardMaterial color={PALETTE.chips} transparent opacity={opacity} {...MATTE} />
                </mesh>
              )),
            )}
          </group>
        ) : null}
        {/* água filtrando pelas camadas (s4) */}
        {flow > 0.02 ? (
          <group>
            {[0, 1, 2].map((i) => (
              <mesh key={i} position={[X + W / 2 + 1.2, -1 - ((flow * 9 + i * 2.5) % 9), Z - 30 + i * 30]}>
                <sphereGeometry args={[0.9, 6, 6]} />
                <meshStandardMaterial color={PALETTE.pool} transparent opacity={0.85} />
              </mesh>
            ))}
          </group>
        ) : null}
      </group>
      {/* base de apoio: ancora o testemunho na encosta */}
      <mesh position={[X, -18, Z]} scale={[W * 0.9, 16, D * 0.9]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.graniteDark} transparent opacity={opacity} {...MATTE} />
      </mesh>
      {/* fantasma (s8): o volume subterrâneo sob a cidade inteira */}
      {ghost > 0.02 ? (
        <mesh position={[0, -7, -10]}>
          <boxGeometry args={[170, 12, 180]} />
          <meshStandardMaterial color={PALETTE.accent} transparent opacity={0.22 * ghost} wireframe />
        </mesh>
      ) : null}
    </group>
  );
};
