import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { rand, randRange } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, UNIT_CONE, type Instance } from "./Instanced";
import { AGRA, FORT, GROUND_Y, RIVER, SOIL, TERRACE, TERRACE_STRIPS, WELLS } from "./siteConstants";

// Terreno do diorama: a planície de Agra, o Yamuna correndo para leste (filetes de água que derivam), o solo da margem em
// corte (raio-x na cena 3) com os poços de fundação e o aterro de pedra e cal, a cidade de Agra ao sul do portão e o forte
// na mesma margem, a leste. O terraço de arenito sobe sobre o solo pela trilha terrace.build (cena 3).

export const Terrain: React.FC = () => {
  const frame = useCurrentFrame();
  const wells = Math.min(1, Math.max(0, track("foundation.wells", frame, 1)));
  const fill = Math.min(1, Math.max(0, track("foundation.fill", frame, 1)));
  const terrace = Math.min(1, Math.max(0, track("terrace.build", frame, 1)));
  const soilOpacity = 1 - 0.7 * wells * (1 - terrace);

  // poços (buracos escuros) e o aterro de pedra e cal — crescem para baixo a partir da margem
  const wellItems = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < WELLS.nx; i++) {
      for (let j = 0; j < WELLS.nz; j++) {
        const x = (i - (WELLS.nx - 1) / 2) * WELLS.dx;
        const z = -60 + (j - (WELLS.nz - 1) / 2) * WELLS.dz;
        out.push({ p: [x, GROUND_Y - 4.5 * wells, z], s: [WELLS.r, 9 * wells, WELLS.r], c: "#1d140e" });
      }
    }
    return out;
  }, [wells]);
  const fillItems = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    if (fill <= 0.002) return out;
    for (let i = 0; i < WELLS.nx; i++) {
      for (let j = 0; j < WELLS.nz; j++) {
        const x = (i - (WELLS.nx - 1) / 2) * WELLS.dx;
        const z = -60 + (j - (WELLS.nz - 1) / 2) * WELLS.dz;
        out.push({ p: [x, WELLS.bottom + 4.5 * fill, z], s: [WELLS.r - 0.3, 9 * fill, WELLS.r - 0.3], c: PALETTE.lime });
      }
    }
    return out;
  }, [fill]);

  // o terraço em faixas e blocos: cada bloco levanta (escala y 0 → 3 m) na sua vez, do rio para o sul e da esquerda para a direita
  const terraceItems = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    const NZ = TERRACE_STRIPS;
    const NX = 10;
    const dz = (TERRACE.z1 - TERRACE.z0) / NZ;
    const dx = (TERRACE.x1 - TERRACE.x0) / NX;
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const delay = (j / NZ) * 0.75 + ((i + (j % 2) * 0.5) / NX) * 0.25;
        const p = Math.min(1, Math.max(0, (terrace - delay) / 0.25));
        if (p <= 0.002) continue;
        // micro-degrau determinístico no topo (≤ 2,4 cm): os blocos se sobrepõem 6 cm em
        // planta para esconder emendas durante a subida; topos exatamente coplanares no
        // terraço pronto causavam z-fighting no chão visto de cima/grande angular
        const h = 3 * p - ((i + 2 * j) % 3) * 0.012 * p;
        out.push({
          p: [TERRACE.x0 + (i + 0.5) * dx, GROUND_Y + h / 2, TERRACE.z0 + (j + 0.5) * dz],
          s: [dx + 0.06, h, dz + 0.06],
          c: (i * 7 + j * 3) % 11 === 0 ? PALETTE.sandstoneDark : PALETTE.sandstone,
        });
      }
    }
    return out;
  }, [terrace]);

  // filetes de água derivando para leste (a corrente do Yamuna): função pura do frame
  const flow = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 90; i++) {
      const span = 1500;
      const x = -750 + ((rand(`fx${i}`) * span + frame * (0.9 + rand(`fv${i}`) * 0.6)) % span);
      const z = RIVER.z0 + 10 + rand(`fz${i}`) * (RIVER.z1 - RIVER.z0 - 20);
      out.push({ p: [x, RIVER.y + 0.05, z], s: [14 + rand(`fl${i}`) * 26, 0.08, 0.9], c: "#9cc0cc" });
    }
    return out;
  }, [frame]);

  // cidade de Agra: quadras de casas baixas ao sul do portão
  const houses = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let gx = AGRA.x0 + 12; gx < AGRA.x1 - 12; gx += 22) {
      for (let gz = AGRA.z0 + 12; gz < AGRA.z1 - 12; gz += 20) {
        const k = `h${gx},${gz}`;
        if (rand(k) < 0.18) continue;
        const w = 9 + randRange(`${k}w`, 0, 7);
        const d = 8 + randRange(`${k}d`, 0, 6);
        const h = 5 + randRange(`${k}h`, 0, 5);
        out.push({ p: [gx + randRange(`${k}x`, -4, 4), GROUND_Y, gz + randRange(`${k}z`, -3, 3)], s: [w, h, d], c: PALETTE.town });
        out.push({ p: [gx + randRange(`${k}x`, -4, 4), GROUND_Y + h + 0.6, gz + randRange(`${k}z`, -3, 3)], s: [w + 1, 1.2, d + 1], c: PALETTE.townRoof });
      }
    }
    return out;
  }, []);

  // árvores do Mehtab Bagh (margem norte) e salpicos de vegetação na planície
  const trees = useMemo<{ trunks: Instance[]; crowns: Instance[] }>(() => {
    const trunks: Instance[] = [];
    const crowns: Instance[] = [];
    const add = (x: number, z: number, k: string) => {
      const h = 6 + randRange(`${k}h`, 0, 5);
      trunks.push({ p: [x, GROUND_Y + h / 2, z], s: [0.5, h, 0.5], c: PALETTE.trunk });
      crowns.push({ p: [x, GROUND_Y + h + 3, z], s: [5, 9, 5], c: rand(`${k}c`) < 0.5 ? PALETTE.garden : PALETTE.gardenDark });
    };
    for (let i = 0; i < 70; i++) add(randRange(`mb${i}`, -400, 400), randRange(`mbz${i}`, RIVER.z0 - 70, RIVER.z0 - 14), `m${i}`);
    for (let i = 0; i < 60; i++) add(randRange(`pl${i}`, -700, 700), randRange(`plz${i}`, 620, 900), `p${i}`);
    return { trunks, crowns };
  }, []);

  const soilMat = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.soil, ...MATTE, transparent: true }), []);
  soilMat.opacity = soilOpacity;
  const wellMat = useMemo(() => new THREE.MeshStandardMaterial({ ...MATTE }), []);
  const flowMat = useMemo(() => new THREE.MeshStandardMaterial({ ...MATTE, roughness: 0.5 }), []);
  const houseMat = useMemo(() => new THREE.MeshStandardMaterial({ ...MATTE }), []);
  const terraceMat = useMemo(() => new THREE.MeshStandardMaterial({ ...MATTE }), []);

  return (
    <group>
      {/* planície de Agra nas duas margens (o bloco de solo da fundação fica num vão, para o corte da cena 3 não misturar com o verde) */}
      <mesh position={[0, GROUND_Y - 0.5, (SOIL.z1 + 1540) / 2]} receiveShadow>
        <boxGeometry args={[3200, 1, 1540 - SOIL.z1]} />
        <meshStandardMaterial color="#9aa86e" {...MATTE} />
      </mesh>
      <mesh position={[0, GROUND_Y - 0.5, (RIVER.z1 + SOIL.z0) / 2]} receiveShadow>
        <boxGeometry args={[3200, 1, SOIL.z0 - RIVER.z1]} />
        <meshStandardMaterial color="#9aa86e" {...MATTE} />
      </mesh>
      <mesh position={[0, GROUND_Y - 0.5, -900]} receiveShadow>
        <boxGeometry args={[3200, 1, 1260]} />
        <meshStandardMaterial color="#9aa86e" {...MATTE} />
      </mesh>
      {/* Yamuna */}
      <mesh position={[0, RIVER.y - 0.5, (RIVER.z0 + RIVER.z1) / 2]} receiveShadow>
        <boxGeometry args={[3200, 1, RIVER.z1 - RIVER.z0]} />
        <meshStandardMaterial color={PALETTE.water} roughness={0.35} metalness={0.1} flatShading />
      </mesh>
      <Instanced items={flow} geometry={UNIT_BOX} material={flowMat} color={null} />
      {/* solo da margem em corte (semitransparente quando os poços aparecem) */}
      <mesh position={[0, (SOIL.bottom + GROUND_Y) / 2, (SOIL.z0 + SOIL.z1) / 2]} material={soilMat} castShadow>
        <boxGeometry args={[SOIL.x1 - SOIL.x0, GROUND_Y - SOIL.bottom, SOIL.z1 - SOIL.z0]} />
      </mesh>
      {/* camada firme sob os poços (o fundo do corte) */}
      <mesh position={[0, WELLS.bottom - 0.4, (SOIL.z0 + SOIL.z1) / 2]} receiveShadow>
        <boxGeometry args={[SOIL.x1 - SOIL.x0, 0.8, SOIL.z1 - SOIL.z0]} />
        <meshStandardMaterial color="#5a4a3a" {...MATTE} />
      </mesh>
      <Instanced items={wellItems} geometry={UNIT_CYLINDER} material={wellMat} color={null} />
      <Instanced items={fillItems} geometry={UNIT_CYLINDER} material={wellMat} color={null} />
      {/* terraço de arenito vermelho: contém o conjunto; na cena 3 sobe em 8 faixas (do rio para o sul), cada faixa em
          10 blocos que levantam um a um — os trabalhadores (People) pisam nas faixas já erguidas */}
      <Instanced items={terraceItems} geometry={UNIT_BOX} material={terraceMat} color={null} shadow />
      {/* muro de contenção na face do rio (mais escuro): 2 cm acima do topo das faixas e
          10 cm para fora da face do rio — coplanaridade ali causava z-fighting na borda */}
      {terrace > 0.98 ? (
        <mesh position={[0, GROUND_Y + 1.51, TERRACE.z0 + 0.55]} castShadow receiveShadow>
          <boxGeometry args={[TERRACE.x1 - TERRACE.x0, 3.02, 1.3]} />
          <meshStandardMaterial color={PALETTE.sandstoneDark} {...MATTE} />
        </mesh>
      ) : null}
      {/* cidade de Agra */}
      <Instanced items={houses} geometry={UNIT_BOX} material={houseMat} color={null} shadow />
      {/* forte de Agra, a leste na mesma margem */}
      <group position={[(FORT.x0 + FORT.x1) / 2, GROUND_Y, (FORT.z0 + FORT.z1) / 2]}>
        <mesh position={[0, FORT.h / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[FORT.x1 - FORT.x0, FORT.h, FORT.z1 - FORT.z0]} />
          <meshStandardMaterial color={PALETTE.fort} {...MATTE} />
        </mesh>
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
          <mesh key={i} position={[sx * (FORT.x1 - FORT.x0) / 2, FORT.h + 2, sz * (FORT.z1 - FORT.z0) / 2]} castShadow>
            <cylinderGeometry args={[7, 8, 12, 8]} />
            <meshStandardMaterial color={PALETTE.sandstoneDark} {...MATTE} />
          </mesh>
        ))}
      </group>
      {/* árvores */}
      <Instanced items={trees.trunks} geometry={UNIT_CYLINDER} material={houseMat} color={null} />
      <Instanced items={trees.crowns} geometry={UNIT_CONE} material={houseMat} color={null} shadow />
    </group>
  );
};

