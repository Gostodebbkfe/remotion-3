import { useMemo } from "react";
import { PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_SPHERE, type Instance } from "../components/Instanced";
import { track6 } from "../data/scenesV6";
import { CropTufts, Llama, MAT, mat, useGFrame } from "./setlib";

// SET 4 · terraços — "mito três: só plantio": a escadaria agrícola vista de baixo (sul), com o
// corte-filtro do primeiro terraço mostrando as camadas (pedra > cascalho > areia > solo) e a
// água da chuva descendo por elas (filter.flow) sem virar lama. Os cultivos aparecem com
// crops.on. A câmera sobe devagar (terrWide → terrHigh) revelando a escadaria inteira.
//
// Geometria: 8 terraços subindo para o norte; cada degrau = muro de pedra (face sul) + leito.
// O terraço mais próximo da câmera (i=0) tem a ponta leste cortada: vê-se o sanduíche de camadas.

const N = 8;
const STEP_H = 1.5;
const STEP_D = 4.4;

export const Set04: React.FC = () => {
  const frame = useGFrame(3);
  const crops = clamp(track6("crops.on", frame, 0), 0, 1);
  const flow = clamp(track6("filter.flow", frame, 0), 0, 1);

  const walls = useMemo<Instance[]>(
    () =>
      Array.from({ length: N }, (_, i) => ({
        p: [0, i * STEP_H + STEP_H / 2, 12 - i * STEP_D],
        s: [30, STEP_H, 1.1],
        r: [0, (i % 3 - 1) * 0.006, 0],
        c: [PALETTE.stone, PALETTE.stoneShade, "#a89e8c"][i % 3],
      })),
    [],
  );
  const beds = useMemo<Instance[]>(
    () =>
      Array.from({ length: N }, (_, i) => ({
        p: [0, i * STEP_H + STEP_H + 0.08, 12 - i * STEP_D - STEP_D / 2 - 0.55],
        s: [30, 0.16, STEP_D - 1.1],
      })),
    [],
  );
  // encosta de solo atrás/abaixo da escadaria (o set não flutua: terra até a base)
  // cultivos: 9 tufos por terraço, já com a altura do leito de cada degrau
  const cropSpots = useMemo(
    () =>
      Array.from({ length: N * 9 }, (_, i) => {
        const row = Math.floor(i / 9);
        return [-13 + (i % 9) * 3.2 + rand(`tx${i}`) * 1.4, row * STEP_H + STEP_H + 0.16, 12 - row * STEP_D - STEP_D / 2 - 0.4] as [number, number, number];
      }),
    [],
  );

  // camadas do corte-filtro (terraço 0, ponta leste): solo > areia > cascalho > pedra
  const cut = useMemo<Instance[]>(
    () => [
      { p: [-10.5, 1.62, 12.9], s: [4.6, 0.5, 2.6], c: PALETTE.soil },
      { p: [-10.5, 1.24, 12.9], s: [4.6, 0.42, 2.6], c: PALETTE.sand },
      { p: [-10.5, 0.78, 12.9], s: [4.6, 0.6, 2.6], c: PALETTE.gravel },
      { p: [-10.5, 0.28, 12.9], s: [4.6, 0.56, 2.6], c: "#8d8577" },
    ],
    [],
  );

  // gotas descendo pelas camadas do corte e saindo limpas na base
  const drops = useMemo<Instance[]>(() => {
    if (flow <= 0.02) return [];
    const out: Instance[] = [];
    for (let i = 0; i < 10; i++) {
      const cyc = ((frame * 1.1 + i * 24) % 120) / 120;
      const x = -12.4 + rand(`fx${i}`) * 3.6;
      const y = 2.6 - cyc * 3.2;
      out.push({ p: [x, y, 13.2 + rand(`fz${i}`) * 0.2], s: [0.16, 0.3, 0.16], c: cyc > 0.85 ? PALETTE.pool : "#9fd4e8" });
    }
    return out;
  }, [flow, frame]);

  return (
    <group>
      {/* maciço da encosta sob a escadaria */}
      <mesh geometry={UNIT_BOX} material={MAT.soil} position={[0, -12.1, -6]} scale={[36, 24, 44]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 0.02, 16]} scale={[36, 0.1, 9]} receiveShadow />
      <Instanced items={walls} geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow />
      <Instanced items={beds} geometry={UNIT_BOX} material={MAT.grass} color={null} shadow />
      {/* topo da escadaria: plataforma com mais dois muros (a "cidade" fica acima, fora de quadro) */}
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, N * STEP_H + 0.8, 12 - N * STEP_D - 1]} scale={[30, 1.6, 1.1]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, N * STEP_H + 1.66, 12 - N * STEP_D - 4]} scale={[30, 0.16, 6]} receiveShadow />
      <CropTufts spots={cropSpots} t={crops} seed="s4" />
      {/* lhamas pastando nos terraços (referência fotográfica v6.5) */}
      <Llama p={[-6, 4.66, 0.6]} yaw={0.5} grazing frame={frame} sc={0.92} />
      <Llama p={[5.5, 7.66, -8.2]} yaw={-0.7} grazing={false} frame={frame} sc={0.88} tone="#c09a6a" />
      {/* corte-filtro didático */}
      <Instanced items={cut} geometry={UNIT_BOX} material={mat("#ffffff")} color={null} />
      {drops.length ? <Instanced items={drops} geometry={UNIT_SPHERE} material={mat("#9fd4e8", { transparent: true, opacity: 0.85 * flow, roughness: 0.3 })} color={null} /> : null}
    </group>
  );
};
