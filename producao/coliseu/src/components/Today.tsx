// O Coliseu como monumento-visita (gancho e cena 8): a praça pavimentada em volta (paralelepípedos com meio-fio), a
// cerca baixa que separa os visitantes do monumento, os totems de informação nas entradas, as bilheteiras e os
// pinheiros-para-sombrinha na borda norte da praça. Tudo entra junto com `amount` (trilha plaza.on).
import { useMemo } from "react";
import * as THREE from "three";
import { MATTE } from "../theme";
import { rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_CYLINDER, ringGeometry, type Instance } from "./Instanced";
import { COLOSSEUM_A, COLOSSEUM_B, ell, ellYaw } from "./siteConstants";

export type TodayProps = { amount: number };

const PLAZA_IN = 1.5;
const PLAZA_OUT = 36;
const FENCE_R = 30;

const mat = (color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, ...MATTE, ...opts });

export const Today: React.FC<TodayProps> = ({ amount }) => {
  const a = Math.max(0, Math.min(1, amount));
  const mats = useMemo(
    () => ({
      paving: mat("#b6ab95", { transparent: true }),
      curb: mat("#8e8577", { transparent: true }),
      iron: mat("#3a3d42", { transparent: true }),
      board: mat("#1b2838", { transparent: true }),
      stripe: mat("#4fdcff", { transparent: true }),
      kiosk: mat("#e9e4d8", { transparent: true }),
      kioskRoof: mat("#2b3340", { transparent: true }),
      trunk: mat("#5a4030", { transparent: true }),
      crown: mat("#4f7a35", { transparent: true }),
    }),
    [],
  );
  Object.values(mats).forEach((m) => (m.opacity = a));

  const plazaGeo = useMemo(() => ringGeometry(COLOSSEUM_A + PLAZA_OUT, COLOSSEUM_B + PLAZA_OUT, COLOSSEUM_A + PLAZA_IN, COLOSSEUM_B + PLAZA_IN, 0.22), []);
  const curbGeo = useMemo(() => ringGeometry(COLOSSEUM_A + PLAZA_OUT + 2, COLOSSEUM_B + PLAZA_OUT + 2, COLOSSEUM_A + PLAZA_OUT, COLOSSEUM_B + PLAZA_OUT, 0.4), []);
  const railGeo = useMemo(() => ringGeometry(COLOSSEUM_A + FENCE_R + 0.12, COLOSSEUM_B + FENCE_R + 0.12, COLOSSEUM_A + FENCE_R - 0.12, COLOSSEUM_B + FENCE_R - 0.12, 0.07), []);

  /** Postes da cerca (a cada ~3,6°), com leve irregularidade. */
  const posts = useMemo((): Instance[] => {
    const out: Instance[] = [];
    const n = 100;
    for (let k = 0; k < n; k++) {
      const t = (k / n) * Math.PI * 2;
      const p = ell(COLOSSEUM_A + FENCE_R, COLOSSEUM_B + FENCE_R, t);
      out.push({ p: [p[0], 0.55, p[2]], s: [0.07, 1.1 + 0.08 * rand("fence" + k), 0.07] });
    }
    return out;
  }, []);

  /** Totens de informação nas entradas (lado norte/oeste/leste) e bilheteiras. */
  const totems = useMemo(() => [20, 60, 150, 190, 230, 270, 310, 350].map((deg) => {
    const t = (deg * Math.PI) / 180;
    const p = ell(COLOSSEUM_A + 14, COLOSSEUM_B + 14, t);
    return { p, yaw: ellYaw(COLOSSEUM_A, COLOSSEUM_B, t) };
  }), []);
  const kiosks = useMemo(() => [125, 235].map((deg) => {
    const t = (deg * Math.PI) / 180;
    const p = ell(COLOSSEUM_A + 21, COLOSSEUM_B + 21, t);
    return { p, yaw: ellYaw(COLOSSEUM_A, COLOSSEUM_B, t) };
  }), []);
  /** Pinheiros-para-sombrinha na borda norte/leste da praça (fora dos corredores de câmera). */
  const pines = useMemo(() => [20, 40, 255, 275, 295, 315, 335].map((deg) => {
    const t = (deg * Math.PI) / 180;
    const r = 44 + 6 * rand("pine" + deg);
    return ell(COLOSSEUM_A + r, COLOSSEUM_B + r, t);
  }), []);

  if (a <= 0.01) return null;
  return (
    <group>
      <mesh geometry={plazaGeo} material={mats.paving} position={[0, 0.0, 0]} receiveShadow />
      <mesh geometry={curbGeo} material={mats.curb} position={[0, -0.08, 0]} />
      <Instanced items={posts} geometry={UNIT_CYLINDER} material={mats.iron} />
      <mesh geometry={railGeo} material={mats.iron} position={[0, 1.0, 0]} />
      {totems.map((k, i) => {
        const pos: Vec3 = [k.p[0], 0, k.p[2]];
        return (
          <group key={"totem" + i} position={pos} rotation={[0, k.yaw, 0]}>
            <mesh position={[0, 0.8, 0]} material={mats.iron}>
              <cylinderGeometry args={[0.08, 0.1, 1.6, 6]} />
            </mesh>
            <mesh position={[0, 1.9, 0]} material={mats.board} castShadow>
              <boxGeometry args={[2.6, 1.5, 0.12]} />
            </mesh>
            <mesh position={[0, 2.45, 0]} material={mats.stripe}>
              <boxGeometry args={[2.6, 0.22, 0.14]} />
            </mesh>
          </group>
        );
      })}
      {kiosks.map((k, i) => (
        <group key={"kiosk" + i} position={[k.p[0], 0, k.p[2]]} rotation={[0, k.yaw, 0]}>
          <mesh position={[0, 1.5, 0]} material={mats.kiosk} castShadow>
            <boxGeometry args={[6, 3, 4]} />
          </mesh>
          <mesh position={[0, 3.2, 0.3]} material={mats.kioskRoof} castShadow>
            <boxGeometry args={[6.8, 0.3, 5]} />
          </mesh>
          <mesh position={[0, 1.3, 2.02]} material={mats.board}>
            <boxGeometry args={[3.2, 1.4, 0.06]} />
          </mesh>
        </group>
      ))}
      {pines.map((p, i) => (
        <group key={"pine" + i} position={[p[0], 0, p[2]]}>
          <mesh position={[0, 3.5, 0]} material={mats.trunk}>
            <cylinderGeometry args={[0.45, 0.6, 7, 6]} />
          </mesh>
          <mesh position={[0, 7.4, 0]} scale={[6.2, 3.2, 6.2]} material={mats.crown} castShadow>
            <coneGeometry args={[1, 1, 7]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

