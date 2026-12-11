// Machu Picchu — atmosfera: névoa de crista (mist.on/mist.low), chuva (rain.soft/rain.storm),
// poeira do sismo e o "fantasma" do deslizamento que os terraços evitam (slide.ghost).
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { Instanced, type Instance } from "./Instanced";

const rand = (k: string) => {
  let h = 2166136261;
  for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
};

const Mist: React.FC = () => {
  const frame = useCurrentFrame();
  const on = track("mist.on", frame, 0);
  const low = track("mist.low", frame, 0);
  const drift = Math.sin(frame / 90) * 20;
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[drift * (i % 2 ? 1 : -1), 26 + i * 46, -60 + i * 90]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[760, 420]} />
          <meshBasicMaterial color={PALETTE.mist} transparent opacity={on * (0.34 - i * 0.08)} depthWrite={false} />
        </mesh>
      ))}
      {low > 0.02 ? (
        <mesh position={[0, 10, 40]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[820, 520]} />
          <meshBasicMaterial color={PALETTE.mist} transparent opacity={low * 0.22} depthWrite={false} />
        </mesh>
      ) : null}
    </group>
  );
};

const Rain: React.FC = () => {
  const frame = useCurrentFrame();
  const amt = track("rain", frame, 0);
  const drops = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 130; i++) out.push({ p: [-220 + rand(`x${i}`) * 440, 0, -220 + rand(`z${i}`) * 440], s: [0.16, 3.4, 0.16], c: "#dfe9f2" });
    return out;
  }, []);
  if (amt <= 0.02) return null;
  const n = Math.round(drops.length * amt);
  const fallen = drops.slice(0, n).map((d, i) => ({ ...d, p: [d.p[0], ((d.p[1] + 260 - ((frame * (5 + (i % 5)) + i * 37) % 260)) % 260) + 6, d.p[2]] as [number, number, number] }));
  return (
    <Instanced items={fallen} geometry={new THREE.BoxGeometry(1, 1, 1)} material={new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5 })} color={null} />
  );
};

const QuakeDust: React.FC = () => {
  const frame = useCurrentFrame();
  const q = track("quake.on", frame, 0) + track("quake.flash", frame, 0);
  const puffs = useMemo<Instance[]>(() => {
    const out: Instance[] = [];
    for (let i = 0; i < 10; i++) out.push({ p: [-70 + i * 16, 1.5 + (i % 3), -90 + (i % 4) * 40], s: 4 + (i % 3) * 2, c: "#c9bda6" });
    return out;
  }, []);
  if (q <= 0.02) return null;
  return (
    <group scale={[1, Math.max(0.01, q), 1]}>
      <Instanced items={puffs} geometry={new THREE.SphereGeometry(1, 6, 6)} material={new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4 * Math.min(1, q) })} color={null} />
    </group>
  );
};

const SlideGhost: React.FC = () => {
  const frame = useCurrentFrame();
  const g = track("slide.ghost", frame, 0);
  if (g <= 0.02) return null;
  return (
    <mesh position={[0, -30, 210]} rotation={[-0.5, 0, 0]}>
      <planeGeometry args={[260, 190]} />
      <meshBasicMaterial color={PALETTE.negative} transparent opacity={0.3 * g} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

// v5: névoa de profundidade (fog de cena) + nuvens baixas derivando — leitura de escala e ar de montanha
const SceneFog: React.FC = () => {
  const { scene } = useThree();
  useMemo(() => {
    scene.fog = new THREE.Fog("#c9d8ea", 300, 1100);
    return () => {
      scene.fog = null;
    };
  }, [scene]);
  return null;
};

const CLOUDS: { p: [number, number, number]; s: [number, number, number]; v: number }[] = [
  { p: [-260, 300, 260], s: [150, 26, 70], v: 0.05 },
  { p: [180, 340, -140], s: [190, 30, 80], v: 0.035 },
  { p: [-60, 380, -420], s: [220, 34, 90], v: 0.045 },
  { p: [320, 280, 320], s: [130, 22, 60], v: 0.06 },
];

const Clouds: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <group>
      {CLOUDS.map((c, i) => (
        <mesh key={i} position={[c.p[0] + ((frame * c.v) % 900) - 450, c.p[1], c.p[2]]} scale={c.s}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.82} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  );
};

export const Effects: React.FC = () => (
  <group>
    <SceneFog />
    <Clouds />
    <Mist />
    <Rain />
    <QuakeDust />
    <SlideGhost />
  </group>
);
