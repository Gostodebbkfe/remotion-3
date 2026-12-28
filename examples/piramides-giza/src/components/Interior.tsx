import { PALETTE } from "../theme";
import type { PyramidSpec } from "../utils/world";
import { graniteTexture, masonryTexture } from "./Textures";
import { Toon } from "./Toon";

// Cena 9: o interior de Quéops na vista de corte. Entrada na face norte, corredor
// ascendente, Grande Galeria e a câmara do rei — com as cinco vigas de granito do teto
// (o sistema que distribui o peso da pirâmide acima da câmara).

export const Interior: React.FC<{ spec: PyramidSpec; progress: number; glow: number }> = ({ spec, progress, glow }) => {
  const { side, height } = spec;
  // 0,30 e não 0,56: a Câmara do Rei real fica a 43 m de 146 m (~29%) — a 56% ela
  // aparecia quase no ápice e o corte lia como um templo no topo da pirâmide.
  const chamberY = height * 0.3;
  const chamberH = height * 0.17;
  const chambers = Math.min(1, Math.max(0, progress));
  const stone = masonryTexture();
  const granite = graniteTexture();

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

      {/* câmara do rei: sala oca de granito de Assuã, com as cinco lajes de alívio em cima.
          O corte omite a parede da frente, então o "palco" fica aberto para a câmera. */}
      <group position={[spec.x, chamberY, spec.z - side * 0.02]}>
        {/* piso: laje de granito sobre um embasamento mais escuro */}
        <Toon color={PALETTE.graniteDark} position={[0, -chamberH / 2 - 0.03, 0]} outline={0.016} map={granite}>
          <boxGeometry args={[0.68, 0.05, 0.58]} />
        </Toon>
        <Toon color={PALETTE.granite} map={granite} position={[0, -chamberH / 2 + 0.005, 0]} outline={0.008} emissive={PALETTE.gold} emissiveIntensity={glow * 0.18}>
          <boxGeometry args={[0.64, 0.014, 0.54]} />
        </Toon>
        {/* paredes laterais: painéis de granito um pouco desiguais, como os blocos reais */}
        {[-1, 1].map((sx) => (
          <group key={`wall${sx}`} position={[sx * 0.305, 0, 0]}>
            {[0, 1].map((k) => (
              <Toon
                key={k}
                color={k ? PALETTE.granite : PALETTE.graniteDark}
                map={granite}
                position={[0, (k - 0.5) * chamberH * 0.52, (k % 2 ? 0.1 : -0.11)]}
                outline={0.01}
                emissive={PALETTE.gold}
                emissiveIntensity={glow * (0.4 + k * 0.1)}
              >
                <boxGeometry args={[0.045, chamberH * 0.5, 0.27]} />
              </Toon>
            ))}
          </group>
        ))}
        {/* parede do fundo, com o nicho onde ficava a estátua do rei */}
        <Toon color={PALETTE.graniteDark} map={granite} position={[0, 0, -0.245]} outline={0.012} emissive={PALETTE.gold} emissiveIntensity={glow * 0.35}>
          <boxGeometry args={[0.65, chamberH, 0.045]} />
        </Toon>
        <Toon color={PALETTE.granite} map={granite} position={[0, -chamberH * 0.1, -0.19]} outline={0.012} emissive={PALETTE.gold} emissiveIntensity={glow * 0.5}>
          <boxGeometry args={[0.11, 0.16, 0.05]} />
        </Toon>
        {/* sarcófago de granito vermelho, sem tampa e sem inscrição — como o que está lá */}
        <group position={[0.07, -chamberH / 2 + 0.055, 0.01]}>
          <Toon color={PALETTE.granite} map={granite} position={[0, 0, 0]} outline={0.014} emissive={PALETTE.gold} emissiveIntensity={glow * 0.25}>
            <boxGeometry args={[0.15, 0.022, 0.26]} />
          </Toon>
          {[-1, 1].map((sz) => (
            <Toon key={`sarc${sz}`} color={PALETTE.graniteDark} map={granite} position={[0, 0.038, sz * 0.105]} outline={0.01}>
              <boxGeometry args={[0.15, 0.08, 0.016]} />
            </Toon>
          ))}
          {[-1, 1].map((sx) => (
            <Toon key={`sarcx${sx}`} color={PALETTE.graniteDark} map={granite} position={[sx * 0.058, 0.038, 0]} outline={0.01}>
              <boxGeometry args={[0.016, 0.08, 0.23]} />
            </Toon>
          ))}
          {/* tampa encostada de pé, ao lado */}
          <Toon color={PALETTE.granite} map={granite} position={[-0.2, 0.05, 0.05]} rotation={[0, 0.2, 0.06]} outline={0.012}>
            <boxGeometry args={[0.02, 0.12, 0.24]} />
          </Toon>
        </group>
        {/* cinco lajes de alívio: cada uma apoiada nas paredes, com vão entre elas */}
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} position={[0, chamberH / 2 + 0.03 + i * 0.058, 0]}>
            <Toon
              color={i % 2 ? PALETTE.graniteDark : PALETTE.granite}
              map={granite}
              outline={0.008}
              emissive={PALETTE.gold}
              emissiveIntensity={glow * (0.3 + i * 0.1)}
            >
              <boxGeometry args={[0.6, 0.02, 0.5]} />
            </Toon>
            {/* calços discretos entre as lajes (é o vão de alívio que distribui o peso) */}
            {i < 4
              ? [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([ax, az]) => (
                  <Toon key={`${ax}${az}`} color={PALETTE.limestoneDeep} map={granite} position={[ax * 0.28, 0.028, az * 0.22]} outline={0.006} opacity={0.9}>
                    <boxGeometry args={[0.03, 0.03, 0.03]} />
                  </Toon>
                ))
              : null}
          </group>
        ))}
      </group>

      {/* câmara da rainha (mais baixa, no eixo) */}
      <group position={[spec.x - side * 0.16, height * 0.2, spec.z + side * 0.1]}>
        <Toon color={PALETTE.limestoneDark} map={stone} position={[0, 0, 0]} outline={0.014} scale={[0.26, chamberH * 0.6, 0.22]} opacity={0.95}>
          <boxGeometry args={[1, 1, 1]} />
        </Toon>
      </group>

      {/* (os poços de ventilação saíram do corte: em close eles atravessavam a sala como
          duas estacas e não ajudavam a leitura — a narração fala de câmara, granito e vigas) */}
    </group>
  );
};
