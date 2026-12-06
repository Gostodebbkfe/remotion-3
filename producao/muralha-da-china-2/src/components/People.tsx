import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { isVisible, track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";
import { HORDE_X0, HORDE_Z, TOWERS, terrain, wallTopY } from "./wallConstants";
import { ROBE_COLORS, WorkerFigureSet, type WorkerPose } from "./WorkerFigure";

// Figuras low-poly (cenário) do vídeo 3 v2: a horda de cavaleiros na estepe (cena 2, de dia — sem tochas) e os
// trabalhadores da era Qin ao longo do muro de terra (cenas 4–5): os do topo batem com pilões; os da encosta sul
// chegam continuamente ao pé do muro com cestas (figuras detalhadas em WorkerFigure.tsx). A turma em close junto às
// formas (cena 5) é o componente `RammerCrew` (Site.tsx). Tudo instanciado e função do frame (determinístico).

const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
};

/** Cavalo low-poly virado para +z (avança para o sul). */
const horseGeometry = () =>
  mergeGeometries([
    box(0.36, 0.5, 1.05, 0, 0.78, 0),
    box(0.2, 0.55, 0.22, 0, 1.12, 0.5).rotateX(-0.5) as THREE.BufferGeometry,
    box(0.2, 0.18, 0.42, 0, 1.42, 0.78),
    box(0.09, 0.62, 0.09, -0.13, 0.31, 0.36),
    box(0.09, 0.62, 0.09, 0.13, 0.31, 0.36),
    box(0.09, 0.62, 0.09, -0.13, 0.31, -0.38),
    box(0.09, 0.62, 0.09, 0.13, 0.31, -0.38),
    box(0.08, 0.5, 0.08, 0, 0.85, -0.62).rotateX(0.6) as THREE.BufferGeometry,
  ]);

/** Cavaleiro (tronco + cabeça + lança), montado: base em y = 1,0; a bandeirola é outra malha (cor própria). */
const riderGeometry = () => {
  const head = new THREE.SphereGeometry(0.11, 6, 5);
  head.translate(0, 1.72, 0.1);
  return mergeGeometries([box(0.3, 0.5, 0.24, 0, 1.28, 0.02), head, box(0.03, 1.0, 0.03, 0.2, 1.75, -0.1)]);
};
const flagGeometry = () => {
  const g = new THREE.PlaneGeometry(0.3, 0.2);
  g.translate(0.17, 2.12, -0.1);
  return g;
};

const HORDE_N = 30;
const WORKER_N = 132;
/** Fluxo de chegada na encosta sul: cada camponês entra em z = 7,2 (fora do quadro), anda até o pé do muro (z = 2,0)
 *  e segue ao longo dele; velocidade em u3d/s. */
const WALK_Z0 = 7.2;
const WALK_Z1 = 2.0;
const WALK_ALONG = 3.2;
const WALK_SPEED = 0.8;
const S5_START = 1262; // close da obra (x −15…−10): a encosta em frente às formas fica livre da cena 5 em diante
const S6_START = 1567; // a partir da cena 6 a câmera voa para o corte Ming (x −31): a encosta no corredor fica livre
const smooth = (a: number, b: number, x: number) => {
  const u = clamp((x - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
};
export const HORDE_APPROACH = 6; // deslocamento da coluna (u3d) ao longo de horde.approach

export const People: React.FC = () => {
  const frame = useCurrentFrame();
  const night = clamp(track("night.amount", frame, 0), 0, 1);
  const approach = clamp(track("horde.approach", frame, 0), 0, 1);
  const workers = clamp(track("workers.count", frame, 0), 0, 1);
  const era = clamp(track("wall.era", frame, 1), 0, 1);
  const hordeOn = isVisible("horde", frame);
  const torchOn = night > 0.5; // de dia não há tochas
  const rammers = workers * (1 - era); // pilões só na era Qin (muro de terra)
  const k = Math.max(0.001, workers);

  const geos = useMemo(() => ({ horse: horseGeometry(), rider: riderGeometry(), flag: flagGeometry(), torch: new THREE.SphereGeometry(0.07, 6, 5) }), []);
  const mats = useMemo(
    () => ({
      horse: new THREE.MeshStandardMaterial({ color: "#3b2d25", roughness: 0.9, flatShading: true }),
      horse2: new THREE.MeshStandardMaterial({ color: "#6b4a35", roughness: 0.9, flatShading: true }),
      rider: new THREE.MeshStandardMaterial({ color: "#5a3a2e", roughness: 0.9, flatShading: true, side: THREE.DoubleSide }),
      flag: new THREE.MeshStandardMaterial({ color: "#b8352a", roughness: 0.9, side: THREE.DoubleSide }),
      torch: new THREE.MeshBasicMaterial({ color: "#ffb347" }),
    }),
    [],
  );

  /** Posições da horda (x, z0) — coluna em profundidade na estepe (x −6…+5, z −41…−27), diante da face norte. */
  const horde = useMemo(
    () =>
      Array.from({ length: HORDE_N }, (_, i) => ({
        x: HORDE_X0 + (i % 6) * 1.9 + rand(`hx:${i}`) * 1.0,
        z: HORDE_Z - 11 + Math.floor(i / 6) * 2.6 + rand(`hz:${i}`) * 1.4,
        s: 0.9 + rand(`hs:${i}`) * 0.25,
      })),
    [],
  );
  /** Trabalhadores ao longo do muro (x −46…+12): 1 em 4 no topo (com pilão, parados), os demais na encosta sul,
   *  chegando continuamente ao pé do muro com cestas (phase = ponto da trajetória). */
  const workerSpots = useMemo(
    () =>
      Array.from({ length: WORKER_N }, (_, i) => {
        const x = -46 + (i / WORKER_N) * 58 + (rand(`wx:${i}`) - 0.5) * 0.9;
        const onWall = i % 4 === 0 && !(x > -16 && x < -8); // fora do trecho em obra (cena 5)
        const z = onWall ? (rand(`wz:${i}`) - 0.5) * 1.0 : 0; // topo do muro (lado de dentro)
        return {
          x,
          z,
          onWall,
          rot: rand(`wr:${i}`) * Math.PI * 2,
          phase: rand(`wp:${i}`),
          dir: i % 2 ? 1 : -1,
          robe: Math.floor(rand(`wr2:${i}`) * ROBE_COLORS.length),
          basket: i % 3 !== 0,
        };
      }),
    [],
  );
  const workerPose = (i: number): WorkerPose => {
    const w = workerSpots[i];
    // zonas livres: trecho em obra no close da cena 5; encosta em frente ao corte Ming a partir da cena 6
    const zone = (frame >= S5_START && w.x > -17.5 && w.x < -7) || (frame >= S6_START && w.x > -42 && w.x < -14); // cena 6: corredor do voo hangtuClose → corte Ming
    if (w.onWall) {
      const lift = 0.5 + 0.5 * Math.sin(frame * 0.42 + w.phase * 6.28);
      return { x: w.x, y: wallTopY(w.x), z: w.z, yaw: w.rot, scale: zone ? 0 : k, robe: w.robe, rammer: rammers > 0.01 ? lift : undefined };
    }
    const L = WALK_Z0 - WALK_Z1 + WALK_ALONG;
    const pA = (WALK_Z0 - WALK_Z1) / L;
    const p = (w.phase + (frame / 30) * (WALK_SPEED / L)) % 1;
    const u = clamp((p - pA) / (1 - pA), 0, 1);
    const x = w.x + w.dir * WALK_ALONG * u;
    const z = p < pA ? WALK_Z0 - (WALK_Z0 - WALK_Z1) * (p / pA) : WALK_Z1 + 0.15 * u;
    // virada suave para andar ao longo do muro (π → π/2 ou 3π/2, pelo caminho curto)
    const target = w.dir > 0 ? Math.PI / 2 : 1.5 * Math.PI;
    const yaw = Math.PI + (target - Math.PI) * smooth(pA - 0.06, pA + 0.02, p);
    const grow = smooth(0, 0.08, p);
    const fade = 1 - smooth(0.94, 1, p);
    const hidden = zone ? 0 : 1;
    const bob = 0.03 * Math.abs(Math.sin(frame * 0.45 + w.phase * 6.28));
    return { x, y: terrain(x, z) + bob, z, yaw, scale: k * grow * fade * hidden, robe: w.robe, basket: w.basket };
  };

  const hordeRef = useRef<THREE.InstancedMesh>(null);
  const hordeRiderRef = useRef<THREE.InstancedMesh>(null);
  const hordeFlagRef = useRef<THREE.InstancedMesh>(null);
  const hordeTorchRef = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);

  useLayoutEffect(() => {
    // horda: avança devagar em direção ao muro (HORDE_APPROACH u3d ao longo de horde.approach), virada para +z (sul)
    if (hordeRef.current && hordeRiderRef.current && hordeFlagRef.current) {
      q.identity();
      horde.forEach((h, i) => {
        const z = h.z + approach * HORDE_APPROACH;
        const y = terrain(h.x, z);
        s.set(h.s, h.s, h.s);
        v.set(h.x, y, z);
        m.compose(v, q, s);
        hordeRef.current!.setMatrixAt(i, m);
        hordeRiderRef.current!.setMatrixAt(i, m);
        hordeFlagRef.current!.setMatrixAt(i, m);
        if (hordeTorchRef.current) {
          v.set(h.x + 0.2 * h.s, y + 1.42 * h.s, z + 0.45 * h.s);
          m.compose(v, q, s);
          hordeTorchRef.current.setMatrixAt(i, m);
        }
      });
      hordeRef.current.instanceMatrix.needsUpdate = true;
      hordeRiderRef.current.instanceMatrix.needsUpdate = true;
      hordeFlagRef.current.instanceMatrix.needsUpdate = true;
      if (hordeTorchRef.current) hordeTorchRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [approach, frame, horde, m, q, v, s]);


  return (
    <group>
      {/* horda na estepe (cena 2) — de dia: lanças com bandeirola; tochas só de noite */}
      {hordeOn ? (
        <group>
          <instancedMesh ref={hordeRef} args={[geos.horse, mats.horse, HORDE_N]} />
          <instancedMesh ref={hordeRiderRef} args={[geos.rider, mats.rider, HORDE_N]} />
          <instancedMesh ref={hordeFlagRef} args={[geos.flag, mats.flag, HORDE_N]} />
          {torchOn ? <instancedMesh ref={hordeTorchRef} args={[geos.torch, mats.torch, HORDE_N]} /> : null}
        </group>
      ) : null}

      {/* trabalhadores da era Qin ao longo do muro de terra (cenas 4–5): camponeses chegando ao pé do muro com cestas,
          1 em 4 no topo com pilão — figuras detalhadas instanciadas (WorkerFigureSet) */}
      {workers > 0.01 ? <WorkerFigureSet count={WORKER_N} poses={workerPose} /> : null}
    </group>
  );
};

/** Pontos de referência para rótulos. */
export const hordeCenter = (approach = 0): [number, number, number] => {
  const x = -1, z = HORDE_Z - 5 + approach * HORDE_APPROACH;
  return [x, terrain(x, z) + 1.6, z];
};
export const towerBase = (i: number): [number, number, number] => [TOWERS[i].x, TOWERS[i].y, 0];
