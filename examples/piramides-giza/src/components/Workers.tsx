import { PALETTE } from "../theme";
import { VILLAGE } from "../utils/world";
import { Toon } from "./Toon";

// Trabalhadores low poly (blocos + esfera): a mesma figura serve para puxar o trenó,
// carregar blocos, medir com corda e formar a multidão da cena 11.

export type Pose = "pull" | "carry" | "stand" | "measure" | "raise";

export const Worker: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  pose?: Pose;
  scale?: number;
  band?: string;
  shirt?: string;
}> = ({ position, rotation = [0, 0, 0], pose = "stand", scale = 1, band = PALETTE.woodDark, shirt = PALETTE.linen }) => {
  const lean = pose === "pull" ? 0.38 : pose === "carry" ? 0.08 : pose === "raise" ? -0.08 : 0;
  const armLift = pose === "pull" ? -1.1 : pose === "raise" ? -2.5 : pose === "measure" ? -1.7 : -0.35;
  return (
    <group position={position} rotation={[0, rotation[1], 0]} scale={scale}>
      <group rotation={[lean, 0, 0]}>
        {/* pernas */}
        {[-1, 1].map((s) => (
          <Toon key={s} color={PALETTE.skin} position={[s * 0.055, 0.1, s * 0.04]} rotation={[s * 0.18, 0, 0]} outline={0.03}>
            <boxGeometry args={[0.06, 0.2, 0.07]} />
          </Toon>
        ))}
        {/* tronco: mais estreito na cintura e mais largo nos ombros (o cone puro lia
            como pino de boliche na multidão) */}
        <Toon color={shirt} position={[0, 0.31, 0]} outline={0.035}>
          <cylinderGeometry args={[0.112, 0.082, 0.26, 5]} />
        </Toon>
        {/* ombros */}
        <Toon color={shirt} position={[0, 0.425, 0]} outline={0.03}>
          <boxGeometry args={[0.245, 0.055, 0.115]} />
        </Toon>
        {/* braços */}
        {[-1, 1].map((s) => (
          <Toon key={s} color={PALETTE.skin} position={[s * 0.115, 0.34, 0.03]} rotation={[armLift, 0, s * 0.18]} outline={0.035}>
            <boxGeometry args={[0.05, 0.22, 0.05]} />
          </Toon>
        ))}
        {/* pescoço + cabeça + turbante da equipe */}
        <Toon color={PALETTE.skin} position={[0, 0.468, 0]} outline={0.02}>
          <boxGeometry args={[0.05, 0.03, 0.05]} />
        </Toon>
        <Toon color={PALETTE.skin} position={[0, 0.532, 0]} outline={0.035}>
          <sphereGeometry args={[0.076, 6, 5]} />
        </Toon>
        <Toon color={band} position={[0, 0.566, 0]} rotation={[0.05, 0, 0]} outline={0.012}>
          <sphereGeometry args={[0.075, 6, 4, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        </Toon>
      </group>
    </group>
  );
};

/** Fileira de trabalhadores puxando uma corda rumo a +z (usada atrás do trenó). */
export const PullTeam: React.FC<{
  origin: [number, number, number];
  direction: [number, number];
  count?: number;
  /** deslocamento (frames) aplicado em onda para dar vida ao esforço */
  phase?: number;
  band?: string;
}> = ({ origin, direction, count = 4, phase = 0, band = PALETTE.woodDark }) => {
  const len = Math.hypot(direction[0], direction[1]) || 1;
  const dx = direction[0] / len;
  const dz = direction[1] / len;
  const angle = Math.atan2(dx, dz);
  return (
    <group>
      {Array.from({ length: count }).map((_, i) => {
        const step = 0.3 * Math.floor(i / 2) + 0.26;
        const side = i % 2 === 0 ? -1 : 1;
        const wobble = Math.sin((phase + i * 0.9) / 5) * 0.03;
        return (
          <Worker
            key={i}
            position={[origin[0] + dx * step + dz * 0.16 * side, 0, origin[2] + dz * step - dx * 0.16 * side]}
            rotation={[0, angle, 0]}
            pose="pull"
            band={band}
            scale={1 + wobble}
          />
        );
      })}
    </group>
  );
};

const HUTS: { x: number; z: number; r: number }[] = [
  { x: 0, z: 0, r: 0.42 },
  { x: 0.95, z: 0.45, r: 0.36 },
  { x: -0.9, z: 0.35, r: 0.38 },
  { x: 0.2, z: 1.05, r: 0.32 },
  { x: -0.35, z: -0.85, r: 0.34 },
  { x: 1.15, z: -0.55, r: 0.3 },
];

/** Aldeia dos trabalhadores: cabanas de tijolo de barro com teto cônico. */
export const Village: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <group position={[VILLAGE.x, 0, VILLAGE.z]} scale={scale}>
    {HUTS.map((h, i) => (
      <group key={i} position={[h.x, 0, h.z]}>
        <Toon color={PALETTE.brick} position={[0, h.r * 0.5, 0]} outline={0.03}>
          <cylinderGeometry args={[h.r, h.r * 1.05, h.r, 6]} />
        </Toon>
        <Toon color={PALETTE.earth} position={[0, h.r * 1.15, 0]} outline={0.03}>
          <coneGeometry args={[h.r * 1.15, h.r * 0.8, 6]} />
        </Toon>
      </group>
    ))}
    {/* forno comunitário */}
    <Toon color={PALETTE.earthDark} position={[0.55, 0.12, -0.15]} outline={0.03}>
      <sphereGeometry args={[0.26, 6, 4]} />
    </Toon>
  </group>
);

/** Multidão em fileiras irregulares (determinística) para a cena dos trabalhadores. */
export const Crowd: React.FC<{ count?: number; progress?: number; origin?: [number, number, number]; spread?: [number, number] }> = ({
  count = 46,
  progress = 1,
  origin = [-1.0, 0, 4.3],
  spread = [5.2, 2.0],
}) => {
  const bands = [PALETTE.woodDark, PALETTE.earthDark, PALETTE.woodDark, PALETTE.earthDark];
  const shirts = [PALETTE.linen, PALETTE.linenShade];
  return (
    <group>
      {Array.from({ length: count }).map((_, i) => {
        const gx = (i % 10) / 9;
        const gz = Math.floor(i / 10) / 4;
        const jx = ((i * 37) % 11) / 11 - 0.5;
        const jz = ((i * 53) % 13) / 13 - 0.5;
        const appear = Math.min(1, Math.max(0, progress * 1.6 - (i / count) * 0.6));
        if (appear <= 0.01) return null;
        const pose: Pose = i % 5 === 0 ? "carry" : i % 7 === 0 ? "raise" : i % 3 === 0 ? "measure" : "stand";
        return (
          <Worker
            key={i}
            position={[origin[0] + gx * spread[0] + jx * 0.35, 0, origin[2] + gz * spread[1] + jz * 0.3]}
            rotation={[0, jx * 1.4 + gz, 0]}
            pose={pose}
            scale={appear * (0.92 + (i % 4) * 0.03)}
            band={bands[i % bands.length]}
            shirt={shirts[i % 2]}
          />
        );
      })}
    </group>
  );
};
