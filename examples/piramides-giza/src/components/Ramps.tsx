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

export const RAMP_LENGTH = 6.6;
export const RAMP_HEIGHT = 1.2;

/** Rampa reta apoiada na face leste de Quéops; o lado alto encosta no patamar da obra.
 *
 *  A rampa cresce em comprimento E em altura junto com a construção: `topHeight` é a altura
 *  atual do patamar, então o topo dela acompanha a pirâmide fiada a fiada e a inclinação é
 *  constante. O parapeito e o bloco que sobe são desenhados FORA do grupo espelhado da cunha,
 *  em coordenadas diretas (topo em x=0, pé em x=run) — dentro do grupo, a rotação de 180°
 *  invertia o sentido da inclinação e o parapeito saía em pé.
 */
export const StraightRamp: React.FC<{
  /** 0..1 — comprimento relativo (o mesmo da construção). */
  progress: number;
  /** altura do patamar que a rampa precisa alcançar (mundo). */
  topHeight?: number;
  blockAt?: number;
  visible?: boolean;
}> = ({ progress, topHeight = RAMP_HEIGHT, blockAt = 0, visible = true }) => {
  const geo = useMemo(() => wedgeGeometry(RAMP_LENGTH, RAMP_HEIGHT, 0.95), []);
  const p = Math.max(0.001, Math.min(1, progress));
  const sx = p;
  const sy = Math.max(0.001, topHeight / RAMP_HEIGHT);
  const run = RAMP_LENGTH * sx;
  const rise = topHeight;
  // o bloco que sobe a rampa desce junto quando ela é recolhida (senão fica no ar)
  const t = Math.min(0.98, Math.max(0, Math.min(blockAt, p)));
  const slope = -Math.atan2(rise, run);
  const deckLen = Math.hypot(run, rise);
  return (
    <group visible={visible} position={[KHUFU.x + KHUFU.side / 2, 0, KHUFU.z]}>
      {/* cunha: o lado alto do prisma (x = 0 local) encosta na face da pirâmide */}
      <group position={[run, 0, 0]} rotation={[0, Math.PI, 0]}>
        <Toon
          color={PALETTE.earth}
          map={masonryTexture()}
          outline={0.014}
          scale={[sx, sy, 1]}
          position={[0, 0.001, 0]}
          emissive={PALETTE.sandShadow}
          emissiveIntensity={0.45}
        >
          <primitive object={geo} attach="geometry" />
        </Toon>
      </group>
      {/* parapeito de tijolos na borda da rampa (coordenadas diretas: topo em x=0) */}
      <Toon
        color={PALETTE.brick}
        position={[run / 2, rise / 2 + 0.05, 0.44]}
        rotation={[0, 0, slope]}
        outline={0.018}
      >
        <boxGeometry args={[deckLen * 0.97, 0.075, 0.055]} />
      </Toon>
      {/* degraus de tijolo no piso: sem eles, de perto, o aterro lê como um caixote */}
      {Array.from({ length: 7 }).map((_, i) => {
        const tt = (i + 0.5) / 7;
        return (
          <Toon
            key={i}
            color={PALETTE.limestoneDark}
            position={[run * tt, rise * (1 - tt) + 0.04, 0]}
            rotation={[0, 0, slope]}
            outline={0.01}
          >
            <boxGeometry args={[Math.min(0.34, run * 0.22), 0.045, 0.9]} />
          </Toon>
        );
      })}
      {blockAt > 0.001 ? (
        <group position={[run * t, rise * t + 0.14, 0]} rotation={[0, 0, slope]}>
          <Block position={[0, 0, 0]} size={[0.34, 0.24, 0.26]} />
        </group>
      ) : null}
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
