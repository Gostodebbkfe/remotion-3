import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import { PYRAMID_HALF, TEMPLE_Y, TIERS, PLATFORM_Y, buildHeight } from "./siteConstants";
import { FigureSet, type FigurePose } from "./Figure";

// El Castillo no diorama (1 u3d = 1 m): 9 terraços (laje clara + faixa recuada escura), 4 escadas com alfardas e
// degraus marcados, templo no topo com portais e cobertura, cabeças de serpente no pé da escada norte.
// Trilhas: pyramid.build (altura já erguida), plaster.on (cinza → cal branca), ghost.outer (casca translúcida),
// inner.reveal (pirâmide interior + trono), serpent.shadow (7 triângulos na alfarda noroeste), serpent.glow (cabeças),
// scaffold.on (andaimes da restauração, face norte), cal.panels (relevo dos 52 painéis na face norte).

const TEMPLE_HALF = 6;
const TIER_H = PLATFORM_Y / TIERS;
export const halfAt = (y: number) => PYRAMID_HALF + (TEMPLE_HALF - PYRAMID_HALF) * Math.min(1, Math.max(0, y / PLATFORM_Y));
export const STAIR = {
  len: Math.hypot(PLATFORM_Y, PYRAMID_HALF + 2.5 - TEMPLE_HALF),
  ang: Math.atan2(PLATFORM_Y, PYRAMID_HALF + 2.5 - TEMPLE_HALF),
  mid: (PYRAMID_HALF + 2.5 + TEMPLE_HALF) / 2,
  width: 9,
  half: 4.5,
};
export const lerpColor = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t)));
type MatExtra = { transparent?: boolean; opacity?: number; emissive?: THREE.ColorRepresentation; emissiveIntensity?: number; side?: THREE.Side; roughness?: number; metalness?: number };
export const mat = (color: THREE.ColorRepresentation, extra: MatExtra = {}) => (
  <meshStandardMaterial color={color} {...MATTE} {...extra} />
);

type PyramidProps = { build: number; plaster: number; ghost: number; glow: number; shadow: number; scaffold: number; panels: number; inner: number; throne: number; jungle: number };

const Stairs: React.FC<{ stone: THREE.ColorRepresentation; opacity: number; ghost: boolean; k: 0 | 1 | 2 | 3 }> = ({ stone, opacity, ghost, k }) => {
  const tr = ghost ? { transparent: true, opacity } : {};
  const lines = [];
  for (let i = 0; i < 30; i++) {
    const t = -STAIR.len / 2 + (i + 0.5) * (STAIR.len / 30);
    lines.push(
      <mesh key={i} position={[0, 0.52, t]} rotation={[-STAIR.ang, 0, 0]}>
        <boxGeometry args={[STAIR.width - 0.4, 0.06, 0.3]} />
        {mat(PALETTE.limestoneDark, tr)}
      </mesh>,
    );
  }
  // k=0 norte (−z), 1 leste (+x), 2 sul (+z), 3 oeste (−x): gira o conjunto em torno do centro da pirâmide
  return (
    <group rotation={[0, (k * Math.PI) / 2, 0]}>
    <group position={[0, PLATFORM_Y / 2, -STAIR.mid]} rotation={[-STAIR.ang, 0, 0]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[STAIR.width, 1, STAIR.len]} />
          {mat(stone, tr)}
        </mesh>
        {lines}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (STAIR.half + 0.9), 0.7, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 2.4, STAIR.len]} />
            {mat(stone, tr)}
          </mesh>
        ))}
    </group>
    </group>
  );
};

/** Halo suave (textura radial) para o trono e para as cabeças da serpente. */
const glowTex = (() => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
})();

/**
 * 7 triângulos de SOMBRA (cantos dos 9 terraços) na alfarda NOROESTE da escada norte — na face EXTERNA (oeste, voltada
 * ao sol baixo da tarde) e no topo. Vistos do noroeste, formam o corpo da serpente que "desce" até a cabeça (base, −z).
 */
const SerpentShadow: React.FC<{ progress: number }> = ({ progress }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.1, 1.3);
    s.lineTo(1.1, 1.3);
    s.lineTo(0, -1.3);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const n = Math.min(7, Math.floor(progress * 7.999));
  if (n <= 0) return null;
  const xo = -(STAIR.half + 1.8) - 0.06; // logo fora da face externa (oeste) da alfarda
  return (
    <group position={[0, PLATFORM_Y / 2, -STAIR.mid]} rotation={[-STAIR.ang, 0, 0]}>
      {Array.from({ length: 7 }, (_, i) =>
        i < n ? (
          <group key={i} position={[0, 0, STAIR.len / 2 - 3.5 - i * 3.3]}>
            {/* topo da alfarda (ápice para −z = para a base) */}
            <mesh geometry={geo} position={[-(STAIR.half + 0.9), 1.94, 0]} rotation={[-Math.PI / 2, 0, Math.PI]}>
              <meshBasicMaterial color="#2b3040" transparent opacity={0.88} />
            </mesh>
            {/* face externa (oeste) — a que o sol da tarde ilumina */}
            <mesh geometry={geo} position={[xo, 1.15, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[0.8, 0.55, 1]}>
              <meshBasicMaterial color="#2b3040" transparent opacity={0.88} />
            </mesh>
          </group>
        ) : null,
      )}
    </group>
  );
};

/** Andaimes de madeira da restauração (anos 1920) na face norte + plataforma no 1º terraço. */
const Scaffold: React.FC<{ on: number }> = ({ on }) => {
  const frame = useCurrentFrame();
  if (on < 0.01) return null;
  const wood = PALETTE.wood;
  const poles = [] as React.ReactNode[];
  for (let i = -4; i <= 4; i++) {
    poles.push(
      <mesh key={"p" + i} position={[i * 3.2, 6, -PYRAMID_HALF - 3]} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 12, 6]} />
        {mat(wood)}
      </mesh>,
    );
  }
  return (
    <group scale={[1, on, 1]} position={[0, 0, 0]}>
      {poles}
      {[3, 6, 9].map((y) => (
        <mesh key={"b" + y} position={[0, y, -PYRAMID_HALF - 3]} castShadow>
          <boxGeometry args={[30, 0.3, 0.3]} />
          {mat(wood)}
        </mesh>
      ))}
      <mesh position={[0, 9.4, -PYRAMID_HALF - 2.2]} castShadow>
        <boxGeometry args={[30, 0.25, 2.4]} />
        {mat(PALETTE.woodDark)}
      </mesh>
      {/* restauradores (1920s): chapéu de aba, martelo em ritmo; o engenheiro de cartola confere a obra */}
      <FigureSet poses={[-10, -3, 4, 11].map((x, i): FigurePose => ({ x, y: i % 2 ? 9.6 : 0.05, z: -PYRAMID_HALF - 3.6, yaw: 0.3, scale: 2.5, robe: [2, 8, 3, 6][i], accent: i, hat: (i === 1 ? 2 : 1) as 0 | 1 | 2,
        bend: i === 1 ? 0.05 : 0.3, rArm: i === 1 ? 1.45 : 0.75 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.45 + i * 1.7)), rTool: i === 1 ? (0 as const) : (1 as const), lArm: i === 1 ? 1.2 : 0.4 }))} />
    </group>
  );
};

/** Relevo dos 52 painéis por face (acende com cal.panels): 4 colunas × 13 linhas de quadradinhos recuada na face norte. */
const Panels: React.FC<{ on: number }> = ({ on }) => {
  if (on < 0.01) return null;
  const items = [] as React.ReactNode[];
  for (let r = 0; r < 13; r++) {
    const y = (r + 0.5) * (PLATFORM_Y / 13);
    const w = halfAt(y) - 0.35;
    const h = Math.min(0.9, (PLATFORM_Y / 13) * 0.42);
    for (let c = 0; c < 4; c++) {
      const x = (c < 2 ? -1 : 1) * (STAIR.half + 1.6 + (c % 2) * 3.2);
      items.push(
        <mesh key={`${r}-${c}`} position={[x, y, -w - 0.02]}>
          <planeGeometry args={[2.2, h]} />
          <meshBasicMaterial color={PALETTE.warning} transparent opacity={0.55 * on} />
        </mesh>,
      );
    }
  }
  return <group>{items}</group>;
};

export const Pyramid: React.FC<PyramidProps> = ({ build, plaster, ghost, glow, shadow, scaffold, panels, inner, throne, jungle }) => {
  const h = buildHeight(build);
  // pedra: cinza (hoje) → cal branca (construída); quando a mata cobre (jungle > 0,5), esverdeia e escurece
  const green = Math.max(0, jungle - 0.4) * 0.6;
  const stone = useMemo(() => lerpColor(PALETTE.limestone, PALETTE.plaster, plaster).lerp(new THREE.Color(PALETTE.jungleDark), green), [plaster, green]);
  const shade = useMemo(() => lerpColor(PALETTE.limestoneDark, PALETTE.plasterShade, plaster).lerp(new THREE.Color("#3d4a2c"), green), [plaster, green]);
  const opacity = 1 - 0.72 * ghost;
  const tr = ghost > 0.001 ? { transparent: true, opacity } : {};
  const tiers = [] as React.ReactNode[];
  for (let i = 0; i < TIERS; i++) {
    const y0 = i * TIER_H;
    const y1 = y0 + TIER_H;
    if (h <= y0 + 0.02) break;
    const vis = Math.min(h, y1) - y0;
    const w = halfAt(y1);
    const slab = Math.min(0.55, vis * 0.5);
    tiers.push(
      <group key={i}>
        <mesh position={[0, y0 + (vis - slab) / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w * 2 - 0.7, vis - slab, w * 2 - 0.7]} />
          {mat(shade, tr)}
        </mesh>
        <mesh position={[0, y0 + vis - slab / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[w * 2, slab, w * 2]} />
          {mat(stone, tr)}
        </mesh>
      </group>,
    );
  }
  const templeH = Math.max(0, h - PLATFORM_Y);
  const full = h >= PLATFORM_Y - 0.01;
  const innerK = Math.min(1, Math.max(0, inner));
  return (
    <group>
      {tiers}
      {full ? ([0, 1, 2, 3] as const).map((k) => <Stairs key={k} k={k} stone={stone} opacity={opacity} ghost={ghost > 0.001} />) : null}
      {full ? <SerpentShadow progress={shadow} /> : null}
      {full ? <Panels on={panels} /> : null}
      {templeH > 0.01 ? (
        <group position={[0, PLATFORM_Y, 0]}>
          <mesh position={[0, templeH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[TEMPLE_HALF * 2, templeH, TEMPLE_HALF * 2]} />
            {mat(stone, tr)}
          </mesh>
          {([0, 1, 2, 3] as const).map((k) => (
            <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
              {/* portal escuro com duas colunas-serpente */}
              <mesh position={[0, templeH * 0.42, -(TEMPLE_HALF + 0.04)]}>
                <planeGeometry args={[3.4, Math.min(templeH * 0.8, 4.4)]} />
                <meshStandardMaterial color="#2a2622" />
              </mesh>
              {[-2.4, 2.4].map((x) => (
                <mesh key={x} position={[x, templeH * 0.45, -(TEMPLE_HALF + 0.5)]} castShadow>
                  <cylinderGeometry args={[0.45, 0.5, templeH * 0.9, 8]} />
                  {mat(shade, tr)}
                </mesh>
              ))}
            </group>
          ))}
          {templeH >= TEMPLE_Y - PLATFORM_Y - 0.01 ? (
            <>
              <mesh position={[0, TEMPLE_Y - PLATFORM_Y + 0.4, 0]} castShadow>
                <boxGeometry args={[TEMPLE_HALF * 2 + 1.8, 0.8, TEMPLE_HALF * 2 + 1.8]} />
                {mat(stone, tr)}
              </mesh>
              <mesh position={[0, TEMPLE_Y - PLATFORM_Y + 1.6, 0]} castShadow>
                <boxGeometry args={[TEMPLE_HALF * 2 - 2, 1.6, TEMPLE_HALF * 2 - 2]} />
                {mat(shade, tr)}
              </mesh>
            </>
          ) : null}
        </group>
      ) : null}
      {/* cabeças de serpente (Kukulcán) no pé da escada norte */}
      {h > 2
        ? [-1, 1].map((s) => (
            <group key={s} position={[s * (STAIR.half + 0.9), 0, -PYRAMID_HALF - 3.2]}>
              <mesh position={[0, 1.5, 0]} castShadow>
                <boxGeometry args={[2.6, 3, 4.6]} />
                {mat(lerpColor(PALETTE.limestoneDark, PALETTE.sunWarm, glow * 0.35), { emissive: PALETTE.sunWarm, emissiveIntensity: glow * 0.3 })}
              </mesh>
              <mesh position={[0, 0.35, -0.4]}>
                <boxGeometry args={[2.2, 0.7, 4.2]} />
                {mat(PALETTE.limestoneDark)}
              </mesh>
              {[-0.7, 0.7].map((x) => (
                <mesh key={x} position={[x, 2.0, -2.35]}>
                  <sphereGeometry args={[0.32, 8, 6]} />
                  <meshStandardMaterial color={glow > 0.5 ? "#fff2c0" : "#1d1a17"} emissive={PALETTE.sunWarm} emissiveIntensity={glow} />
                </mesh>
              ))}
            </group>
          ))
        : null}
      <Scaffold on={scaffold} />
      {/* pirâmide interior (escavada nos anos 1930) + trono do jaguar vermelho — cena 6 */}
      {innerK > 0.001 ? (
        <group position={[0, 0, 0]}>
          {[0, 1, 2, 3, 4].map((i) => {
            const y0 = i * 2.6;
            const w = 16 - i * 2.4;
            return (
              <mesh key={i} position={[0, y0 + 1.3, 0]}>
                <boxGeometry args={[w * 2, 2.6, w * 2]} />
                <meshStandardMaterial color={PALETTE.limestoneLight} transparent opacity={0.95 * innerK} {...MATTE} />
              </mesh>
            );
          })}
          <mesh position={[0, 13 + 1.6, 0]}>
            <boxGeometry args={[7, 3.2, 7]} />
            {/* o templo interno "abre" (fica translúcido) quando o trono acende */}
            <meshStandardMaterial color={PALETTE.plasterShade} transparent opacity={0.95 * innerK * (1 - 0.72 * throne)} depthWrite={throne < 0.5} {...MATTE} />
          </mesh>
          <mesh position={[0, 13 + 0.9, 0]}>
            <boxGeometry args={[3, 1.4, 4.6]} />
            <meshStandardMaterial color={PALETTE.redThrone} emissive={PALETTE.redThrone} emissiveIntensity={0.3 + throne * 0.9} transparent opacity={innerK} {...MATTE} />
          </mesh>
          {throne > 0.01 ? (
            <sprite position={[0, 13.9, 0]} scale={[16 * throne, 16 * throne, 1]}>
              <spriteMaterial map={glowTex ?? undefined} color={PALETTE.redThrone} transparent opacity={0.55 * throne * innerK} depthWrite={false} />
            </sprite>
          ) : null}
        </group>
      ) : null}
    </group>
  );
};
