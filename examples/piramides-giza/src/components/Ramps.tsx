import { useMemo } from "react";
import * as THREE from "three";
import { PALETTE } from "../theme";
import { KHUFU } from "../utils/world";
import { Block } from "./Pyramids";
import { masonryTexture } from "./Textures";
import { Toon } from "./Toon";

// As três hipóteses de subida (cenas 6 e 7): rampa reta de terra e tijolos, rampa em
// espiral em volta da obra e rampa interna (o corredor que sobe por dentro, defendido
// pela equipe de Houdin). Todas são construídas com caixas e prismas low poly.

/** Prisma triangular: rampa sólida (comprimento em x, altura em y, largura em z). */
export const wedgeGeometry = (length: number, height: number, width: number) => {
  const w = width / 2;
  const v: Record<"a" | "b" | "c" | "d" | "e" | "f", [number, number, number]> = {
    a: [0, 0, w],
    b: [length, 0, w],
    c: [length, height, w],
    d: [0, 0, -w],
    e: [length, 0, -w],
    f: [length, height, -w],
  };
  const tris: [number, number, number][][] = [
    [v.a, v.b, v.c],
    [v.d, v.f, v.e],
    [v.a, v.d, v.e],
    [v.a, v.e, v.b],
    [v.a, v.c, v.f],
    [v.a, v.f, v.d],
    [v.b, v.e, v.f],
    [v.b, v.f, v.c],
  ];
  const positions = tris.flatMap((t) => t.flatMap((p) => [p[0], p[1], p[2]]));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
};

export const RAMP_LENGTH = 4.3;
export const RAMP_HEIGHT = 1.2;

/** Rampa reta apoiada na face leste de Quéops; o lado alto encosta na pirâmide. */
export const StraightRamp: React.FC<{ progress: number; blockAt?: number; visible?: boolean }> = ({ progress, blockAt = 0, visible = true }) => {
  const geo = useMemo(() => wedgeGeometry(RAMP_LENGTH, RAMP_HEIGHT, 0.95), []);
  const p = Math.max(0.001, progress);
  const t = Math.min(0.98, Math.max(0, blockAt));
  const slope = -Math.atan2(RAMP_HEIGHT, RAMP_LENGTH);
  return (
    <group visible={visible} position={[KHUFU.x + KHUFU.side / 2, 0, KHUFU.z]}>
      {/* eixo espelhado: o lado alto do prisma fica em x = 0, colado na face da pirâmide */}
      <group position={[RAMP_LENGTH, 0, 0]} rotation={[0, Math.PI, 0]}>
        <Toon
          color={PALETTE.earth}
          map={masonryTexture()}
          outline={0.014}
          scale={[p, p, 1]}
          position={[0, 0.001, 0]}
          emissive={PALETTE.sandShadow}
          emissiveIntensity={0.45}
        >
          <primitive object={geo} attach="geometry" />
        </Toon>
        {/* parapeito de tijolos na borda da rampa */}
        <Toon
          color={PALETTE.brick}
          position={[(RAMP_LENGTH * p) / 2, (RAMP_HEIGHT * p) / 2 + 0.06, 0.44]}
          rotation={[0, 0, slope]}
          scale={[p, p, 1]}
          outline={0.02}
        >
          <boxGeometry args={[Math.hypot(RAMP_LENGTH, RAMP_HEIGHT) * 0.99, 0.08, 0.06]} />
        </Toon>
        {/* degraus de tijolo no piso da rampa: sem eles, de perto, o aterro lê como um caixote */}
        {Array.from({ length: 7 }).map((_, i) => {
          const tt = (i + 0.5) / 7;
          return (
            <Toon
              key={i}
              color={PALETTE.limestoneDark}
              position={[tt * RAMP_LENGTH * p, RAMP_HEIGHT * (1 - tt) * p + 0.045, 0]}
              rotation={[0, 0, slope]}
              outline={0.012}
            >
              <boxGeometry args={[0.3, 0.05, 0.9]} />
            </Toon>
          );
        })}
        {blockAt > 0.001 ? (
          <group position={[t * RAMP_LENGTH * p, t * RAMP_HEIGHT * p + 0.15, 0]} rotation={[0, 0, slope]}>
            <Block position={[0, 0, 0]} size={[0.34, 0.24, 0.26]} />
          </group>
        ) : null}
      </group>
    </group>
  );
};

/** Rampa em espiral: fita contínua de terra apoiada nas faces, dando voltas e subindo. */
export const SpiralRamp: React.FC<{
  side: number;
  height: number;
  progress: number;
  turns?: number;
  width?: number;
  color?: string;
  visible?: boolean;
}> = ({ side, height, progress, turns = 2.2, width = 0.34, color = PALETTE.brick, visible = true }) => {
  const geo = useMemo(() => {
    const N = 220;
    const shown = Math.max(2, Math.round(N * Math.min(1, Math.max(0.02, progress))));
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    // raio da superfície do quadrado na direção do ângulo a (fita colada nas faces)
    const faceRadius = (a: number, y: number) => (side / 2) * (1 - y / height) / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    for (let i = 0; i <= shown; i++) {
      const t = i / N;
      const a = t * turns * Math.PI * 2;
      const y = height * 0.06 + height * 0.78 * t;
      const rIn = faceRadius(a, y) + 0.015;
      const rOut = rIn + width;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      positions.push(ca * rIn, y, sa * rIn, ca * rOut, y, sa * rOut);
      uvs.push(t * 26, 0, t * 26, 1);
      if (i < shown) {
        const b = i * 2;
        indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, [side, height, turns, width, progress]);
  return (
    <group visible={visible && progress > 0.001} position={[0, 0, 0]}>
      <Toon color={color} map={masonryTexture()} doubleSide outline={0}>
        <primitive object={geo} attach="geometry" />
      </Toon>
    </group>
  );
};

/** Corredor interno: sobe em diagonal dentro do corpo da pirâmide. */
export const InternalRamp: React.FC<{ side: number; height: number; progress: number; glow?: number; visible?: boolean }> = ({ side, height, progress, glow = 0, visible = true }) => {
  const len = Math.hypot(side * 0.82, height * 0.62);
  const angle = Math.atan2(height * 0.62, side * 0.82);
  return (
    <group visible={visible && progress > 0.001}>
      <group position={[-side * 0.1, height * 0.1, 0]} rotation={[0, 0, angle]}>
        <Toon color={PALETTE.earthDark} position={[len * 0.5 * progress, 0, 0]} scale={[progress, 1, 1]} outline={0.02} emissive={PALETTE.gold} emissiveIntensity={glow}>
          <boxGeometry args={[len, 0.1, 0.34]} />
        </Toon>
        {[-1, 1].map((s) => (
          <Toon key={s} color={PALETTE.limestoneDark} position={[len * 0.5 * progress, 0.14, s * 0.19]} scale={[progress, 1, 1]} outline={0.02} opacity={0.9}>
            <boxGeometry args={[len, 0.26, 0.04]} />
          </Toon>
        ))}
      </group>
    </group>
  );
};
