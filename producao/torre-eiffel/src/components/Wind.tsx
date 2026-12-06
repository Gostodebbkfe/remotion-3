import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";

// Vento esquemático (trilha wind.amount, cena 7): fileiras de traços claros que atravessam a torre de oeste para leste
// em várias alturas — mais densos e longos no topo, onde o vento sopra mais forte. Instanciado; função pura do frame.

const N = 34;
const SPAN = 150;

export const Wind: React.FC = () => {
  const frame = useCurrentFrame();
  const wind = clamp(track("wind.amount", frame, 0), 0, 1);
  const streaks = useMemo(
    () =>
      Array.from({ length: N }, (_, i) => {
        const hi = rand(`wy:${i}`);
        const y = 6 + hi * hi * 116;
        return { y, z: (rand(`wz:${i}`) - 0.5) * 70, len: 2.5 + hi * 5 + rand(`wl:${i}`) * 2, speed: 0.9 + hi * 1.4, phase: rand(`wp:${i}`) * SPAN };
      }),
    [],
  );
  const geo = useMemo(() => new THREE.BoxGeometry(1, 0.14, 0.14).translate(0.5, 0, 0), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, depthWrite: false }), []);
  const inst = useRef<THREE.InstancedMesh>(null);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  useLayoutEffect(() => {
    mat.opacity = wind * 0.72;
    if (!inst.current || wind <= 0.002) return;
    streaks.forEach((st, i) => {
      const x = ((frame / 30) * st.speed * 14 + st.phase) % SPAN;
      v.set(x - SPAN / 2 + 20, st.y, st.z);
      s.set(st.len * (0.6 + 0.4 * wind), 1, 1);
      m.compose(v, q, s);
      inst.current!.setMatrixAt(i, m);
    });
    inst.current.instanceMatrix.needsUpdate = true;
  }, [frame, wind, streaks, mat, m, v, s, q]);
  if (wind <= 0.002) return null;
  return <instancedMesh ref={inst} args={[geo, mat, N]} />;
};
