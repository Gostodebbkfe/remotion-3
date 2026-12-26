import { PALETTE } from "../theme";
import { KHUFU } from "../utils/world";
import { masonryTexture } from "./Textures";
import { Toon } from "./Toon";

// Cena 8: como os egípcios acertavam o alinhamento. Um tanque de água serve de nível
// (a superfície parada é a horizontal perfeita), cordas esticadas dão a reta e as
// estrelas em volta da Estrela do Norte fixam o norte verdadeiro.

const BASE_X = KHUFU.x + KHUFU.side / 2 + 1.35;
const BASE_Z = KHUFU.z + KHUFU.side / 2 + 0.95;

export const Alignment: React.FC<{ level: number; ropes: number; marks: number; visible?: boolean }> = ({ level, ropes, marks, visible = true }) => {
  const stone = masonryTexture();
  const water = Math.min(1, Math.max(0, level));
  return (
    <group visible={visible} position={[BASE_X, 0, BASE_Z]} rotation={[0, -0.36, 0]}>
      {/* pátio de pedra onde a base é acertada */}
      <Toon color={PALETTE.limestoneDark} map={stone} position={[0, 0.015, 0]} outline={0.012} castShadow={false}>
        <boxGeometry args={[2.0, 0.03, 1.6]} />
      </Toon>
      {/* dois blocos de canto já assentados (referência de esquadro) */}
      <Toon color={PALETTE.pyramid} map={stone} position={[-0.85, 0.15, -0.5]} outline={0.03}>
        <boxGeometry args={[0.44, 0.28, 0.44]} />
      </Toon>
      <Toon color={PALETTE.pyramid} map={stone} position={[0.85, 0.15, -0.5]} outline={0.03}>
        <boxGeometry args={[0.44, 0.28, 0.44]} />
      </Toon>

      {/* tanque de nível: moldura de pedra + água que sobe até a borda */}
      <group position={[0, 0.04, 0.55]}>
        <Toon color={PALETTE.limestoneDark} map={stone} position={[0, 0.05, 0]} outline={0.02}>
          <boxGeometry args={[0.92, 0.14, 0.6]} />
        </Toon>
        <Toon color={PALETTE.limestoneDeep} position={[0, 0.12, 0]} outline={0}>
          <boxGeometry args={[0.74, 0.02, 0.42]} />
        </Toon>
        {water > 0.01 ? (
          <Toon color={PALETTE.water} position={[0, 0.125 + water * 0.005, 0]} outline={0} opacity={0.92} emissive={PALETTE.waterFoam} emissiveIntensity={0.25}>
            <boxGeometry args={[0.7, 0.012, 0.38]} />
          </Toon>
        ) : null}
        {/* mira de madeira sobre a água */}
        <Toon color={PALETTE.wood} position={[0, 0.3, 0]} rotation={[0, 0, 0.02]} outline={0.03} scale={[1, Math.max(0.05, water), 1]}>
          <cylinderGeometry args={[0.018, 0.022, 0.34, 4]} />
        </Toon>
      </group>

      {/* cordas esticadas: formam o esquadro da base */}
      {ropes > 0.01
        ? [
            { from: [-0.85, 0.3, -0.5] as const, to: [0.85, 0.3, -0.5] as const },
            { from: [0.85, 0.3, -0.5] as const, to: [0.85, 0.3, 0.62] as const },
            { from: [-0.85, 0.3, -0.5] as const, to: [0.85, 0.3, 0.62] as const },
          ].map((r, i) => {
            const lenX = r.to[0] - r.from[0];
            const lenZ = r.to[2] - r.from[2];
            const len = Math.hypot(lenX, lenZ) * ropes;
            return (
              <Toon
                key={i}
                color={i === 2 ? PALETTE.gold : PALETTE.rope}
                position={[(r.from[0] + r.to[0]) / 2, 0.3, (r.from[2] + r.to[2]) / 2]}
                rotation={[0, -Math.atan2(lenZ, lenX) + Math.PI / 2, Math.PI / 2]}
                outline={0}
                emissive={PALETTE.gold}
                emissiveIntensity={i === 2 ? 0.3 : 0}
              >
                <cylinderGeometry args={[0.012, 0.012, len, 4]} />
              </Toon>
            );
          })
        : null}

      {/* estacas de madeira nas pontas das cordas */}
      {[
        [-0.85, -0.5],
        [0.85, -0.5],
        [0.85, 0.62],
      ].map(([x, z], i) => (
        <Toon key={i} color={PALETTE.woodDark} position={[x, 0.22, z]} outline={0.03} scale={[1, Math.max(0.05, ropes), 1]}>
          <cylinderGeometry args={[0.026, 0.03, 0.44, 4]} />
        </Toon>
      ))}

      {/* marcas dos pontos cardeais no chão (aparecem com as estrelas) */}
      {marks > 0.01
        ? [
            { rot: 0, color: PALETTE.teal },
            { rot: Math.PI / 2, color: PALETTE.info },
            { rot: Math.PI, color: PALETTE.gold },
            { rot: -Math.PI / 2, color: PALETTE.positive },
          ].map((m, i) => (
            <group key={i} rotation={[0, m.rot, 0]} scale={[1, 1, Math.max(0.05, marks)]}>
              <Toon color={m.color} position={[0, 0.045, -1.25]} outline={0} emissive={m.color} emissiveIntensity={0.4}>
                <boxGeometry args={[0.06, 0.02, 0.5]} />
              </Toon>
              <Toon color={m.color} position={[0, 0.045, -1.55]} rotation={[0, Math.PI / 4, 0]} outline={0}>
                <coneGeometry args={[0.11, 0.24, 4]} />
              </Toon>
            </group>
          ))
        : null}
    </group>
  );
};
