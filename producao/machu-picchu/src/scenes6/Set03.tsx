import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, UNIT_SPHERE, type Instance } from "../components/Instanced";
import { track6 } from "../data/scenesV6";
import { MAT, mat, useGFrame } from "./setlib";

// SET 3 · subsolo — testemunho (corte) de fundação: 60% da obra é o que ninguém vê.
// Da esquerda para a direita: muro + piso no nível do chão, e abaixo as camadas que a narração
// lista — solo fértil, areia, cascalho, lascas de granito sobre a rocha-mãe — com dois drenos de
// lascas brancas que se constroem (drains.build) e gotas de chuva atravessando o filtro
// (cut.layers). A câmera desce em tilt (cutFront → cutLow) seguindo as camadas.
//
// Camadas (topo → base), espessuras didáticas:
//   y  0.0 .. -1.4  solo fértil      (PALETTE.soil)
//   y -1.4 .. -3.4  areia            (PALETTE.sand)
//   y -3.4 .. -6.0  cascalho         (PALETTE.gravel)
//   y -6.0 .. -9.0  lascas de granito (PALETTE.chips)  <- drenos aqui
//   y -9.0 .. -12   rocha-mãe        (graniteDark)

const LAYERS: Array<{ y0: number; h: number; m: THREE.Material }> = [
  { y0: 0, h: 1.4, m: MAT.soil },
  { y0: -1.4, h: 2.0, m: MAT.sand },
  { y0: -3.4, h: 2.6, m: MAT.gravel },
  { y0: -6.0, h: 3.0, m: MAT.chips },
];

const X0 = -13; // borda oeste do testemunho
const W = 26; // largura (x)
const D = 13; // profundidade (z)

export const Set03: React.FC = () => {
  const frame = useGFrame(2);
  const build = clamp(track6("drains.build", frame, 0), 0, 1);
  const flow = clamp(track6("cut.layers", frame, 0), 0, 1);

  // drenos: trincheiras de lascas brancas descendo em degraus até o dreno coletor
  const drains = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    const n = Math.round(build * 9);
    for (let i = 0; i < n; i++) {
      out.push({ p: [-9 + i * 1.7, -6.6 + (i % 3) * 0.12, 6.1], s: [1.5, 0.9, 1.6], c: "#efe9db" });
    }
    if (build > 0.55) out.push({ p: [3, -7.4, 6.1], s: [W - 4, 1.1, 1.6], c: "#e4ddcc" }); // coletor
    return out;
  }, [build]);

  // gotas de chuva atravessando o filtro (ciclo determinístico por frame)
  const drops = useMemo<Instance[]>(() => {
    if (flow <= 0.02) return [];
    const out: Instance[] = [];
    for (let i = 0; i < 16; i++) {
      const x = X0 + 2 + rand(`dx${i}`) * (W - 4);
      const cycle = ((frame * 0.9 + rand(`dp${i}`) * 240) % 240) / 240; // 8 s por travessia
      const y = 2.5 - cycle * (2.5 + 8.4);
      if (y > -9) out.push({ p: [x, y, 6.25], s: [0.16, 0.34, 0.16], c: PALETTE.pool });
    }
    return out;
  }, [flow, frame]);

  return (
    <group>
      {/* rocha-mãe (base do set — aqui o chão é a própria rocha, sem platô) */}
      <mesh geometry={UNIT_BOX} material={mat("#57504a")} position={[0, -16, 0]} scale={[W + 14, 14, D + 14]} receiveShadow />
      {/* camadas do filtro */}
      {LAYERS.map((l, i) => (
        <mesh key={i} geometry={UNIT_BOX} material={l.m} position={[0, l.y0 - l.h / 2, 0]} scale={[W, l.h, D]} castShadow receiveShadow />
      ))}
      {/* muro + piso no nível do chão (a obra que se vê) */}
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, 0.05, -D / 2 + 3.4]} scale={[W + 10, 0.1, 12]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 1.5, -D / 2 + 1.2]} scale={[W - 2, 3, 1.6]} castShadow receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 0.6, -D / 2 + 3.2]} scale={[W - 2, 1.2, 2.6]} castShadow receiveShadow />
      {/* sapata escalonada da fundação */}
      <mesh geometry={UNIT_BOX} material={MAT.granite} position={[0, -0.7, -D / 2 + 1.6]} scale={[W - 1, 1.6, 2.6]} castShadow />
      {/* drenos de lascas */}
      <Instanced items={drains} geometry={UNIT_BOX} material={mat("#ffffff")} color={null} />
      {/* gotas atravessando */}
      {drops.length ? <Instanced items={drops} geometry={UNIT_SPHERE} material={mat(PALETTE.pool, { transparent: true, opacity: 0.85 * flow, roughness: 0.3 })} color={null} /> : null}
      {/* água coletada saindo pelo dreno (leste) */}
      {build > 0.6 ? (
        <mesh geometry={UNIT_CYLINDER} material={MAT.water} position={[W / 2 - 1, -7.4, 2.6]} rotation={[0, 0, Math.PI / 2]} scale={[0.5, 6 * clamp((build - 0.6) / 0.4, 0, 1), 0.5]} />
      ) : null}
    </group>
  );
};
