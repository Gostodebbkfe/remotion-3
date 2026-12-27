import { useCurrentFrame } from "remotion";
import { PALETTE } from "../theme";
import { NILE, PATH } from "../utils/world";
import { Block, BlockStack } from "./Pyramids";
import { waterTexture } from "./Textures";
import { Toon } from "./Toon";

// O Nilo: faixa de água atrás do planalto, com barcos que trazem blocos das pedreiras
// (cena 4). O porto de madeira marca o início do caminho terrestre até a obra.

const Boat: React.FC<{ x: number; z: number; scale?: number; cargo?: number; sail?: boolean }> = ({ x, z, scale = 0.42, cargo = 1, sail = true }) => (
  <group position={[x, NILE.y + 0.16, z]} scale={scale} rotation={[0, -0.12, 0]}>
    <Toon color={PALETTE.wood} outline={0.03}>
      <boxGeometry args={[1.75, 0.3, 0.62]} />
    </Toon>
    <Toon color={PALETTE.woodDark} position={[0, 0.16, 0]} outline={0}>
      <boxGeometry args={[1.5, 0.06, 0.5]} />
    </Toon>
    {[-1, 1].map((s) => (
      <Toon key={s} color={PALETTE.wood} position={[s * 0.95, 0.05, 0]} rotation={[0, 0, s * Math.PI / 2]} outline={0.03}>
        <coneGeometry args={[0.3, 0.5, 4]} />
      </Toon>
    ))}
    {cargo > 0.01 ? (
      <group scale={[1, 0.35 + cargo * 0.65, 1]} position={[0.1, 0.22, 0]}>
        <BlockStack position={[0, 0, 0]} rows={2} cols={2} size={[0.28, 0.2, 0.24]} color={PALETTE.limestone} />
      </group>
    ) : null}
    {sail ? (
      <>
        <Toon color={PALETTE.woodDark} position={[-0.1, 0.85, 0]} outline={0.02}>
          <cylinderGeometry args={[0.035, 0.035, 1.5, 5]} />
        </Toon>
        {/* vela latina: pano no plano x-y (visível de perfil, de frente e de 3/4) */}
        <Toon color={PALETTE.linen} position={[0.02, 0.98, 0]} rotation={[0, 0, 0.14]} outline={0.02}>
          <boxGeometry args={[0.74, 0.52, 0.035]} />
        </Toon>
        <Toon color={PALETTE.linenShade} position={[-0.42, 0.86, 0]} rotation={[0, 0, 0.5]} outline={0.02}>
          <boxGeometry args={[0.2, 0.34, 0.03]} />
        </Toon>
        <Toon color={PALETTE.woodDark} position={[0.02, 1.26, 0]} rotation={[0, 0, 0.14]} outline={0.015}>
          <boxGeometry args={[0.82, 0.05, 0.05]} />
        </Toon>
      </>
    ) : null}
    {/* remador */}
    <Toon color={PALETTE.linen} position={[0.62, 0.42, 0.06]} outline={0.02}>
      <boxGeometry args={[0.16, 0.34, 0.18]} />
    </Toon>
    <Toon color={PALETTE.skin} position={[0.62, 0.66, 0.06]} outline={0.02}>
      <sphereGeometry args={[0.1, 6, 5]} />
    </Toon>
  </group>
);

export const Nile: React.FC<{ boatProgress: number; cargo: number; boatVisible?: boolean }> = ({ boatProgress, cargo, boatVisible = true }) => {
  const frame = useCurrentFrame();
  const water = waterTexture();
  water.offset.set((frame * 0.0016) % 1, 0);
  const x = -7.6 + 15.2 * boatProgress;
  return (
    <group>
      {/* margens inclinadas */}
      <Toon color={PALETTE.sandDark} outline={0} position={[0, NILE.y - 0.18, NILE.z]} castShadow={false}>
        <boxGeometry args={[NILE.length, 0.36, NILE.width + 2.2]} />
      </Toon>
      {/* água */}
      <Toon
        color={PALETTE.water}
        map={water}
        outline={0}
        position={[0, NILE.y + 0.005, NILE.z]}
        castShadow={false}
        emissive={PALETTE.water}
        emissiveIntensity={0.12}
      >
        <boxGeometry args={[NILE.length, 0.04, NILE.width]} />
      </Toon>
      {/* brilho da superfície: trechos curtos e desencontrados (antes eram duas barras
          brancas contínuas que atravessavam o quadro como vigas) */}
      {[
        [-5.6, -0.35, 2.4, 0.5],
        [-1.9, 0.5, 3.1, 0.42],
        [2.6, -0.15, 2.2, 0.36],
        [6.2, 0.6, 2.8, 0.4],
      ].map(([x, dz, len, op], i) => (
        <Toon key={i} color={PALETTE.waterFoam} outline={0} position={[x, NILE.y + 0.028, NILE.z + dz]} castShadow={false} opacity={op}>
          <boxGeometry args={[len, 0.01, 0.1]} />
        </Toon>
      ))}
      {/* porto: píer de madeira no início do caminho */}
      <group position={[PATH.from[0], NILE.y + 0.2, PATH.from[2] + 0.9]}>
        <Toon color={PALETTE.wood} outline={0.02}>
          <boxGeometry args={[1.5, 0.12, 1.1]} />
        </Toon>
        {[-0.6, 0, 0.6].map((dx) => (
          <Toon key={dx} color={PALETTE.woodDark} position={[dx, -0.28, 0.4]} outline={0}>
            <boxGeometry args={[0.1, 0.6, 0.1]} />
          </Toon>
        ))}
      </group>
      {boatVisible ? (
        <>
          <Boat x={x} z={NILE.z + 0.1} cargo={cargo} />
          <Boat x={-x * 0.55 + 2.4} z={NILE.z - 1.1} scale={0.85} cargo={0.25} />
        </>
      ) : null}
      {/* bloco avulso na água, sendo içado (leitura de carga) */}
      <Block position={[PATH.from[0] + 0.1, NILE.y + 0.12, PATH.from[2] - 0.2]} size={[0.34, 0.24, 0.28]} />
    </group>
  );
};
