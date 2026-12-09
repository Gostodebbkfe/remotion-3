import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { rand, randRange } from "../utils/animation";
import { Instanced, UNIT_BOX, type Instance } from "./Instanced";
import { QUARRY, RAMP, TERRACE, TOMB, routePoint } from "./siteConstants";

/** Inclinação da rampa de terra (a mesma do Tomb.tsx): o elefante sobe alinhado a ela. */
const rampAngle = Math.atan2(TOMB.roof - TERRACE.top, RAMP.z0 - RAMP.z1);

// Makrana e a rota do mármore (ESQUEMÁTICOS, declarados no roteiro): a pedreira a oeste do diorama com pilhas de blocos, a
// rota pontilhada até a obra e a fila de elefantes carregando mármore (visíveis pela trilha quarry.on, cena 4). Os elefantes
// têm o dobro do tamanho real para serem legíveis no plano geral.

export const ELEPHANT_SCALE = 2;

export const Quarry: React.FC = () => {
  const frame = useCurrentFrame();
  const on = Math.min(1, Math.max(0, track("quarry.on", frame, 0)));
  const caravan = Math.min(1, Math.max(0, track("caravan.on", frame, 0)));
  const ramp = Math.min(1, Math.max(0, track("ramp.on", frame, 0)));
  const blocks = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 46; i++) {
      const k = `qb${i}`;
      const x = QUARRY[0] + randRange(`${k}x`, -34, 34);
      const z = QUARRY[2] + randRange(`${k}z`, -30, 30);
      if (Math.abs(x - QUARRY[0]) < 10 && Math.abs(z - QUARRY[2]) < 10) continue; // a cava central fica vazia
      out.push({ p: [x, QUARRY[1] + 1.5 + (rand(`${k}s`) < 0.3 ? 3 : 0), z], r: [0, rand(`${k}r`) * 0.8, 0], s: [5, 3, 3.5], c: PALETTE.marble });
    }
    return out;
  }, []);
  const dashes = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 70; i++) out.push({ p: routePoint(i / 70).map((v, a) => (a === 1 ? v + 0.25 : v)) as [number, number, number], s: [2.2, 0.2, 1.2], c: "#f0d9a0" });
    return out;
  }, []);
  // três elefantes sendo carregados junto aos blocos da pedreira (virados para a rota)
  const loading = useMemo(
    () => [
      { p: [QUARRY[0] + 14, QUARRY[1], QUARRY[2] - 18] as [number, number, number], yaw: -0.9 },
      { p: [QUARRY[0] + 20, QUARRY[1], QUARRY[2] + 4] as [number, number, number], yaw: -1.2 },
      { p: [QUARRY[0] + 30, QUARRY[1], QUARRY[2] + 22] as [number, number, number], yaw: -1.6 },
    ],
    [],
  );
  // a fila no terraço: sai do oeste (onde a rota chega) e caminha até o pé da rampa, de frente para o edifício
  const caravanElephants = useMemo(() => {
    const out: { p: [number, number, number]; yaw: number; load: boolean; walk: number }[] = [];
    if (caravan <= 0.002) return out;
    for (let i = 0; i < 5; i++) {
      const s = Math.min(1, Math.max(0, caravan * 1.35 - i * 0.11));
      const x = -118 + s * 112;
      const z = 74 - s * 36;
      out.push({ p: [x, TERRACE.top, z], yaw: Math.atan2(112, -36) + Math.sin(frame / 40 + i) * 0.05, load: true, walk: frame * 0.12 + i });
    }
    return out;
  }, [caravan, frame]);
  // o elefante que sobe a rampa puxando um bloco, logo atrás da ponta que está sendo construída
  const rampElephant = useMemo(() => {
    if (ramp <= 0.08) return null;
    const s = Math.max(0.12, ramp * 0.82);
    const y = TERRACE.top + s * (TOMB.roof - TERRACE.top) + 0.6;
    const z = RAMP.z0 - s * (RAMP.z0 - RAMP.z1);
    return { p: [0, y, z] as [number, number, number], yaw: Math.PI, load: true, walk: frame * 0.08 };
  }, [ramp, frame]);
  const elephants = useMemo(() => {
    const out: { p: [number, number, number]; yaw: number; load: boolean; walk: number }[] = [];
    for (let i = 0; i < 16; i++) {
      const s = (0.04 + i / 16 + frame * 0.00045) % 1;
      const a = routePoint(s);
      const b = routePoint(Math.min(1, s + 0.01));
      out.push({ p: [a[0], a[1], a[2]], yaw: Math.atan2(b[0] - a[0], b[2] - a[2]), load: i % 3 !== 0, walk: frame * 0.12 + i });
    }
    return out;
  }, [frame]);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ ...MATTE }), []);
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.marble, ...MATTE, transparent: true }), []);
  white.opacity = on;
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d8a86", ...MATTE, transparent: true }), []);
  skin.opacity = on;
  // materiais opacos para a fila do terraço e o elefante da rampa (não dependem de quarry.on)
  const skin2 = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7d7a74", ...MATTE }), []);
  const white2 = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.marble, ...MATTE }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6b4a2e", ...MATTE }), []);
  const capRed = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b7452f", ...MATTE }), []);
  const capGold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9a441", ...MATTE }), []);
  const capBlue = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a5f7a", ...MATTE }), []);
  const caps = [capRed, capGold, capBlue];
  const caravanVisible = caravan > 0.002 || ramp > 0.08;
  if (on <= 0.002 && !caravanVisible) return null;
  return (
    <group>
      {/* a cava da pedreira: três terraços de mármore */}
      {[0, 1, 2].map((t) => (
        <mesh key={t} position={[QUARRY[0], QUARRY[1] + 1.5 + t * 3, QUARRY[2]]} receiveShadow>
          <boxGeometry args={[80 - t * 22, 3, 70 - t * 20]} />
          <primitive object={white} attach="material" />
        </mesh>
      ))}
      <mesh position={[QUARRY[0], QUARRY[1] + 0.3, QUARRY[2]]}>
        <boxGeometry args={[36, 0.6, 30]} />
        <meshStandardMaterial color={PALETTE.marbleShade} {...MATTE} transparent opacity={on} />
      </mesh>
      <Instanced items={blocks} geometry={UNIT_BOX} material={mat} color={null} shadow />
      <Instanced items={dashes} geometry={UNIT_BOX} material={mat} color={null} />
      {/* acampamentos da caravana ao longo da rota (tendas e uma fogueira) */}
      {[0.3, 0.55, 0.8].map((s, i) => {
        const a = routePoint(s);
        return (
          <group key={`camp${i}`} position={[a[0] + 6, a[1], a[2] + 14]} scale={Math.max(0.001, on)}>
            {[0, 1, 2].map((k) => (
              <mesh key={k} position={[k * 5 - 5, 1.4, (k % 2) * 4]} material={white} castShadow>
                <coneGeometry args={[2.2, 2.8, 4]} />
              </mesh>
            ))}
            <mesh position={[0, 0.4, 8]} material={white}>
              <boxGeometry args={[3, 0.8, 3]} />
            </mesh>
          </group>
        );
      })}
      {on > 0.002 ? elephants.map((e, i) => (
        <group key={i} position={e.p} rotation={[0, e.yaw, 0]} scale={ELEPHANT_SCALE * 1.5}>
          <Elephant walk={e.walk} load={e.load} skin={skin} white={white} cap={caps[i % 3]} wood={wood} />
        </group>
      )) : null}
      {on > 0.002
        ? loading.map((e, i) => (
            <group key={`l${i}`} position={e.p} rotation={[0, e.yaw, 0]} scale={ELEPHANT_SCALE}>
              <Elephant walk={0} load={i !== 1} skin={skin} white={white} cap={caps[(i + 1) % 3]} wood={wood} />
            </group>
          ))
        : null}
      {/* fila de elefantes no terraço e o que sobe a rampa (cena 4, em tamanho real ×1,6) */}
      {caravanElephants.map((e, i) => (
        <group key={`c${i}`} position={e.p} rotation={[0, e.yaw, 0]} scale={ELEPHANT_SCALE * 0.8}>
          <Elephant walk={e.walk} load={e.load} skin={skin2} white={white2} cap={caps[i % 3]} wood={wood} />
        </group>
      ))}
      {rampElephant ? (
        <group position={rampElephant.p} rotation={[rampAngle, rampElephant.yaw, 0]} scale={ELEPHANT_SCALE * 0.8}>
          <Elephant walk={rampElephant.walk} load={rampElephant.load} skin={skin2} white={white2} cap={capRed} wood={wood} />
        </group>
      ) : null}
    </group>
  );
};

/** Elefante low-poly (origem nos pés, de frente para +z, ~3 m de altura). */
export const Elephant: React.FC<{ walk: number; load: boolean; skin: THREE.Material; white: THREE.Material; cap?: THREE.Material; wood?: THREE.Material }> = ({ walk, load, skin, white, cap, wood }) => {
  const leg = Math.sin(walk) * 0.25;
  return (
    <group>
      <mesh position={[0, 2.1, 0]} castShadow material={skin}>
        <boxGeometry args={[2.2, 2.2, 3.6]} />
      </mesh>
      {/* cauda e olhos */}
      <mesh position={[0, 2.2, -1.9]} rotation={[0.35, 0, 0]} material={skin}>
        <cylinderGeometry args={[0.08, 0.06, 1.2, 5]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={`e${s}`} position={[s * 0.72, 3.0, 2.75]} material={white}>
          <boxGeometry args={[0.12, 0.16, 0.12]} />
        </mesh>
      ))}
      {/* coberta (caparação) com franja: o pano de cor cobre o dorso e cai dos dois lados */}
      {cap ? (
        <group>
          <mesh position={[0, 3.22, -0.2]} material={cap} castShadow>
            <boxGeometry args={[2.4, 0.12, 2.6]} />
          </mesh>
          {[-1, 1].map((s) => (
            <group key={`f${s}`}>
              <mesh position={[s * 1.18, 2.75, -0.2]} material={cap}>
                <boxGeometry args={[0.08, 0.9, 2.6]} />
              </mesh>
              {[0, 1, 2, 3].map((k) => (
                <mesh key={k} position={[s * 1.18, 2.15, -1.3 + k * 0.75]} material={white}>
                  <boxGeometry args={[0.1, 0.32, 0.22]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ) : null}
      <mesh position={[0, 2.8, 2.2]} castShadow material={skin}>
        <boxGeometry args={[1.6, 1.5, 1.4]} />
      </mesh>
      {[[-0.6, 1.2, 1.3], [0.6, 1.2, 1.3], [-0.6, 1.2, -1.3], [0.6, 1.2, -1.3]].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z + (i % 2 ? leg : -leg)]} material={skin}>
          <boxGeometry args={[0.6, 2.4, 0.6]} />
        </mesh>
      ))}
      {/* tromba em três segmentos e orelhas */}
      <mesh position={[0, 2.2, 3.0]} rotation={[0.6, 0, 0]} material={skin}>
        <cylinderGeometry args={[0.25, 0.3, 1.4, 6]} />
      </mesh>
      <mesh position={[0, 1.4, 3.4]} rotation={[0.1, 0, 0]} material={skin}>
        <cylinderGeometry args={[0.18, 0.25, 1.2, 6]} />
      </mesh>
      <mesh position={[0, 0.7, 3.45]} material={skin}>
        <cylinderGeometry args={[0.14, 0.18, 0.8, 6]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.0, 2.8, 2.0]} rotation={[0, s * 0.5, 0]} material={skin}>
          <boxGeometry args={[0.1, 1.3, 1.2]} />
        </mesh>
      ))}
      {/* presas e o mahout (condutor) no pescoço */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.45, 2.0, 3.0]} rotation={[1.2, 0, 0]} material={white}>
          <coneGeometry args={[0.1, 0.8, 5]} />
        </mesh>
      ))}
      <mesh position={[0, 3.9, 1.4]} material={skin}>
        <boxGeometry args={[0.6, 0.8, 0.5]} />
      </mesh>
      {load ? (
        <group>
          {/* sela de madeira e o bloco de mármore amarrado nela */}
          <mesh position={[0, 3.45, 0.1]} material={wood ?? skin}>
            <boxGeometry args={[2.0, 0.4, 2.6]} />
          </mesh>
          <mesh position={[0, 4.3, 0.1]} castShadow material={white}>
            <boxGeometry args={[1.9, 1.3, 2.3]} />
          </mesh>
          {/* cordas cruzando o bloco */}
          <mesh position={[0, 4.3, 0.1]} material={wood ?? skin}>
            <boxGeometry args={[1.96, 1.36, 0.16]} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

export const QUARRY_LABEL = [QUARRY[0], QUARRY[1] + 14, QUARRY[2]] as [number, number, number];
