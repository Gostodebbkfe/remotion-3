import { PALETTE } from "../theme";
import type { PyramidSpec } from "../utils/world";
import { masonryTexture } from "./Textures";
import { Toon } from "./Toon";

// Cena 9: o interior de Quéops na vista de corte. Entrada na face norte, corredor
// ascendente, Grande Galeria e a câmara do rei — com as cinco vigas de granito do teto
// (o sistema que distribui o peso da pirâmide acima da câmara).

export const Interior: React.FC<{ spec: PyramidSpec; progress: number; glow: number }> = ({ spec, progress, glow }) => {
  const { side, height } = spec;
  // 0,30 e não 0,56: a Câmara do Rei real fica a 43 m de 146 m (~29%) — a 56% ela
  // aparecia quase no ápice e o corte lia como um templo no topo da pirâmide.
  const chamberY = height * 0.3;
  const chamberH = height * 0.13;
  const chambers = Math.min(1, Math.max(0, progress));
  const stone = masonryTexture();

  return (
    <group visible={chambers > 0.001}>
      {/* corredor ascendente (da entrada baixa até a galeria) */}
      <group position={[0, height * 0.1, side * 0.14]} rotation={[-0.46, 0, 0]}>
        <Toon color={PALETTE.limestoneDeep} map={stone} position={[0, -0.16, 0]} outline={0.02} scale={[0.5, 1, Math.max(0.05, chambers)]}>
          <boxGeometry args={[0.42, 0.06, side * 0.72]} />
        </Toon>
        {[-1, 1].map((s) => (
          <Toon key={s} color={PALETTE.limestoneDark} position={[s * 0.21, 0.06, 0]} outline={0.02} scale={[1, 1, Math.max(0.05, chambers)]}>
            <boxGeometry args={[0.05, 0.36, side * 0.72]} />
          </Toon>
        ))}
      </group>

      {/* Grande Galeria: corredor alto e inclinado, em degraus */}
      <group position={[0, height * 0.2, -side * 0.04]} rotation={[-0.3, 0, 0]}>
        <Toon color={PALETTE.limestone} map={stone} position={[0, -0.12, 0]} outline={0.02} scale={[0.9, 1, Math.max(0.05, chambers)]} emissive={PALETTE.gold} emissiveIntensity={glow * 0.25}>
          <boxGeometry args={[0.6, 0.05, side * 0.44]} />
        </Toon>
        {[-1, 1].map((s) => (
          <Toon key={s} color={PALETTE.limestoneDark} map={stone} position={[s * 0.3, 0.22, 0]} outline={0.02} scale={[1, 1, Math.max(0.05, chambers)]}>
            <boxGeometry args={[0.06, 0.62, side * 0.44]} />
          </Toon>
        ))}
        {/* teto em falsa abóbada (lajes que se aproximam) */}
        {[0, 1, 2].map((i) => (
          <Toon key={i} color={PALETTE.limestone} position={[0, 0.5 + i * 0.06, 0]} outline={0.01} scale={[1 - i * 0.22, 1, Math.max(0.05, chambers)]}>
            <boxGeometry args={[0.6 - i * 0.14, 0.05, side * 0.44]} />
          </Toon>
        ))}
      </group>

      {/* câmara do rei: sala oca de granito (parede da frente ausente = corte) */}
      <group position={[spec.x, chamberY, spec.z - side * 0.02]}>
        <Toon color={PALETTE.graniteDark} map={stone} position={[0, -chamberH / 2, 0]} outline={0.02} emissive={PALETTE.gold} emissiveIntensity={glow * 0.3}>
          <boxGeometry args={[0.56, 0.04, 0.46]} />
        </Toon>
        {[-1, 1].map((sx) => (
          <Toon key={`wx${sx}`} color={PALETTE.granite} map={stone} position={[sx * 0.26, 0, 0]} outline={0.015} emissive={PALETTE.gold} emissiveIntensity={glow * 0.45}>
            <boxGeometry args={[0.04, chamberH, 0.46]} />
          </Toon>
        ))}
        <Toon color={PALETTE.graniteDark} map={stone} position={[0, 0, -0.21]} outline={0.015} emissive={PALETTE.gold} emissiveIntensity={glow * 0.4}>
          <boxGeometry args={[0.56, chamberH, 0.04]} />
        </Toon>
        <Toon color={PALETTE.graniteDark} position={[0.04, -chamberH / 2 + 0.06, -0.04]} outline={0.03}>
          <boxGeometry args={[0.11, 0.09, 0.2]} />
        </Toon>
        {/* cinco lajes de granito separadas por câmaras de alívio */}
        {[0, 1, 2, 3, 4].map((i) => (
          <Toon
            key={i}
            color={i % 2 ? PALETTE.granite : PALETTE.graniteDark}
            map={stone}
            position={[0, chamberH / 2 + 0.03 + i * 0.062, 0]}
            outline={0.01}
            emissive={PALETTE.gold}
            emissiveIntensity={glow * (0.3 + i * 0.1)}
          >
            <boxGeometry args={[0.58, 0.032, 0.48]} />
          </Toon>
        ))}
      </group>

      {/* câmara da rainha (mais baixa, no eixo) */}
      <group position={[spec.x, height * 0.16, spec.z + side * 0.06]}>
        <Toon color={PALETTE.limestoneDark} map={stone} position={[0, 0, 0]} outline={0.02} scale={[0.42, chamberH * 0.8, 0.34]} opacity={0.95}>
          <boxGeometry args={[1, 1, 1]} />
        </Toon>
      </group>

      {/* poços de ventilação: dois tubos finos inclinados até as faces */}
      {[-1, 1].map((s) => (
        <Toon
          key={s}
          color={PALETTE.limestoneDeep}
          position={[spec.x + s * 0.12, height * 0.4, spec.z]}
          rotation={[0, 0, s * 0.28]}
          outline={0.02}
          scale={[1, Math.max(0.05, chambers), 1]}
        >
          <boxGeometry args={[0.06, height * 0.42, 0.06]} />
        </Toon>
      ))}

    </group>
  );
};
