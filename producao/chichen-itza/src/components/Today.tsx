import { useCurrentFrame } from "remotion";
import { useMemo } from "react";
import { FigureSet, type FigurePose } from "./Figure";
import { CENOTE_CENTER } from "./siteConstants";
import { mat } from "./Pyramid";
import { rng } from "./Jungle";
import { PALETTE } from "../theme";

// Cena 8 — hoje: caminho de acesso ao sul, cordão de isolamento (postes + corda) em volta da pirâmide, turistas em
// roupas coloridas atrás do cordão (alguns com o braço erguido, fotografando) e uma placa. Tudo escala por today.on.
const FIG = 2.5;
const ROPE_HALF = 38;

export const Today: React.FC<{ on: number }> = ({ on }) => {
  const frame = useCurrentFrame();
  const k = Math.min(1, Math.max(0, on));
  const tourists = useMemo(() => {
    const r = rng(41);
    const out: FigurePose[] = [];
    while (out.length < 96) {
      // 2/3 dos visitantes no lado NORTE (o da câmera), colados à corda
      const a = r() < 0.66 ? -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.5 : r() * Math.PI * 2;
      const d = ROPE_HALF + 1.5 + r() * r() * 34;
      const x = Math.cos(a) * d;
      const z = Math.sin(a) * d * 0.9 + 6;
      if (Math.abs(x) < 7 && z > 30) continue; // caminho
      if (Math.hypot(x, z - CENOTE_CENTER[2]) < 45) continue; // cenote
      const photo = r() < 0.3;
      out.push({
        x, y: 0.05, z, yaw: Math.atan2(-x, -z) + (r() - 0.5) * 1.2, scale: FIG * (0.9 + r() * 0.2),
        robe: 10 + Math.floor(r() * 10), hat: (r() < 0.3 ? (r() < 0.5 ? 1 : 0) : 0) as 0 | 1 | 2,
        rArm: photo ? 1.9 + 0.15 * Math.sin(frame * 0.08 + x) : 0.1, lArm: photo ? 0.6 : 0.05, bend: photo ? -0.08 : 0,
      });
    }
    return out;
  }, [frame]);
  if (k < 0.01) return null;
  const posts = [] as React.ReactNode[];
  const step = 6.3;
  for (let i = -6; i <= 6; i++) {
    const t = i * step;
    posts.push(
      <mesh key={"n" + i} position={[t, 0.6, -ROPE_HALF]} castShadow><cylinderGeometry args={[0.14, 0.14, 1.2, 6]} />{mat(PALETTE.woodDark)}</mesh>,
      <mesh key={"s" + i} position={[t, 0.6, ROPE_HALF + 12]} castShadow><cylinderGeometry args={[0.14, 0.14, 1.2, 6]} />{mat(PALETTE.woodDark)}</mesh>,
      <mesh key={"e" + i} position={[ROPE_HALF, 0.6, t + 6]} castShadow><cylinderGeometry args={[0.14, 0.14, 1.2, 6]} />{mat(PALETTE.woodDark)}</mesh>,
      <mesh key={"w" + i} position={[-ROPE_HALF, 0.6, t + 6]} castShadow><cylinderGeometry args={[0.14, 0.14, 1.2, 6]} />{mat(PALETTE.woodDark)}</mesh>,
    );
  }
  const ropeC = "#c9312f";
  return (
    <group>
      {/* caminho de acesso (sul) e placa */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 85]} receiveShadow>
        <planeGeometry args={[16, 90]} />
        <meshStandardMaterial color="#b9b2a2" roughness={0.95} />
      </mesh>
      <group position={[10, 0, 52]} scale={[1, k, 1]}>
        <mesh position={[0, 1.4, 0]} castShadow><boxGeometry args={[0.16, 2.8, 0.16]} />{mat(PALETTE.woodDark)}</mesh>
        <mesh position={[0, 2.6, 0]} castShadow><boxGeometry args={[3.2, 1.6, 0.12]} />{mat("#2d4a3a")}</mesh>
      </group>
      {/* cordão de isolamento */}
      <group scale={[1, k, 1]}>
        {posts}
        {[
          [0, -ROPE_HALF, 2 * ROPE_HALF, 0],
          [0, ROPE_HALF + 12, 2 * ROPE_HALF, 0],
          [ROPE_HALF, 6, 2 * ROPE_HALF + 12, Math.PI / 2],
          [-ROPE_HALF, 6, 2 * ROPE_HALF + 12, Math.PI / 2],
        ].map(([x, z, len, rot], i) => (
          <mesh key={"r" + i} position={[x, 1.05, z]} rotation={[0, rot, 0]}>
            <boxGeometry args={[len, 0.12, 0.12]} />
            <meshStandardMaterial color={ropeC} />
          </mesh>
        ))}
      </group>
      <group scale={[1, k, 1]}>
        <FigureSet poses={tourists} />
      </group>
    </group>
  );
};
