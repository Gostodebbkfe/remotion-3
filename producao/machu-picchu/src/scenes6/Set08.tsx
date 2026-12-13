import { useMemo } from "react";
import { PALETTE } from "../theme";
import { clamp, rand } from "../utils/animation";
import { Instanced, UNIT_BOX, type Instance } from "../components/Instanced";
import { track6 } from "../data/scenesV6";
import { Ground, Houses, Llama, MAT, RidgeBackdrop, Trees, Walker, mat, useGFrame } from "./setlib";
import { CITY_HOUSES, lowWalls } from "./Set01";

// SET 8 · verdade — HOJE: as mesmas ruínas do set 7 (floresta já madura), com os turistas de
// 1911 chegando com os guias locais e, no fecho, o FANTASMA da cidade original (volumes
// translúcidos com telhados) se sobrepondo às ruínas enquanto a narração diz "nunca foi magia:
// foi engenharia". A câmera fecha no grupo e depois no cartão final (ghost.on, fade).

const TOURISTS: Array<{ p: [number, number, number]; yaw: number; mode: "photo" | "stand"; c: string; ph: number }> = [
  { p: [-3, 0, 9], yaw: 0.3, mode: "photo", c: "#d84343", ph: 0.2 },
  { p: [-1, 0, 10], yaw: -0.2, mode: "stand", c: "#3f7df6", ph: 0.5 },
  { p: [1, 0, 9.2], yaw: 0.5, mode: "photo", c: "#e8b23a", ph: 0.8 },
  { p: [2.6, 0, 10.4], yaw: -0.4, mode: "stand", c: "#37a862", ph: 0.35 },
  { p: [-5, 0, 11], yaw: 0.1, mode: "stand", c: "#8a4fb8", ph: 0.65 },
  // guias locais à frente do grupo
  { p: [-4, 0, 6.5], yaw: 2.6, mode: "stand", c: "#8f3b2c", ph: 0.1 },
  { p: [-2, 0, 5.8], yaw: 2.9, mode: "stand", c: "#7a4a22", ph: 0.45 },
];

const TREE_SPOTS: Array<[number, number]> = (() => {
  const out: Array<[number, number]> = [];
  for (let i = 0; i < 22; i++) {
    const ang = (i / 22) * Math.PI * 2;
    const r = 15 + rand(`s8r${i}`) * 7;
    const zz = Math.sin(ang) * r * 0.8;
    if (zz > 5 && Math.abs(Math.cos(ang) * r) < 13) continue; // setor sul livre para a câmera
    out.push([Math.cos(ang) * r, zz]);
  }
  return out;
})();

export const Set08: React.FC = () => {
  const frame = useGFrame(7);
  const ghost = clamp(track6("ghost.on", frame, 0), 0, 1);

  const ruinWalls = useMemo<Instance[]>(() => lowWalls("s1").map((w) => ({ ...w, s: [(w.s as number[])[0], (w.s as number[])[1] * 0.68, (w.s as number[])[2]], p: [w.p[0], ((w.s as number[])[1] * 0.68) / 2, w.p[2]] })), []);

  return (
    <group>
      <RidgeBackdrop z={-46} seed="s8"  landmark />
      <Ground r={21} skirt={16} />
      {/* curvas de nível em pedra na borda do platô: terraços cercando a vila vista do alto
          (contorno da crista como na foto clássica — ajuste do usuário v6.7) */}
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
      {/* ruínas sem telhado */}
      <Houses houses={CITY_HOUSES} roofs={0} seed="s1" />
      <Instanced items={ruinWalls} geometry={UNIT_BOX} material={MAT.stone} color={null} shadow />
      <mesh geometry={UNIT_BOX} material={MAT.path} position={[1.5, 0.04, 3]} scale={[14, 0.08, 11]} receiveShadow />
      {/* trilha de visita (sul) */}
      <mesh geometry={UNIT_BOX} material={MAT.path} position={[0, 0.05, 11.5]} scale={[18, 0.1, 3.4]} receiveShadow />
      {/* vielas do setor urbano, como no set 1 (detalhe da cidade, ajuste v6.7) */}
      <mesh geometry={UNIT_BOX} material={MAT.path} position={[-2, 0.045, -6]} scale={[3.5, 0.07, 26]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={MAT.path} position={[-8, 0.045, -6.5]} scale={[26, 0.07, 3.2]} receiveShadow />
      {/* fantasma da cidade original: volumes translúcidos + telhados, sobre as ruínas */}
      {ghost > 0.02 ? (
        <group>
          <Houses houses={CITY_HOUSES} roofs={1} ghost={1} seed="s1" />
          <Instanced items={lowWalls("s1")} geometry={UNIT_BOX} material={mat("#e9f2ff", { transparent: true, opacity: 0.24 * ghost, depthWrite: false })} color={null} />
        </group>
      ) : null}
      {/* turistas + guias (todos parados ou fotografando — sem andar: nada de gente correndo) */}
      {TOURISTS.map((t, i) => (
        <Walker key={i} pts={[t.p, t.p]} u={0} color={t.c} mode={t.mode} ph={t.ph} moving={t.mode === "stand" ? 0.25 : 0.6} rate={1.4} />
      ))}
      {/* floresta madura na borda */}
      <Trees spots={TREE_SPOTS} t={1} seed="s8" h={5.8} />
      {/* lhamas na praça, como nas fotos de hoje (referência fotográfica v6.5) */}
      <Llama p={[-3.5, 0.08, 5.5]} yaw={0.9} grazing frame={frame} />
      <Llama p={[4.8, 0.08, 7.2]} yaw={-0.5} grazing={false} frame={frame} tone="#c09a6a" />
      <Instanced
        items={Array.from({ length: 5 }, (_, i) => ({ p: [-14 + i * 7, 0.6 + rand(`n${i}`) * 0.5, 13 + rand(`nz${i}`) * 5], s: [9, 1.2, 4.5] }))}
        geometry={UNIT_BOX}
        material={mat(PALETTE.mist, { transparent: true, opacity: 0.15, depthWrite: false })}
        color={null}
      />
    </group>
  );
};
