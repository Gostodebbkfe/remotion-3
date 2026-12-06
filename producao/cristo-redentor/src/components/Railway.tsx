import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, METAL, PALETTE } from "../theme";
import { rand } from "../utils/animation";
import { radiusAt } from "./Mountain";

// Trem do Corcovado: trilho com cremalheira subindo a encosta frontal-direita (curva CatmullRom que
// acompanha o perfil do morro), dormentes instanciados, locomotiva e dois vagões com as peças.

const UP = new THREE.Vector3(0, 1, 0);

/** Pontos do trilho: (altura, ângulo em graus a partir de +z em direção a +x). */
const TRACK_SPEC: [number, number][] = [
  [0.4, 62],
  [3, 55],
  [6, 48],
  [9, 42],
  [12, 38],
  [15, 34],
  [17.5, 31],
  [19.5, 28],
];

export const TRACK = (() => {
  const pts = TRACK_SPEC.map(([y, deg]) => {
    const r = radiusAt(y) + 0.4;
    const a = (deg * Math.PI) / 180;
    return new THREE.Vector3(r * Math.sin(a), y, r * Math.cos(a));
  });
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.3);
})();

/** Posição da estação do topo (plataforma). */
export const STATION = new THREE.Vector3(1.3, 19.75, 2.35);

const offsetCurve = (offset: number, lift: number) => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 80; i++) {
    const t = i / 80;
    const p = TRACK.getPointAt(t);
    const tan = TRACK.getTangentAt(t);
    const n = new THREE.Vector3().crossVectors(UP, tan).normalize();
    pts.push(p.clone().addScaledVector(n, offset).addScaledVector(UP, lift));
  }
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.1);
};

const railGeo = (offset: number, radius: number) => new THREE.TubeGeometry(offsetCurve(offset, 0.1), 160, radius, 6, false);

const SLEEPERS = 90;
const sleeperMatrices = (() => {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const s = new THREE.Vector3(1, 1, 1);
  const out: THREE.Matrix4[] = [];
  for (let i = 0; i < SLEEPERS; i++) {
    const t = i / (SLEEPERS - 1);
    const p = TRACK.getPointAt(t).addScaledVector(UP, 0.04);
    const tan = TRACK.getTangentAt(t);
    const look = new THREE.Matrix4().lookAt(p, p.clone().add(tan), UP);
    q.setFromRotationMatrix(look);
    out.push(m.clone().compose(p, q, s));
  }
  return out;
})();

const WAGON_OFFSETS = [0, 0.02, 0.04];

const Vehicle: React.FC<{ progress: number; index: number }> = ({ progress, index }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    const u = Math.min(1, Math.max(0, progress - WAGON_OFFSETS[index] * (index === 0 ? 0 : 1)));
    const p = TRACK.getPointAt(u).addScaledVector(UP, 0.22);
    const tan = TRACK.getTangentAt(u);
    const look = new THREE.Matrix4().lookAt(p, p.clone().add(tan), UP);
    g.position.copy(p);
    g.quaternion.setFromRotationMatrix(look);
    g.scale.setScalar(0.82);
    g.position.y -= 0.06;
  }, [progress, index]);
  return (
    <group ref={ref}>
      {index === 0 ? (
        // locomotiva
        <group>
          <mesh position={[0, 0.25, 0]} castShadow>
            <boxGeometry args={[0.42, 0.42, 0.85]} />
            <meshStandardMaterial color={PALETTE.train} {...MATTE} />
          </mesh>
          <mesh position={[0, 0.6, -0.2]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 0.3, 8]} />
            <meshStandardMaterial color="#2b2b2b" {...MATTE} />
          </mesh>
          <mesh position={[0, 0.55, 0.3]} castShadow>
            <boxGeometry args={[0.4, 0.3, 0.25]} />
            <meshStandardMaterial color="#2b2b2b" {...MATTE} />
          </mesh>
          <mesh position={[0, 0.72, -0.2]}>
            <sphereGeometry args={[0.1, 6, 5]} />
            <meshStandardMaterial color={PALETTE.cloud} transparent opacity={0.7} />
          </mesh>
        </group>
      ) : (
        // vagão com peças embrulhadas
        <group>
          <mesh position={[0, 0.22, 0]} castShadow>
            <boxGeometry args={[0.44, 0.36, 0.8]} />
            <meshStandardMaterial color={PALETTE.wagon} {...MATTE} />
          </mesh>
          <mesh position={[0.02, 0.5, 0.1]} castShadow>
            <boxGeometry args={[0.3, 0.26, 0.3]} />
            <meshStandardMaterial color={PALETTE.crate} {...MATTE} />
          </mesh>
          <mesh position={[-0.04, 0.48, -0.22]} castShadow rotation={[0, 0.4, 0]}>
            <boxGeometry args={[0.24, 0.22, 0.24]} />
            <meshStandardMaterial color={PALETTE.plaster} {...MATTE} />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const Railway: React.FC = () => {
  const frame = useCurrentFrame();
  const progress = track("train.progress", frame);
  const glow = track("railway.glow", frame);
  const trainVisible = track("train.visible", frame, 1);
  const railA = useMemo(() => railGeo(0.15, 0.045), []);
  const railB = useMemo(() => railGeo(-0.15, 0.045), []);
  const rack = useMemo(() => railGeo(0, 0.035), []);
  const sleepers = useRef<THREE.InstancedMesh>(null);
  const rackMat = useRef<THREE.MeshStandardMaterial>(null);

  useLayoutEffect(() => {
    const im = sleepers.current;
    if (!im) return;
    sleeperMatrices.forEach((m, i) => im.setMatrixAt(i, m));
    im.instanceMatrix.needsUpdate = true;
    if (rackMat.current) rackMat.current.emissiveIntensity = glow * 1.4;
  }, [glow]);

  return (
    <group>
      <mesh geometry={railA} castShadow>
        <meshStandardMaterial color="#4a4a4a" {...METAL} />
      </mesh>
      <mesh geometry={railB} castShadow>
        <meshStandardMaterial color="#4a4a4a" {...METAL} />
      </mesh>
      {/* cremalheira (trilho dentado central) — brilha quando citada */}
      <mesh geometry={rack}>
        <meshStandardMaterial ref={rackMat} color="#c9b03c" emissive={PALETTE.accent} emissiveIntensity={0} {...METAL} />
      </mesh>
      <instancedMesh ref={sleepers} args={[undefined, undefined, SLEEPERS]} castShadow>
        <boxGeometry args={[0.56, 0.06, 0.12]} />
        <meshStandardMaterial color={PALETTE.track} {...MATTE} />
      </instancedMesh>
      {/* plataforma da estação do topo */}
      <mesh position={[STATION.x, STATION.y - 0.12, STATION.z]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.26, 1.1]} />
        <meshStandardMaterial color="#6d6256" {...MATTE} />
      </mesh>
      <mesh position={[STATION.x + 0.5, STATION.y + 0.4, STATION.z + 0.35]} castShadow>
        <boxGeometry args={[0.08, 0.9, 0.08]} />
        <meshStandardMaterial color="#3a3a3a" {...MATTE} />
      </mesh>
      <group visible={trainVisible > 0.01} scale={Math.max(0.001, trainVisible)}>
        {WAGON_OFFSETS.map((_, i) => (
          <Vehicle key={i} progress={progress} index={i} />
        ))}
      </group>
      {/* fumaça determinística pela semente (idade = função do frame) */}
      {trainVisible > 0.5 && progress > 0.001 && progress < 0.999
        ? [0, 1, 2].map((k) => {
            const age = ((frame * 0.045 + k / 3 + rand(`smoke-${k}`)) % 1);
            const u = Math.max(0, progress - 0.001);
            const p = TRACK.getPointAt(u).addScaledVector(UP, 0.9 + age * 1.2);
            return (
              <mesh key={k} position={[p.x + Math.sin(age * 6 + k) * 0.1, p.y, p.z]} scale={0.08 + age * 0.16}>
                <sphereGeometry args={[1, 6, 5]} />
                <meshStandardMaterial color={PALETTE.cloud} transparent opacity={0.55 * (1 - age)} depthWrite={false} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};
