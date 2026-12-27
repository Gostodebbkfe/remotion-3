import { PALETTE } from "../theme";
import { PATH, pathPoint } from "../utils/world";
import { Block } from "./Pyramids";
import { Toon } from "./Toon";
import { PullTeam, Worker } from "./Workers";

// Cena 5: trenó de madeira com um bloco de 2,5 t, puxado por uma equipe sobre areia
// molhada. A água derramada escurece a faixa de areia à frente dos patins — é o detalhe
// que reduz o atrito (e o que a física experimental confirmou em 2014).

const SLED_SIZE = [0.52, 0.14, 0.4] as const;

export const Sled: React.FC<{
  /** 0 = no porto, 1 = na base da pirâmide */
  progress: number;
  /** 0 = areia seca, 1 = faixa molhada */
  wet: number;
  pullPhase?: number;
  visible?: boolean;
  showWorkers?: boolean;
}> = ({ progress, wet, pullPhase = 0, visible = true, showWorkers = true }) => {
  const t = 0.08 + progress * 0.62;
  const [x, , z] = pathPoint(t, 0.0);
  const [nx, , nz] = pathPoint(t + 0.01, 0.0);
  const angle = Math.atan2(nx - x, nz - z);

  return (
    <group visible={visible}>
      {/* faixa de areia do caminho */}
      <Toon color={PALETTE.sandShadow} outline={0} position={[(PATH.from[0] + PATH.to[0]) / 2, 0.004, (PATH.from[2] + PATH.to[2]) / 2]} rotation={[0, angle, 0]} castShadow={false} opacity={0.35}>
        <boxGeometry args={[1.0, 0.006, Math.abs(PATH.to[2] - PATH.from[2])]} />
      </Toon>
      {/* areia molhada: escurece e ganha brilho conforme a água é derramada */}
      <Toon
        color={PALETTE.sandShadow}
        outline={0}
        position={[x, 0.012, z + 0.5]}
        rotation={[0, angle, 0]}
        opacity={0.15 + wet * 0.75}
        castShadow={false}
        emissive={PALETTE.water}
        emissiveIntensity={wet * 0.12}
      >
        <boxGeometry args={[1.1, 0.006, 1.9]} />
      </Toon>

      {/* trenó + carga */}
      <group position={[x, 0.02, z]} rotation={[0, angle, 0]}>
        {[-1, 1].map((s) => (
          <Toon key={s} color={PALETTE.woodDark} position={[s * 0.2, 0.045, 0]} outline={0.04}>
            <boxGeometry args={[0.07, 0.09, 0.66]} />
          </Toon>
        ))}
        {[-0.18, 0, 0.18].map((dz) => (
          <Toon key={dz} color={PALETTE.wood} position={[0, 0.11, dz]} outline={0.03}>
            <boxGeometry args={[SLED_SIZE[0], 0.05, 0.1]} />
          </Toon>
        ))}
        <Block position={[0, 0.31, 0]} size={[0.46, 0.32, 0.36]} color={PALETTE.limestone} rotation={[0, 0.04, 0]} map="quarry" />
        {/* cordas até a equipe */}
        {[-1, 1].map((s) => (
          <Toon key={s} color={PALETTE.rope} position={[s * 0.14, 0.14, 0.5]} rotation={[1.32, 0, 0]} outline={0}>
            <cylinderGeometry args={[0.014, 0.014, 0.9, 4]} />
          </Toon>
        ))}
      </group>

      {showWorkers ? (
        <>
          <PullTeam origin={[x, 0, z + 0.85]} direction={[nx - x, nz - z]} count={4} phase={pullPhase} />
          {/* quem derrama a água: jarro inclinado sobre a areia */}
          <group position={[x + 0.5, 0, z + 0.18]} rotation={[0, angle + 0.5, 0]}>
            <Worker position={[0, 0, 0]} rotation={[0, 2.4, 0]} pose="carry" band={PALETTE.info} />
            <Toon color={PALETTE.earth} position={[-0.05, 0.42, 0.16]} rotation={[0.9, 0, 0.4]} outline={0.04}>
              <cylinderGeometry args={[0.055, 0.075, 0.16, 5]} />
            </Toon>
            {wet > 0.02 ? (
              <Toon color={PALETTE.water} position={[-0.09, 0.3, 0.23]} rotation={[0.2, 0, 0.1]} outline={0} opacity={0.75} emissive={PALETTE.water} emissiveIntensity={0.4}>
                <cylinderGeometry args={[0.012, 0.03, 0.24, 4]} />
              </Toon>
            ) : null}
          </group>
        </>
      ) : null}
    </group>
  );
};
