import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { isVisible, track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";
import { CUT_X, HORDE_X0, HORDE_Z, SENTRY_INDEX, TOWERS, terrain, towerTop } from "./wallConstants";
import { wallBaseY as wallBaseYAt } from "./Wall";
import { makeSoftTexture } from "./wallMaterials";

// Figuras low-poly (cenário): sentinela com lanterna, canhão da torre, horda de cavaleiros com tochas,
// trabalhadores da era Qin, cavalaria manchu no portão e turistas em Badaling. Tudo instanciado e função do frame.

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

/** Cavaleiro (tronco + cabeça + braço com tocha), montado: base em y = 1,0. */
const riderGeometry = () => {
  const head = new THREE.SphereGeometry(0.11, 6, 5);
  head.translate(0, 1.72, 0.1);
  return mergeGeometries([box(0.3, 0.5, 0.24, 0, 1.28, 0.02), head, box(0.08, 0.08, 0.45, 0.2, 1.4, 0.25)]);
};

/** Figura de pé (0,6 u3d = 1,5 m). */
const figureGeometry = () => {
  const head = new THREE.SphereGeometry(0.08, 6, 5);
  head.translate(0, 0.56, 0);
  return mergeGeometries([box(0.2, 0.42, 0.16, 0, 0.3, 0), head]);
};

const HORDE_N = 30;
const MANCHU_N = 16;
const MANCHU_RUN = 22; // deslocamento da coluna (u3d) ao longo do avanço
const WORKER_N = 96;
const TOURIST_N = 44;

export const People: React.FC = () => {
  const frame = useCurrentFrame();
  const night = clamp(track("night.amount", frame, 1), 0, 1);
  const approach = clamp(track("horde.approach", frame, 0), 0, 1);
  const sentryPoint = clamp(track("sentry.point", frame, 0), 0, 1);
  const recoil = clamp(track("cannon.recoil", frame, 0), 0, 1);
  const flash = clamp(track("cannon.flash", frame, 0), 0, 1);
  const workers = clamp(track("workers.count", frame, 0), 0, 1);
  const manchu = clamp(track("manchu.advance", frame, 0), 0, 1);
  const tourists = clamp(track("tourists.count", frame, 0), 0, 1);
  const hordeOn = isVisible("horde", frame) && night > 0.5;
  const cut = clamp(track("cut.reveal", frame, 0), 0, 1);
  const towerClipped = cut > 0.02 && TOWERS[SENTRY_INDEX].x > CUT_X; // a torre da sentinela some no corte (cena 6)
  const manchusOn = isVisible("manchus", frame);

  const geos = useMemo(() => ({ horse: horseGeometry(), rider: riderGeometry(), figure: figureGeometry(), torch: new THREE.SphereGeometry(0.07, 6, 5), capsule: new THREE.CapsuleGeometry(0.12, 0.36, 3, 8) }), []);
  const mats = useMemo(
    () => ({
      horse: new THREE.MeshStandardMaterial({ color: "#3b2d25", roughness: 0.9, flatShading: true }),
      rider: new THREE.MeshStandardMaterial({ color: "#5a3a2e", roughness: 0.9, flatShading: true }),
      manchuHorse: new THREE.MeshStandardMaterial({ color: "#5a4a3e", roughness: 0.9, flatShading: true }),
      manchu: new THREE.MeshStandardMaterial({ color: "#6b7898", roughness: 0.9, flatShading: true }),
      torch: new THREE.MeshBasicMaterial({ color: "#ffb347" }),
      worker: new THREE.MeshStandardMaterial({ color: "#8a6a46", roughness: 0.95, flatShading: true }),
      tourist: new THREE.MeshStandardMaterial({ roughness: 0.8, flatShading: true }),
      iron: new THREE.MeshStandardMaterial({ color: "#2f3338", roughness: 0.5, metalness: 0.6, flatShading: true }),
      wood: new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.9, flatShading: true }),
      skin: new THREE.MeshStandardMaterial({ color: "#e3b892", roughness: 0.9, flatShading: true }),
      coat: new THREE.MeshStandardMaterial({ color: "#8a3b2a", roughness: 0.9, flatShading: true }),
      helmet: new THREE.MeshStandardMaterial({ color: "#5a5f68", roughness: 0.6, metalness: 0.3, flatShading: true }),
      lantern: new THREE.MeshBasicMaterial({ color: "#ffd27a" }),
    }),
    [],
  );
  const soft = useMemo(() => makeSoftTexture("rgba(255,240,200,1)", "rgba(255,200,120,0.5)"), []);

  /** Posições da horda (x, z0) — coluna no horizonte, a nordeste (visível por cima da crista baixa). */
  const horde = useMemo(
    () =>
      Array.from({ length: HORDE_N }, (_, i) => ({
        x: HORDE_X0 + (i % 15) * 2.3 + rand(`hx:${i}`) * 1.2,
        z: HORDE_Z - 5 + Math.floor(i / 15) * 4 + rand(`hz:${i}`) * 2,
        s: 0.9 + rand(`hs:${i}`) * 0.25,
      })),
    [],
  );
  const manchus = useMemo(
    () =>
      Array.from({ length: MANCHU_N }, (_, i) => ({
        z0: -4 - Math.floor(i / 2) * 2.4 - rand(`mz:${i}`) * 0.6,
        x: (i % 2 ? 0.62 : -0.62) + (rand(`mx:${i}`) - 0.5) * 0.3,
        s: 0.95 + rand(`ms:${i}`) * 0.2,
      })),
    [],
  );
  const workerSpots = useMemo(
    () =>
      Array.from({ length: WORKER_N }, (_, i) => {
        const x = -46 + (i / WORKER_N) * 58 + rand(`wx:${i}`) * 0.5;
        const onWall = i % 4 === 0;
        const z = onWall ? (rand(`wz:${i}`) - 0.5) * 1.0 : 2.0 + rand(`wz:${i}`) * 1.8; // lado de dentro (sul), visível na câmera
        return { x, z, onWall, rot: rand(`wr:${i}`) * Math.PI * 2 };
      }),
    [],
  );
  const touristSpots = useMemo(
    () =>
      Array.from({ length: TOURIST_N }, (_, i) => ({
        x: 4 + (i / TOURIST_N) * 22 + rand(`tx:${i}`) * 0.4,
        z: (rand(`tz:${i}`) - 0.5) * 1.3,
        color: ["#e86f3a", "#2f7df6", "#20b85a", "#f8c815", "#e5383b", "#53d6ff", "#ffffff", "#c76bd6"][i % 8],
        s: 1.3 + rand(`ts:${i}`) * 0.4, // ~1,4× a escala real: para ler de longe (escala relativa)
      })),
    [],
  );

  // tochas da horda: pontos luminosos (tamanho fixo em px) — a fileira de luzes no horizonte
  const torchPoints = useMemo(() => {
    const arr = new Float32Array(HORDE_N * 3);
    return { geometry: new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(arr, 3)), material: new THREE.PointsMaterial({ color: "#ffb347", size: 7, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }) };
  }, []);
  const manchuPoints = useMemo(() => {
    const arr = new Float32Array(MANCHU_N * 3);
    return { geometry: new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(arr, 3)), material: new THREE.PointsMaterial({ color: "#ffc070", size: 11, sizeAttenuation: false, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }) };
  }, []);
  const hordeRef = useRef<THREE.InstancedMesh>(null);
  const hordeRiderRef = useRef<THREE.InstancedMesh>(null);
  const hordeTorchRef = useRef<THREE.InstancedMesh>(null);
  const manchuRefs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const workerRef = useRef<THREE.InstancedMesh>(null);
  const touristRef = useRef<THREE.InstancedMesh>(null);
  const armRef = useRef<THREE.Group>(null);
  const cannonRef = useRef<THREE.Group>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useLayoutEffect(() => {
    // horda: avança devagar (6 u3d ao longo da cena 1), virada para +z
    if (hordeRef.current && hordeRiderRef.current && hordeTorchRef.current) {
      q.identity();
      horde.forEach((h, i) => {
        const z = h.z + approach * 6;
        const y = terrain(h.x, z);
        s.set(h.s, h.s, h.s);
        v.set(h.x, y, z);
        m.compose(v, q, s);
        hordeRef.current!.setMatrixAt(i, m);
        hordeRiderRef.current!.setMatrixAt(i, m);
        const yTop = 1.42 * h.s;
        v.set(h.x + 0.2 * h.s, y + yTop, z + 0.45 * h.s);
        m.compose(v, q, s);
        hordeTorchRef.current!.setMatrixAt(i, m);
        torchPoints.geometry.attributes.position.setXYZ(i, v.x, v.y + 0.1, v.z);
      });
      torchPoints.geometry.attributes.position.needsUpdate = true;
      hordeRef.current.instanceMatrix.needsUpdate = true;
      hordeRiderRef.current.instanceMatrix.needsUpdate = true;
      hordeTorchRef.current.instanceMatrix.needsUpdate = true;
    }
    // manchus: coluna 2 a 2 atravessando o portão pelo túnel (z -4 → +12, para dentro/ao sul)
    manchuRefs.current.forEach((mesh, k) => {
      if (!mesh) return;
      const isTorch = k >= 2;
      manchus.forEach((r, i) => {
        const z = r.z0 + MANCHU_RUN * manchu; // de fora (norte) para dentro (sul), com a coluna fechada
        const x = 40 + r.x;
        const y = Math.max(0.12, terrain(x, z));
        v.set(isTorch ? x + 0.2 : x, y + (isTorch ? 1.42 * r.s : 0), isTorch ? z + 0.45 : z);
        s.set(r.s, r.s, r.s);
        q.identity(); // virados para +z (para dentro)
        m.compose(v, q, s);
        mesh.setMatrixAt(i, m);
        if (k === 2) manchuPoints.geometry.attributes.position.setXYZ(i, v.x, v.y + 0.05, v.z);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (k === 2) manchuPoints.geometry.attributes.position.needsUpdate = true;
    });
    if (workerRef.current) {
      workerSpots.forEach((w, i) => {
        const y = w.onWall ? wallBaseYAt(w.x) + 3.0 : terrain(w.x, w.z);
        q.setFromAxisAngle(up, w.rot);
        const k = Math.max(0.001, workers);
        s.set(k, k, k);
        v.set(w.x, y, w.z);
        m.compose(v, q, s);
        workerRef.current!.setMatrixAt(i, m);
      });
      workerRef.current.instanceMatrix.needsUpdate = true;
    }
    if (touristRef.current) {
      touristSpots.forEach((t, i) => {
        const k = Math.max(0.001, tourists);
        s.set(k, k, k);
        q.identity();
        v.set(t.x, wallBaseYAt(t.x) + 3.0 + 0.3 * k, t.z);
        m.compose(v, q, s);
        touristRef.current!.setMatrixAt(i, m);
        touristRef.current!.setColorAt(i, new THREE.Color(t.color));
      });
      touristRef.current.instanceMatrix.needsUpdate = true;
      if (touristRef.current.instanceColor) touristRef.current.instanceColor.needsUpdate = true;
    }
    if (armRef.current) armRef.current.rotation.x = -1.9 * sentryPoint;
    if (cannonRef.current) cannonRef.current.position.z = 0.45 * recoil; // recuo = +z local (o cano aponta para −z local = leste)
  }, [approach, manchu, workers, tourists, sentryPoint, recoil, horde, manchus, workerSpots, touristSpots, m, q, v, s, up, torchPoints, manchuPoints]);

  const sentry = towerTop(SENTRY_INDEX);
  const sentryX = TOWERS[SENTRY_INDEX].x;

  return (
    <group>
      {/* sentinela na torre, com lanterna; aponta para o horizonte na cena 1 */}
      {towerClipped ? null : (
      <group position={[sentryX + 1.5, sentry[1] + 0.3, 0.2]} rotation={[0, Math.PI, 0]}>
        <mesh material={mats.coat} position={[0, 0.42, 0]} castShadow>
          <capsuleGeometry args={[0.11, 0.42, 3, 8]} />
        </mesh>
        <mesh material={mats.skin} position={[0, 0.86, 0]}>
          <sphereGeometry args={[0.1, 8, 6]} />
        </mesh>
        <mesh material={mats.helmet} position={[0, 0.98, 0]}>
          <coneGeometry args={[0.13, 0.16, 8]} />
        </mesh>
        <group ref={armRef} position={[0.14, 0.62, 0]}>
          <mesh material={mats.coat} position={[0, -0.17, 0]} castShadow>
            <capsuleGeometry args={[0.04, 0.26, 2, 6]} />
          </mesh>
          <mesh material={mats.lantern} position={[0, -0.36, 0]}>
            <sphereGeometry args={[0.06, 8, 6]} />
          </mesh>
          <sprite position={[0, -0.36, 0]} scale={[0.7, 0.7, 1]}>
            <spriteMaterial map={soft} color="#ffd27a" transparent opacity={0.55 * (0.4 + 0.6 * night)} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        </group>
        <mesh material={mats.wood} position={[-0.16, 0.7, 0.05]} rotation={[0.1, 0, 0.05]}>
          <cylinderGeometry args={[0.015, 0.015, 1.5, 5]} />
        </mesh>
      </group>
      )}

      {/* canhão na plataforma (borda sul-leste), apontado para leste; recuo e clarão */}
      {towerClipped ? null : (
      <group position={[sentryX + 1.3, sentry[1] + 0.3, 1.25]} rotation={[0, -Math.PI / 2, 0]}>
      <group ref={cannonRef}>
        <mesh material={mats.iron} position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.12, 0.16, 1.1, 10]} />
        </mesh>
        <mesh material={mats.wood} position={[0, 0.14, 0.15]} castShadow>
          <boxGeometry args={[0.42, 0.22, 0.6]} />
        </mesh>
        <mesh material={mats.wood} position={[-0.24, 0.18, 0.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.18, 0.18, 0.06, 10]} />
        </mesh>
        <mesh material={mats.wood} position={[0.24, 0.18, 0.15]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.18, 0.18, 0.06, 10]} />
        </mesh>
        <sprite position={[0, 0.3, -0.75]} scale={[2.6 * flash + 0.01, 2.6 * flash + 0.01, 1]}>
          <spriteMaterial map={soft} color="#fff1c0" transparent opacity={flash} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        {flash > 0.02 ? <pointLight color="#ffe6b0" intensity={30 * flash} distance={12} decay={2} position={[0, 0.4, -0.8]} /> : null}
        {/* fumaça do disparo: aparece depois do clarão e some */}
        {recoil > 0.05 ? (
          <sprite position={[0, 0.5, -0.9]} scale={[1.6, 1.6, 1]}>
            <spriteMaterial map={soft} color="#b9bcc4" transparent opacity={0.5 * (1 - recoil) * (1 - recoil)} depthWrite={false} />
          </sprite>
        ) : null}
      </group>
      </group>
      )}

      {/* horda no horizonte norte */}
      {hordeOn ? (
        <group>
          <instancedMesh ref={hordeRef} args={[geos.horse, mats.horse, HORDE_N]} />
          <instancedMesh ref={hordeRiderRef} args={[geos.rider, mats.rider, HORDE_N]} />
          <instancedMesh ref={hordeTorchRef} args={[geos.torch, mats.torch, HORDE_N]} />
          <points geometry={torchPoints.geometry} material={torchPoints.material} frustumCulled={false} />
        </group>
      ) : null}

      {/* cavalaria manchu atravessando o portão (cena 8) */}
      {manchusOn ? (
        <group>
          <instancedMesh ref={(el) => { manchuRefs.current[0] = el; }} args={[geos.horse, mats.manchuHorse, MANCHU_N]} />
          <instancedMesh ref={(el) => { manchuRefs.current[1] = el; }} args={[geos.rider, mats.manchu, MANCHU_N]} />
          <instancedMesh ref={(el) => { manchuRefs.current[2] = el; }} args={[geos.torch, mats.torch, MANCHU_N]} />
          <points geometry={manchuPoints.geometry} material={manchuPoints.material} frustumCulled={false} />
          {/* luz quente dentro do túnel (tochas): os cavaleiros não somem no escuro */}
          <pointLight color="#ffb060" intensity={5 * manchu} distance={18} decay={2} position={[40, 3.2, 0]} />
        </group>
      ) : null}

      {/* trabalhadores da era Qin ao longo do muro de terra (cena 4) */}
      {workers > 0.01 ? <instancedMesh ref={workerRef} args={[geos.figure, mats.worker, WORKER_N]} /> : null}

      {/* turistas em Badaling (cena 8, hoje) */}
      {tourists > 0.01 ? <instancedMesh ref={touristRef} args={[geos.capsule, mats.tourist, TOURIST_N]} /> : null}
    </group>
  );
};
