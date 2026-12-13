import { useMemo } from "react";
import { PALETTE } from "../theme";
import { clamp, rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, UNIT_SPHERE, segment, type Instance } from "../components/Instanced";
import { track6 } from "../data/scenesV6";
import { MAT, RidgeBackdrop, Trees, WaterSegment, mat, useGFrame } from "./setlib";

// SET 6 · água — "mito cinco: água por milagre": a escadaria das 16 fontes dentro de um set
// fechado. O canal desce do norte (casa da nascente, z -18) desenhando-se no chão (canal.draw);
// a escadaria ocupa o eixo central: 16 degraus-bacia de z 14 (norte, alta) a z -14 (sul, baixa),
// cada um com seu jorro, que abrem em cascata quando fountains.on chega. A câmera desce do plano
// geral (42 m) ao close na fonte do meio (20 m) casada com "dezesseis fontes".

const NF = 16;
const zOf = (i: number) => 14 - (i * 28) / (NF - 1); // fonte 0 ao norte (z 14)... 15 ao sul (z -14)
const yOf = (i: number) => 0.15 + (i * 4.2) / (NF - 1); // ...descendo 4,2 m no total

export const Set06: React.FC = () => {
  const frame = useGFrame(5);
  const draw = clamp(track6("canal.draw", frame, 0), 0, 1);
  const fount = clamp(track6("fountains.on", frame, 0), 0, 1);

  // escadaria: cada degrau é uma laje com bacia rebaixada e bico de pedra
  const slabs = useMemo<Instance[]>(
    () =>
      Array.from({ length: NF }, (_, i) => ({
        p: [0, yOf(i) - 0.45, zOf(i)],
        s: [7, 0.9, 1.75],
        c: i % 2 ? PALETTE.stone : PALETTE.stoneShade,
      })),
    [],
  );
  // maciço sob a escadaria (a rampa de pedra onde ela se apoia)
  const apron = useMemo<Instance[]>(
    () =>
      Array.from({ length: 8 }, (_, i) => {
        const yTop = yOf(Math.min(NF - 1, i * 2.2)) - 0.85; // topo logo abaixo da laje que apoia
        const h = yTop + 2.2; // da base do set (y -2,2) até yTop
        return { p: [0, -2.2 + h / 2, zOf(Math.min(NF - 1, i * 2.2))], s: [9.5, Math.max(0.6, h), 4.2], c: "#8d8577" };
      }),
    [],
  );
  // água das bacias + jorros (cascata: fonte i abre quando fount passa de i/NF)
  const jets = useMemo(() => {
    const out: Array<{ a: Vec3; b: Vec3; o: number }> = [];
    for (let i = 0; i < NF; i++) {
      const o = clamp(fount * NF - i * 0.55, 0, 1);
      if (o <= 0.02 || i === NF - 1) continue;
      // jorro: do bico da fonte i cai na bacia da fonte i+1 (abaixo)
      out.push({ a: [0, yOf(i) + 0.1, zOf(i) - 0.62], b: [0, yOf(i + 1) + 0.05, zOf(i + 1) + 0.5], o });
    }
    return out;
  }, [fount]);
  const pools = useMemo<Instance[]>(
    () =>
      Array.from({ length: NF }, (_, i) => {
        const o = clamp(fount * NF - i * 0.55, 0, 1);
        return { p: [0, yOf(i) + 0.3 * o, zOf(i) + 0.1], s: [5.2, 0.02 + 0.16 * o, 1.5] };
      }),
    [],
  );

  // canal: dois trechos — casa da nascente (norte) até o topo da escadaria, desenhado com draw
  const canalPts: Vec3[] = [
    [-6, 0.3, -20],
    [-6, 0.3, -16],
    [-3, 0.25, -15],
    [0, yOf(0) + 0.5, zOf(0) + 1.2],
  ];

  return (
    <group>
      {/* piso do set */}
      <mesh geometry={UNIT_BOX} material={MAT.grass} position={[0, -0.3, -12]} scale={[40, 0.6, 120]} receiveShadow />
      <Instanced items={apron} geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow />
      <Instanced items={slabs} geometry={UNIT_BOX} material={mat("#ffffff")} color={null} shadow />
      {/* bicos das fontes */}
      <Instanced
        items={Array.from({ length: NF }, (_, i) => ({ p: [0, yOf(i) + 0.12, zOf(i) - 0.62], s: [0.9, 0.5, 0.5] }))}
        geometry={UNIT_BOX}
        material={MAT.granite}
        color={null}
        shadow
      />
      {/* brilho animado sobre as bacias (review v6.4) */}
      <Instanced items={pools.map((q) => ({ ...q, p: [q.p[0], q.p[1] + 0.05, q.p[2]] as [number, number, number] }))} geometry={UNIT_BOX} material={mat("#cfeef6", { transparent: true, opacity: 0.13 + 0.08 * Math.sin(frame * 0.21), roughness: 0.08 })} color={null} />
      {/* água nas bacias */}
      <Instanced items={pools} geometry={UNIT_BOX} material={mat("#2f7f8f", { transparent: true, opacity: 0.7 * clamp(fount * 1.3, 0, 1), roughness: 0.12 })} color={null} />
      {/* jorros em cascata */}
      {jets.map((j, i) => (
        <WaterSegment key={i} a={j.a} b={j.b} r={0.13} opacity={j.o * 0.9} />
      ))}
      {/* canaletas de pedra ladeando o canal (ajuste do usuário v6.7) */}
      <mesh geometry={UNIT_BOX} material={MAT.granite} position={[-6.55, 0.32, -18]} scale={[0.3, 0.5, 4.4]} castShadow />
      <mesh geometry={UNIT_BOX} material={MAT.granite} position={[-5.45, 0.32, -18]} scale={[0.3, 0.5, 4.4]} castShadow />
      {/* fio d'água correndo no canal da nascente até o topo da escadaria */}
      <WaterSegment a={[-6, 0.42, -20]} b={[-6, 0.4, -16]} r={0.16} opacity={clamp(fount * 2, 0, 1)} />
      <WaterSegment a={[-6, 0.38, -16]} b={[-3, 0.33, -15]} r={0.15} opacity={clamp(fount * 2 - 0.2, 0, 1)} />
      <WaterSegment a={[-3, 0.33, -15]} b={[0, yOf(0) + 0.55, zOf(0) + 1.2]} r={0.15} opacity={clamp(fount * 2 - 0.4, 0, 1)} />
      {/* poço redondo no pé da cascata: a água chega e repousa (ajuste do usuário v6.7) */}
      <group position={[0, yOf(NF - 1) - 1.5, zOf(NF - 1) + 3.4]}>
        <mesh geometry={UNIT_CYLINDER} material={MAT.granite} position={[0, 0.1, 0]} scale={[3.6, 0.9, 3.6]} castShadow receiveShadow />
        <mesh geometry={UNIT_CYLINDER} material={mat("#2a6a78", { roughness: 0.1 })} position={[0, 0.52, 0]} scale={[2.9, 0.12, 2.9]} />
        <mesh geometry={UNIT_CYLINDER} material={mat("#e6f7fb", { transparent: true, opacity: 0.2 + 0.12 * Math.sin(frame * 0.19), roughness: 0.06 })} position={[0, 0.6, 0]} scale={[2.2, 0.1, 2.2]} />
        {/* queda da última bacia para o poço */}
        <WaterSegment a={[0, 1.1, -2.6]} b={[0, 0.6, -0.6]} r={0.12} opacity={clamp(fount * NF - (NF - 1) * 0.55, 0, 1)} />
      </group>
      {/* casa da nascente (norte) */}
      <group position={[-6, 0, -20]}>
        <mesh geometry={UNIT_BOX} material={MAT.stone} position={[0, 1.1, 0]} scale={[4.4, 2.2, 3.6]} castShadow receiveShadow />
        <mesh geometry={UNIT_BOX} material={MAT.thatch} position={[0, 2.7, 0]} scale={[5, 1.1, 4.2]} rotation={[0, 0.4, 0]} castShadow />
        <mesh geometry={UNIT_BOX} material={mat("#3d362c")} position={[0, 0.75, 1.85]} scale={[1.1, 1.5, 0.2]} />
        {/* fumaça da cozinha da nascente (review v6.4) */}
        {[0, 1, 2, 3].map((i) => {
          const cyc = ((frame * 0.35 + i * 37) % 150) / 150;
          return <mesh key={i} geometry={UNIT_SPHERE} material={mat("#d8d8d2", { transparent: true, opacity: (1 - cyc) * 0.28 })} position={[Math.sin(cyc * 6 + i) * 0.5, 3.6 + cyc * 4.5, 0]} scale={0.5 + cyc * 1.4} />;
        })}
        {draw > 0.02 ? <mesh geometry={UNIT_CYLINDER} material={MAT.water} position={[0.9, 0.4, 2.4]} rotation={[Math.PI / 2, 0, 0]} scale={[0.2, 1.2 * draw, 0.2]} /> : null}
      </group>
      {/* canal desenhado no chão */}
      {draw > 0.02
        ? canalPts.slice(0, -1).map((a, i) => {
            const b = canalPts[i + 1];
            const segT = clamp(draw * (canalPts.length - 1) - i, 0, 1);
            if (segT <= 0.01) return null;
            const end: Vec3 = [a[0] + (b[0] - a[0]) * segT, a[1] + (b[1] - a[1]) * segT, a[2] + (b[2] - a[2]) * segT];
            return (
              <group key={i}>
                <Instanced items={[segment(a, end, 0.3)]} geometry={UNIT_CYLINDER} material={mat(PALETTE.stoneShade)} color={null} />
                <Instanced items={[segment([a[0], a[1] + 0.16, a[2]], [end[0], end[1] + 0.16, end[2]], 0.18)]} geometry={UNIT_CYLINDER} material={MAT.water} color={null} />
              </group>
            );
          })
        : null}
      {/* filete final: da última fonte para o sul (escoa do set) */}
      {fount > 0.4 ? <Instanced items={[segment([0, yOf(NF - 1) - 0.05, zOf(NF - 1) - 0.8], [0, 0.02, zOf(NF - 1) - 5], 0.14)]} geometry={UNIT_CYLINDER} material={MAT.water} color={null} /> : null}
      {/* vegetação da borda (selva de nuvem) */}
      <Trees
        spots={Array.from({ length: 14 }, (_, i) => {
          const side = i % 2 ? 1 : -1;
          return [side * (8 + rand(`vx${i}`) * 7), -20 + rand(`vz${i}`) * 38] as [number, number];
        })}
        t={1}
        seed="s6"
        h={4.4}
      />
      <RidgeBackdrop z={-44} seed="s6"  landmark />
    </group>
  );
};
