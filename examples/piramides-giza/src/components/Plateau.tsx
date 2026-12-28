import { PALETTE } from "../theme";
import { NILE, PLATEAU, QUARRY } from "../utils/world";
import { masonryTexture, sandTexture } from "./Textures";
import { Toon } from "./Toon";
import { Worker } from "./Workers";

// O planalto de Gizé como um "diorama" cortado: topo de areia, três estratos de rocha
// visíveis na borda e dunas low poly em volta. Tudo estático — o que se move é a câmera.

const STRATA = [
  { color: PALETTE.limestone, y: -0.5, h: 0.42, inset: 0.0 },
  { color: PALETTE.limestoneDark, y: -0.92, h: 0.4, inset: 0.16 },
  { color: PALETTE.bedrock, y: -1.32, h: 0.38, inset: 0.34 },
  { color: PALETTE.limestoneDeep, y: -1.7, h: 0.3, inset: 0.5 },
] as const;

const DUNES: { x: number; z: number; r: number; h: number; rot: number }[] = [
  { x: -8.2, z: -6.4, r: 2.4, h: 0.8, rot: 0.4 },
  { x: 8.4, z: -5.6, r: 2.6, h: 0.9, rot: 1.1 },
  { x: 7.6, z: 4.9, r: 2.0, h: 0.55, rot: 2.2 },
  { x: -8.6, z: 3.8, r: 2.2, h: 0.65, rot: 0.9 },
  { x: 3.4, z: -7.4, r: 1.5, h: 0.38, rot: 1.7 },
];

const PALMS: [number, number][] = [
  [-7.0, -6.6],
  [-6.1, -7.0],
  [6.3, -6.7],
  [7.0, -7.1],
];

const Palm: React.FC<{ x: number; z: number; h: number }> = ({ x, z, h }) => (
  <group position={[x, 0, z]} rotation={[0, x * 0.7, 0]}>
    <Toon color={PALETTE.wood} position={[0, h / 2, 0]} outline={0.02}>
      <cylinderGeometry args={[0.045, 0.075, h, 5]} />
    </Toon>
    {[-0.9, -0.35, 0.25, 0.8, 1.6].map((a, i) => (
      <Toon key={i} color={i % 2 ? PALETTE.palm : PALETTE.palmDark} position={[0.22 * Math.cos(a), h - 0.02, 0.22 * Math.sin(a)]} rotation={[0, -a, -0.45]} outline={0.02}>
        <coneGeometry args={[0.16, 0.62, 4]} />
      </Toon>
    ))}
  </group>
);

/** Pedreira local: degraus de onde saem os blocos (cena 3 e 4). */
export const Quarry: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <group position={[QUARRY.x, 0, QUARRY.z]}>
    {[0, 1, 2].map((i) => (
      <Toon
        key={i}
        color={i % 2 ? PALETTE.limestone : PALETTE.limestoneDark}
        map={masonryTexture()}
        position={[0, 0.12 + i * 0.26, 0]}
        outline={0.014}
        emissive={PALETTE.gold}
        emissiveIntensity={glow * 0.5}
      >
        <boxGeometry args={[QUARRY.size - i * 0.9, 0.26, QUARRY.size - i * 0.8]} />
      </Toon>
    ))}
    {/* blocos já cortados, prontos para o trenó */}
    {[-0.9, -0.2, 0.5].map((x, i) => (
      <Toon key={x} color={PALETTE.limestone} map={masonryTexture()} position={[x, 0.95, 1.3 - i * 0.1]} rotation={[0, i * 0.2, 0]} outline={0.03}>
        <boxGeometry args={[0.42, 0.3, 0.34]} />
      </Toon>
    ))}
  </group>
);

export const Plateau: React.FC = () => (
  <group>
    {/* topo de areia */}
    <Toon color={PALETTE.sand} map={sandTexture()} outline={0} position={[PLATEAU.cx, -0.25, PLATEAU.cz]} receiveShadow>
      <boxGeometry args={[PLATEAU.w, 0.5, PLATEAU.d]} />
    </Toon>
    {/* estratos do corte (borda escalonada) */}
    {STRATA.map((s, i) => (
      <Toon
        key={i}
        color={s.color}
        map={i < 2 ? masonryTexture() : undefined}
        outline={0}
        position={[PLATEAU.cx, s.y - s.h / 2, PLATEAU.cz]}
        receiveShadow={false}
        castShadow={false}
      >
        <boxGeometry args={[PLATEAU.w - s.inset, s.h, PLATEAU.d - s.inset]} />
      </Toon>
    ))}
    {/* plinto do diorama: fecha a base e dá peso à miniatura */}
    <Toon color="#5a4330" outline={0} position={[PLATEAU.cx, -2.32, PLATEAU.cz]} castShadow={false}>
      <boxGeometry args={[PLATEAU.w - 0.9, 0.55, PLATEAU.d - 0.9]} />
    </Toon>
    {/* dunas */}
    {DUNES.map((d, i) => (
      <Toon key={i} color={i % 2 ? PALETTE.sandLight : PALETTE.sand} position={[d.x, -0.1, d.z]} rotation={[0, d.rot, 0]} scale={[1, d.h / d.r, 1]} outline={0}>
        <coneGeometry args={[d.r, d.r, 6]} />
      </Toon>
    ))}
    {/* palmeiras na margem do Nilo */}
    {PALMS.map(([x, z], i) => (
      <Palm key={i} x={x} z={z} h={0.75 + ((i * 7) % 5) * 0.06} />
    ))}
    {/* margem do Nilo: faixa estreita e irregular (antes era uma tira verde de 0,9 de
        profundidade que lia como gramado de campo de golfe) */}
    {[-1, -0.35, 0.3, 0.95].map((k, i) => (
      <Toon
        key={k}
        color={i % 2 ? "#8a8c52" : "#7a7f47"}
        outline={0}
        position={[k * (PLATEAU.w / 2), -0.215, NILE.z + NILE.width / 2 + 0.22 + (i % 2) * 0.1]}
      >
        <boxGeometry args={[PLATEAU.w / 2.1, 0.1, 0.34 + (i % 2) * 0.16]} />
      </Toon>
    ))}
    {/* juncos: quebram a linha reta da margem e dão escala às palmeiras */}
    {Array.from({ length: 22 }).map((_, i) => {
      const cx = -9.4 + i * 0.88;
      const h = 0.2 + ((i * 13) % 5) * 0.05;
      return (
        <group key={`junco-${i}`} position={[cx, -0.02, NILE.z + NILE.width / 2 + 0.3 + ((i * 7) % 3) * 0.09]}>
          {[-1, 0, 1].map((j) => (
            <Toon
              key={j}
              color={j === 0 ? PALETTE.palmDark : PALETTE.palm}
              rotation={[0.16 * j, 0, 0.2 * j + (i % 3) * 0.06]}
              position={[j * 0.05, 0, 0]}
              outline={0.008}
            >
              <coneGeometry args={[0.028, h * (1 - Math.abs(j) * 0.18), 3]} />
            </Toon>
          ))}
        </group>
      );
    })}
  </group>
);

/** Canteiro antes da obra: a base de 230 m demarcada com cordas e estacas, as diagonais
 *  marcando o ápice, pilhas de blocos recém-chegados e dois trabalhadores medindo.
 *  Some conforme a pirâmide sobe (prop `fade`). */
export const SiteMark: React.FC<{ fade: number; center: [number, number]; side: number }> = ({ fade, center, side }) => {
  const [cx, cz] = center;
  const h = side / 2;
  const corners: [number, number][] = [
    [cx - h, cz - h],
    [cx + h, cz - h],
    [cx + h, cz + h],
    [cx - h, cz + h],
  ];
  const ropeY = 0.018;
  return (
    <group>
      {/* cordas do perímetro */}
      {corners.map(([x, z], i) => {
        const [nx, nz] = corners[(i + 1) % 4];
        const len = Math.hypot(nx - x, nz - z);
        const ang = Math.atan2(nx - x, nz - z);
        return (
          <Toon key={`rope${i}`} color={PALETTE.earthDark} outline={0} position={[(x + nx) / 2, ropeY, (z + nz) / 2]} rotation={[0, ang - Math.PI / 2, 0]} opacity={fade} castShadow={false}>
            <boxGeometry args={[len, 0.022, 0.05]} />
          </Toon>
        );
      })}
      {/* diagonais: o cruzamento marca onde fica o ápice */}
      {[0, 1].map((i) => {
        const [ax, az] = corners[i];
        const [bx, bz] = corners[(i + 2) % 4];
        const len = Math.hypot(bx - ax, bz - az);
        const ang = Math.atan2(bx - ax, bz - az);
        return (
          <Toon key={`diag${i}`} color={PALETTE.sandShadow} outline={0} position={[(ax + bx) / 2, ropeY - 0.004, (az + bz) / 2]} rotation={[0, ang - Math.PI / 2, 0]} opacity={fade * 0.75} castShadow={false}>
            <boxGeometry args={[len, 0.014, 0.04]} />
          </Toon>
        );
      })}
      {/* estacas dos cantos */}
      {corners.map(([x, z], i) => (
        <group key={`stake${i}`} position={[x, 0, z]}>
          <Toon color={PALETTE.woodDark} position={[0, 0.15, 0]} outline={0.012} opacity={fade}>
            <cylinderGeometry args={[0.018, 0.024, 0.26, 5]} />
          </Toon>
          <Toon color={PALETTE.brick} position={[0, 0.31, 0]} outline={0.012} opacity={fade}>
            <boxGeometry args={[0.13, 0.05, 0.025]} />
          </Toon>
        </group>
      ))}
      {/* pilhas de blocos no canto leste do canteiro (as pedras que acabaram de chegar) */}
      {([[cx + h + 0.6, cz + h + 0.3, 0.25] as const, [cx + h + 0.3, cz + h + 1.0, 0.85] as const, [cx + h + 1.35, cz + h - 0.15, 0.5] as const]).map(([px, pz, rot], k) => (
        <group key={`pile${k}`} position={[px, 0, pz]} rotation={[0, rot, 0]}>
          {[0, 1, 2].map((n) =>
            [0, 1].map((m) => (
              <Toon key={`b${n}${m}`} color={PALETTE.limestone} map={masonryTexture()} outline={0.012} opacity={fade} position={[(m - 0.5) * 0.25 + (n % 2) * 0.04, 0.08 + n * 0.15, 0]} rotation={[0, (n % 2 ? 0.12 : -0.08) + m * 0.03, 0]}>
                <boxGeometry args={[0.24, 0.14, 0.19]} />
              </Toon>
            )),
          )}
        </group>
      ))}
      {/* dois trabalhadores marcando o canto */}
      <Worker position={[cx + h + 0.15, 0, cz + h + 0.55]} rotation={[0, 2.5, 0]} pose="measure" scale={0.55} band={PALETTE.info} />
      <Worker position={[cx + h + 0.5, 0, cz + h + 0.15]} rotation={[0, 2.1, 0]} pose="carry" scale={0.55} band={PALETTE.woodDark} load />
      <Worker position={[cx - h + 0.5, 0, cz - h + 0.45]} rotation={[0, 0.6, 0]} pose="pull" scale={0.55} band={PALETTE.woodDark} />
    </group>
  );
};
