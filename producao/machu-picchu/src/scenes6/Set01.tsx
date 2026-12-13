import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";
import { Instanced, UNIT_BOX, type Instance } from "../components/Instanced";
import { track6 } from "../data/scenesV6";
import { Ground, Houses, MAT, RidgeBackdrop, mat, useGFrame, type HouseSpec } from "./setlib";

// SET 1 · mitos — maquete da cidade sobre a crista, dentro de um diorama fechado (raio ~34 m).
// Duas falhas geológicas brilham no chão do platô (linhas vermelhas no embasamento de granito),
// a névoa sobe pela saia (mist.on), e no "nenhum muro caiu" um clarão de sismo sacode a cena
// (quake.flash) com a cidade intacta. A câmera só faz um push curto (54→38 m).

export const CITY_HOUSES: HouseSpec[] = [
  { p: [-9, 0, -8], w: 5.6, d: 4.4, h: 2.6, yaw: 0.1 },
  { p: [-2, 0, -10], w: 5.0, d: 4.0, h: 2.4, yaw: -0.15 },
  { p: [6, 0, -9], w: 6.0, d: 4.4, h: 2.8, yaw: 0.05 },
  { p: [12, 0, -6], w: 4.8, d: 3.8, h: 2.3, yaw: 0.2 },
  { p: [-12, 0, -1], w: 5.2, d: 4.0, h: 2.5, yaw: -0.1 },
  { p: [10, 0, 2], w: 5.4, d: 4.2, h: 2.7, yaw: 0.12 },
  { p: [14, 0, 7], w: 4.6, d: 3.6, h: 2.2, yaw: -0.2 },
  { p: [-13, 0, 8], w: 5.0, d: 3.8, h: 2.4, yaw: 0.18 },
  { p: [-6, 0, 10], w: 5.6, d: 4.2, h: 2.6, yaw: -0.05 },
  { p: [3, 0, 11], w: 5.0, d: 4.0, h: 2.5, yaw: 0.1 },
  // templo do sol e residência real, maiores, ao norte da praça
  { p: [-1.5, 0, -2.5], w: 7.4, d: 5.6, h: 3.4, yaw: 0 },
  { p: [7, 0, -2.5], w: 6.2, d: 5.0, h: 3.0, yaw: 0 },
  // setor externo: miolo mais denso (foto clássica) em LOTES LIVRES — nenhum casa dentro de
  // muros/perímetro (ajuste do usuário v6.8): todos |x|<=15.3, |z|<=13.8, folga >=0.3 m
  { p: [-13, 0, -9], w: 4.6, d: 3.6, h: 2.2, yaw: 0.15 },
  { p: [13, 0, -12], w: 4.4, d: 3.4, h: 2.3, yaw: -0.1 },
  { p: [-3.5, 0, -14], w: 4.6, d: 3.4, h: 2.4, yaw: 0.05 },
  { p: [12, 0, 12], w: 4.6, d: 3.6, h: 2.5, yaw: 0 },
  { p: [-12, 0, 12], w: 4.6, d: 3.6, h: 2.2, yaw: -0.12 },
  { p: [8, 0, -13.5], w: 4.4, d: 3.2, h: 2.4, yaw: 0.08 },
];

/** Muros baixos do setor urbano (cercam a praça) — reusado pelo set 7/8 como ruínas. */
export const lowWalls = (seed: string, h = 1.1): Instance[] => {
  const runs: Array<[number, number, number, number]> = [
    [-17, -14, 15, 14],
    [-17, -14, -17, 14],
    [17, -14, 17, 14],
    [-17, 15, 17, 15],
    [-5, -6.4, 5, -6.4], // mureta da praça (norte do templo, sem invadir a casa)
  ];
  return runs.map(([x0, z0, x1, z1], i) => {
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    return {
      p: [(x0 + x1) / 2, h / 2, (z0 + z1) / 2],
      s: [len, h, 0.8],
      r: [0, Math.atan2(dx, dz) + Math.PI / 2, 0],
      c: i % 2 ? PALETTE.stoneShade : PALETTE.stone,
    } as Instance;
  });
};

export const Set01: React.FC = () => {
  const frame = useGFrame(0); // GLOBAL: as trilhas do plano são resolvidas no frame global
  const mist = clamp(track6("mist.on", frame, 0), 0, 1);
  const flash = clamp(track6("quake.flash", frame, 0), 0, 1);
  const shake = flash > 0.01 ? Math.sin(frame * 1.5) * 0.22 * flash : 0;

  const faults = useMemo<Instance[]>(
    () => [
      { p: [-7, 0.02, 1], s: [1.1, 0.05, 30], r: [0, 0.32, 0], c: "#c22730" },
      { p: [9, 0.02, -1], s: [0.9, 0.05, 32], r: [0, -0.22, 0], c: "#c22730" },
    ],
    [],
  );
  const glow = 0.45 + 0.55 * Math.abs(Math.sin(frame * 0.09));

  const mistBands = useMemo<Instance[]>(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        p: [(i - 3) * 9, -4 - i * 1.2, -20 + (i % 3) * 18],
        s: [18, 2.6, 12],
        c: PALETTE.mist,
      })),
    [],
  );

  return (
    <group>
      <RidgeBackdrop z={-46} seed="s1"  landmark />
      <group position={[shake, 0, shake * 0.6]}>
        <Ground r={21} skirt={16} />
        {/* falhas geológicas: linhas emissivas rasgando o platô */}
        <Instanced items={faults} geometry={UNIT_BOX} material={mat("#8a1a20", { emissive: new THREE.Color("#e5383b"), emissiveIntensity: 0.55 + 0.45 * glow })} color={null} />
      {/* terraços em anel descendo a saia da montanha + anéis na plataforma ao redor da
          vila: "terraços cercando a vila no alto" (ajuste do usuário v6.7) */}
      {[0, 1].map((k) => {
        const hx = 19.5 - k * 2.2;
        const hz = 18.5 - k * 2.2;
        const y = 0.1 + k * 0.22;
        return (
          <group key={k}>
            <mesh geometry={UNIT_BOX} material={MAT.stone} position={[hx, y, 0]} scale={[1, 0.5, hz * 2]} castShadow receiveShadow />
            <mesh geometry={UNIT_BOX} material={MAT.stone} position={[-hx, y, 0]} scale={[1, 0.5, hz * 2]} castShadow receiveShadow />
            <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, y, hz]} scale={[hx * 2, 0.5, 1]} castShadow receiveShadow />
            <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, y, -hz]} scale={[hx * 2, 0.5, 1]} castShadow receiveShadow />

          </group>
        );
      })}
        <Houses houses={CITY_HOUSES} seed="s1" />
        <Instanced items={lowWalls("s1")} geometry={UNIT_BOX} material={MAT.stone} color={null} shadow />
        {/* praça central: piso claro */}
        <mesh geometry={UNIT_BOX} material={MAT.path} position={[1.5, 0.04, 3]} scale={[14, 0.08, 11]} receiveShadow />
        {/* vielas entre os quarteirões (detalle da foto) */}
        <mesh geometry={UNIT_BOX} material={MAT.path} position={[-2, 0.045, -6]} scale={[3.5, 0.07, 26]} receiveShadow />
        <mesh geometry={UNIT_BOX} material={MAT.path} position={[-8, 0.045, -6.5]} scale={[26, 0.07, 3.2]} receiveShadow />
        {/* pilhas de pedra nos cantos (canteiro vivo) */}
        <Instanced
          items={Array.from({ length: 12 }, (_, i) => ({ p: [-15 + rand(`px${i}`) * 30, 0.22, -12 + rand(`pz${i}`) * 24], s: [0.7 + rand(`ps${i}`) * 0.5, 0.44, 0.6 + rand(`pt${i}`) * 0.4], r: [0, rand(`pr${i}`) * 3, 0], c: i % 2 ? PALETTE.stoneShade : PALETTE.stone }))}
          geometry={UNIT_BOX}
          material={MAT.granite}
          color={null}
          shadow
        />
      </group>
      {/* névoa subindo pela saia da montanha */}
      {mist > 0.02 ? (
        <Instanced
          items={mistBands.map((m, i) => ({ ...m, p: [m.p[0], m.p[1] + mist * (7 + i * 1.4), m.p[2]] as [number, number, number] }))}
          geometry={UNIT_BOX}
          material={mat(PALETTE.mist, { transparent: true, opacity: 0.4 * mist, depthWrite: false })}
          color={null}
        />
      ) : null}
      {/* clarão do sismo: a cidade permanece intacta */}
      {/* luz SEMPRE montada (intensidade 0 sem clarão): mudar a contagem de luzes no meio da
          cena recompila todos os shaders no GL de software e derruba o browser (crash f~120) */}
      <pointLight position={[0, 14, 0]} intensity={flash * 260} color="#ffd9a0" distance={90} />
    </group>
  );
};
