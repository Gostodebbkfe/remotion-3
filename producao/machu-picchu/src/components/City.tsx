// Machu Picchu — setor urbano: muro perimetral, praça central, feixes de edifícios com telhado
// de palha, Templo do Sol (curvo), pirâmide do Intihuatana, residência real e o muro-demo de
// pedras trapezoidais (s5). city.rise ergue a cidade; roofs.on cobre/destitui; stones.dance faz
// os muros "dançarem" no sismo (deslocam e reassentam).
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { CITY, INTIHUATANA, PLAZA, ROYAL, TEMPLE_SUN, WALL_H } from "./siteConstants";
import { Instanced, type Instance } from "./Instanced";
import { courseModTex, modTex } from "./textures";

const rand = (k: string) => {
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

export const City: React.FC = () => {
  const frame = useCurrentFrame();
  const rise = track("city.rise", frame, 0);
  const roofs = track("roofs.on", frame, 0);
  const dance = track("stones.dance", frame, 0) * track("quake.on", frame, 0);
  const shake = dance > 0.01 ? Math.sin(frame * 1.35) * 0.5 * dance : 0;

  const { blocks, thatch } = useMemo(() => {
    const blocks: Instance[] = [];
    const thatch: Instance[] = [];
    const clusters: Array<[number, number, number, number]> = [
      [28, 88, -50, 66], // setor leste (residencial)
      [-88, -28, -46, 40], // setor oeste
      [-16, 20, -108, -60], // setor sagrado (norte da praça)
    ];
    let k = 0;
    for (const [x0, x1, z0, z1] of clusters) {
      for (let i = 0; i < 10; i++) {
        const w = 8 + rand(`w${k}`) * 8;
        const d = 8 + rand(`d${k}`) * 7;
        const h = 3.6 + rand(`h${k}`) * 2.6;
        const x = x0 + rand(`x${k}`) * (x1 - x0 - w) + w / 2;
        const z = z0 + rand(`z${k}`) * (z1 - z0 - d) + d / 2;
        blocks.push({ p: [x, h / 2, z], s: [w, h, d], c: k % 3 ? PALETTE.stone : PALETTE.stoneShade });
        thatch.push({ p: [x, h + 1.5, z], s: [w * 0.78, 3.0, d * 0.78], r: [0, Math.PI / 4, 0], c: k % 2 ? PALETTE.thatch : PALETTE.thatchDark });
        k++;
      }
    }
    return { blocks, thatch };
  }, []);

  if (rise <= 0.01) return null;
  return (
    <group position={[shake, 0, shake * 0.6]}>
      {/* muro perimetral com leve inclinação para dentro (anti-sismo) */}
      <group scale={[1, Math.max(0.01, rise), 1]}>
        {[
          [0, CITY.z0, CITY.x1 - CITY.x0 + 4, 3, 0],
          [0, CITY.z1, CITY.x1 - CITY.x0 + 4, 3, 0],
          [CITY.x0, (CITY.z0 + CITY.z1) / 2, 3, CITY.z1 - CITY.z0, 0],
          [CITY.x1, (CITY.z0 + CITY.z1) / 2, 3, CITY.z1 - CITY.z0, 0],
        ].map(([x, z, w, d, r], i) => (
          <mesh key={i} position={[x, WALL_H / 2, z]} rotation={[r, 0, 0]} castShadow>
            <boxGeometry args={[w, WALL_H, d]} />
            <meshStandardMaterial color={PALETTE.stoneShade} {...MATTE} />
          </mesh>
        ))}
        <mesh position={[0, 0.12, (PLAZA.z0 + PLAZA.z1) / 2]} receiveShadow>
          <boxGeometry args={[PLAZA.x1 - PLAZA.x0, 0.3, PLAZA.z1 - PLAZA.z0]} />
          <meshStandardMaterial color={PALETTE.terraceGreen2} {...MATTE} />
        </mesh>
        <Instanced items={blocks} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE, map: courseModTex(2) ?? undefined })} color={null} shadow />
        {/* Templo do Sol: parede curva */}
        <mesh position={[TEMPLE_SUN[0], 2.6, TEMPLE_SUN[1]]} castShadow>
          <cylinderGeometry args={[9, 10, 5.2, 12, 1, true, 0, Math.PI * 1.2]} />
          <meshStandardMaterial color={PALETTE.stone} side={THREE.DoubleSide} {...MATTE} />
        </mesh>
        {/* Intihuatana: pirâmide em 3 degraus + o pilar de pedra */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[INTIHUATANA[0], 1.4 + i * 2.4, INTIHUATANA[1]]} castShadow>
            <boxGeometry args={[26 - i * 6, 2.6, 22 - i * 5]} />
            <meshStandardMaterial color={i % 2 ? PALETTE.stoneShade : PALETTE.stone} {...MATTE} />
          </mesh>
        ))}
        <mesh position={[INTIHUATANA[0], 8.4, INTIHUATANA[1]]} castShadow>
          <boxGeometry args={[2.2, 2.6, 2.2]} />
          <meshStandardMaterial color={PALETTE.granite} {...MATTE} />
        </mesh>
        <mesh position={[ROYAL[0], 3, ROYAL[1]]} castShadow>
          <boxGeometry args={[22, 6, 18]} />
          <meshStandardMaterial color={PALETTE.stone} {...MATTE} />
        </mesh>
      </group>
      {roofs > 0.02 ? (
        <group scale={[1, Math.max(0.01, Math.min(1, rise * 1.2)) * roofs, 1]}>
          <Instanced items={thatch} geometry={new THREE.ConeGeometry(1, 1, 4)} material={new THREE.MeshStandardMaterial({ ...MATTE, map: modTex(13, 3) ?? undefined })} color={null} shadow />
        </group>
      ) : null}
      <DemoWall />
    </group>
  );
};

/** Muro-demo em close (s5): fiadas de pedras trapezoidais que se encaixam (walls.fit). */
const DemoWall: React.FC = () => {
  const frame = useCurrentFrame();
  const fit = track("walls.fit", frame, 0);
  const stones = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 6; i++) {
        const w = 3.4 + ((i + row) % 2) * 1.1;
        out.push({
          p: [-46 + i * 4.6 + (row % 2) * 2, 1 + row * 2.1, -55],
          r: [0, 0, (i % 2 ? -1 : 1) * 0.035],
          s: [w, 2, 2.6],
          c: (i + row) % 3 ? PALETTE.stone : PALETTE.granite,
        });
      }
    }
    return out;
  }, []);
  if (fit <= 0.02) return null;
  return (
    <group scale={[1, Math.max(0.01, fit), 1]}>
      <Instanced items={stones} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshStandardMaterial({ ...MATTE, map: modTex(15, 4) ?? undefined })} color={null} shadow />
    </group>
  );
};
