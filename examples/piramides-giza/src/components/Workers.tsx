import { useCurrentFrame } from "remotion";
import { PALETTE } from "../theme";
import { VILLAGE } from "../utils/world";
import { Block } from "./Pyramids";
import { Toon } from "./Toon";

// Trabalhadores low poly com rig procedural: pernas e braços têm pivô (quadril e ombro),
// o tronco inclina, a cabeça gira e o corpo sobe/desce no compasso do passo. Tudo é função
// pura do frame (nada de Math.random nem estado), então cada frame pode ser renderizado
// isolado. A fase de cada figura vem da posição no mundo — a multidão não anda em sincronia.

export type Pose = "pull" | "carry" | "walk" | "stand" | "measure" | "raise";

/** Ritmo (rad/frame) e amplitude de cada pose. */
const RIG: Record<Pose, { speed: number; leg: number; arm: number; bob: number; lean: number; armBase: number }> = {
  walk: { speed: 0.19, leg: 0.5, arm: 0.55, bob: 0.022, lean: 0.04, armBase: -0.2 },
  carry: { speed: 0.17, leg: 0.38, arm: 0.22, bob: 0.018, lean: 0.06, armBase: -0.75 },
  pull: { speed: 0.24, leg: 0.16, arm: 0.34, bob: 0.012, lean: 0.34, armBase: -1.05 },
  stand: { speed: 0.055, leg: 0.02, arm: 0.07, bob: 0.006, lean: 0, armBase: -0.25 },
  measure: { speed: 0.08, leg: 0.03, arm: 0.1, bob: 0.005, lean: 0.02, armBase: -1.55 },
  raise: { speed: 0.11, leg: 0.05, arm: 0.16, bob: 0.008, lean: -0.04, armBase: -1.85 },
};

/** Ruído determinístico 0..1 a partir de duas coordenadas. */
const hash = (a: number, b: number) => {
  const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export const Worker: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  pose?: Pose;
  scale?: number;
  band?: string;
  shirt?: string;
  /** Fase explícita (frames). Sem ela, usa o frame global + a fase da posição. */
  phase?: number;
  /** Carga carregada nas mãos (bloco). */
  load?: boolean;
}> = ({ position, rotation = [0, 0, 0], pose = "stand", scale = 1, band = PALETTE.woodDark, shirt = PALETTE.linen, phase, load = false }) => {
  const frame = useCurrentFrame();
  const t = phase ?? frame;
  const rig = RIG[pose];
  const seed = hash(position[0], position[2]);
  const cyc = t * rig.speed + seed * Math.PI * 2;

  const swing = Math.sin(cyc);
  const swingOpposite = Math.sin(cyc + Math.PI);
  const cadence = Math.abs(Math.cos(cyc));

  // pernas alternadas; na pose de puxar o pé da frente empurra o chão
  const legA = pose === "pull" ? rig.leg * (0.6 + 0.4 * swing) : rig.leg * swing;
  const legB = pose === "pull" ? rig.leg * (0.6 - 0.4 * swing) : rig.leg * swingOpposite;

  // braços: na caminhada opõem-se às pernas; puxando, os dois vão e voltam juntos
  const armA = pose === "pull" ? rig.armBase + rig.arm * swing : rig.armBase + rig.arm * swingOpposite;
  const armB = pose === "pull" ? rig.armBase - rig.arm * swing : rig.armBase + rig.arm * swing;
  const headTurn = pose === "pull" ? 0 : Math.sin(cyc * 0.42 + seed * 3) * 0.22;
  const headTilt = pose === "pull" ? 0.18 : -0.05 * cadence;
  const sway = pose === "pull" ? Math.sin(cyc) * 0.03 : Math.sin(cyc * 0.5) * 0.02;

  return (
    <group position={position} rotation={[0, rotation[1], 0]} scale={scale}>
      <group position={[0, cadence * rig.bob, 0]}>
        {/* pernas (pivô no quadril) */}
        {[legA, legB].map((leg, i) => (
          <group key={i} position={[(i === 0 ? -1 : 1) * 0.055, 0.19, 0]} rotation={[leg, 0, 0]}>
            <Toon color={PALETTE.skin} position={[0, -0.095, 0.02]} outline={0.03}>
              <boxGeometry args={[0.06, 0.19, 0.07]} />
            </Toon>
          </group>
        ))}

        {/* tronco (pivô na cintura) */}
        <group position={[0, 0.19, 0]} rotation={[rig.lean + sway * 0.4, 0, sway]}>
          <Toon color={shirt} position={[0, 0.11, 0]} outline={0.035}>
            <cylinderGeometry args={[0.112, 0.082, 0.24, 5]} />
          </Toon>
          <Toon color={shirt} position={[0, 0.225, 0]} outline={0.03}>
            <boxGeometry args={[0.245, 0.055, 0.115]} />
          </Toon>

          {/* braços (pivô no ombro) */}
          {[armA, armB].map((arm, i) => (
            <group key={i} position={[(i === 0 ? -1 : 1) * 0.115, 0.22, 0.02]} rotation={[arm, 0, (i === 0 ? -1 : 1) * 0.18]}>
              <Toon color={PALETTE.skin} position={[0, -0.1, 0]} outline={0.035}>
                <boxGeometry args={[0.05, 0.22, 0.05]} />
              </Toon>
            </group>
          ))}

          {/* pescoço + cabeça + turbante */}
          <group position={[0, 0.28, 0]} rotation={[headTilt, headTurn, 0]}>
            <Toon color={PALETTE.skin} position={[0, -0.008, 0]} outline={0.02}>
              <boxGeometry args={[0.05, 0.035, 0.05]} />
            </Toon>
            <Toon color={PALETTE.skin} position={[0, 0.052, 0]} outline={0.035}>
              <sphereGeometry args={[0.076, 6, 5]} />
            </Toon>
            <Toon color={band} position={[0, 0.086, 0]} rotation={[0.05, 0, 0]} outline={0.012}>
              <sphereGeometry args={[0.075, 6, 4, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            </Toon>
          </group>

          {load ? <Block position={[0, 0.19, 0.21]} size={[0.17, 0.1, 0.12]} rotation={[0, 0.1, 0]} map="quarry" /> : null}
        </group>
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
        return (
          <Worker
            key={i}
            position={[origin[0] + dx * step + dz * 0.16 * side, 0, origin[2] + dz * step - dx * 0.16 * side]}
            rotation={[0, angle, 0]}
            pose="pull"
            band={band}
            scale={0.96 + (i % 3) * 0.03}
            phase={phase + i * 5}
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
        const pose: Pose = i % 5 === 0 ? "carry" : i % 7 === 0 ? "raise" : i % 3 === 0 ? "measure" : i % 11 === 0 ? "walk" : "stand";
        return (
          <Worker
            key={i}
            position={[origin[0] + gx * spread[0] + jx * 0.35, 0, origin[2] + gz * spread[1] + jz * 0.3]}
            rotation={[0, jx * 1.4 + gz, 0]}
            pose={pose}
            scale={appear * (0.92 + (i % 4) * 0.03)}
            band={bands[i % bands.length]}
            shirt={shirts[i % 2]}
            load={i % 5 === 0}
          />
        );
      })}
    </group>
  );
};

/**
 * Equipe de obra sobre a pirâmide que está sendo construída: gente no patamar atual
 * (carregando e assentando blocos), na rampa (subindo com a carga) e no pé da rampa.
 * Aparece só enquanto a obra não terminou.
 */
export const BuildCrew: React.FC<{
  center: [number, number];
  side: number;
  height: number;
  /** 0..1 — fração construída (a mesma escala vertical da pirâmide). */
  build: number;
  /** 0..1 — comprimento/altura da rampa reta. */
  ramp: number;
  rampLength: number;
  rampHeight: number;
}> = ({ center, side, height, build, ramp, rampLength, rampHeight }) => {
  const [cx, cz] = center;
  const frame = useCurrentFrame();
  const topY = Math.max(0.02, height * build);
  const ring = Math.max(0.1, (side / 2) * (1 - build) * 0.55);
  const faceX = cx + side / 2;
  const len = rampLength * ramp;
  // altura do topo da rampa (já inclui a fração construída: a rampa cresce com a obra)
  const rise = rampHeight;

  // patamar atual: anel de construtores em ângulos fixos
  const topAngles = [0.35, 1.5, 2.6, 3.9, 5.1];
  // sem obra ainda (só a rampa de pé): ninguém no "patamar", que seria o chão
  const onTop = build > 0.05;
  // fila da rampa: quem sobe em ciclo, com o bloco na cabeça
  const climb = (i: number) => (frame / (78 + i * 11) + i * 0.17) % 1;
  const descent = (i: number) => (frame / (68 + i * 9) + i * 0.31 + 0.5) % 1;
  return (
    <group>
      {(onTop ? topAngles.slice(0, build > 0.78 ? 2 : 5) : []).map((a, i) => (
        <Worker
          key={`top-${i}`}
          position={[cx + Math.cos(a) * ring, topY - 0.01, cz + Math.sin(a) * ring]}
          rotation={[0, -a + Math.PI / 2, 0]}
          pose={i === 4 ? "raise" : i % 2 === 0 ? "carry" : "measure"}
          // escala de formiguinha: a 1:1 o trabalhador ficava do tamanho da obra
          scale={0.42}
          band={i % 2 ? PALETTE.info : PALETTE.woodDark}
          load={i % 2 === 0}
        />
      ))}
      {/* blocos recém-chegados no topo */}
      {onTop ? (
        <>
          <Block position={[cx + ring * 0.55, topY + 0.03, cz + ring * 0.3]} size={[0.16, 0.09, 0.12]} rotation={[0, 0.3, 0]} map="quarry" />
          <Block position={[cx - ring * 0.5, topY + 0.02, cz + ring * 0.45]} size={[0.14, 0.08, 0.11]} rotation={[0, -0.5, 0]} map="quarry" />
        </>
      ) : null}

      {/* a fila que sobe a rampa com a carga, em ciclo contínuo */}
      {len > 0.3
        ? [0, 1, 2, 3, 4, 5].map((i) => {
            const sPos = 0.06 + climb(i) * 0.88;
            return (
              <Worker
                key={`ramp-${i}`}
                position={[faceX + len * (1 - sPos), rise * sPos + 0.02, cz + (i % 2 ? 0.17 : -0.17)]}
                rotation={[0, Math.PI / 2, 0]}
                pose="carry"
                scale={0.4}
                band={i % 3 === 0 ? PALETTE.warning : PALETTE.earthDark}
                load
              />
            );
          })
        : null}
      {/* os que voltam vazios, descendo pela mesma rampa */}
      {len > 0.6
        ? [0, 1].map((i) => {
            const sPos = 0.08 + descent(i) * 0.84;
            return (
              <Worker
                key={`down-${i}`}
                position={[faceX + len * (1 - sPos), rise * sPos + 0.02, cz + (i ? -0.05 : 0.05)]}
                rotation={[0, -Math.PI / 2, 0]}
                pose="walk"
                scale={0.38}
                band={PALETTE.linenShade}
              />
            );
          })
        : null}

      {/* pé da rampa / base da obra: quem carrega e quem comanda */}
      {[0, 1, 2, 3].map((i) => (
        <Worker
          key={`base-${i}`}
          position={[faceX + len + 0.38 + i * 0.32, 0, cz + (i % 2 ? 0.32 : -0.28)]}
          rotation={[0, Math.PI * 0.75, 0]}
          pose={i === 0 ? "pull" : i === 3 ? "measure" : "carry"}
          scale={0.45}
          band={i === 3 ? PALETTE.info : PALETTE.earthDark}
          load={i === 1 || i === 2}
        />
      ))}
    </group>
  );
};
