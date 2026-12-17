// SetsB.tsx — 8 sets do Burj Khalifa (low-poly, 1 u ≈ 30 m, torre ~28 u).
import { Instanced, UNIT_BOX, UNIT_CYLINDER, UNIT_CONE, type Instance } from "../components/Instanced";
import { Walker, mat, useGFrame } from "../scenes6/setlib";
import { facadeTex, sandTex } from "../components/textures";
import * as THREE from "three";
import { clamp, rand } from "../utils/animation";
import { trackB } from "../data/scenesB";

const SAND = "#e3cf9e";
const SAND_D = "#d4bc85";
const GLASS = "#a9cfe0";
const GLASS_L = "#c6e0ea";
const STEEL = "#aeb4bb";
const CONC = "#c9c4b8";
const TIERS = 16;
const MATW = mat("#ffffff");
/** Vidro de cortina fisico: reflexo IBL do ceu da cena + clearcoat + textura de fachada (munhoes/spandrel). */
const GLASSMAT = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: facadeTex() ?? undefined, metalness: 0.3, roughness: 0.16, clearcoat: 0.5, clearcoatRoughness: 0.18, envMapIntensity: 1.5, flatShading: true });
/** Aco inox do pinaculo/mastros/munhoes longos: metal puro com reflexo do environment. */
const STEELMAT = new THREE.MeshStandardMaterial({ color: "#e6eaee", metalness: 0.9, roughness: 0.25, envMapIntensity: 1.4, flatShading: true });
const BoxG: React.FC<{ items: Instance[] }> = ({ items }) => <Instanced items={items} geometry={UNIT_BOX} material={GLASSMAT} color={null} />;
const BoxS: React.FC<{ items: Instance[] }> = ({ items }) => <Instanced items={items} geometry={UNIT_BOX} material={STEELMAT} color={null} />;
const shuttle01 = (u: number) => 1 - Math.abs(1 - 2 * (u % 1));
/** stop-&-go: figura caminha entre estacoes e TRABALHA em cada uma (ida-e-volta continua, sem teleport). */
const stopGo = (f: number, period: number, stops: number, duty = 0.42) => {
  const legs = Math.max(1, stops - 1);
  const t = f / period;
  const seg = Math.floor(t);
  const c = t - seg;
  const walking = c < duty;
  const prog = walking ? c / duty : 1;
  const s = seg % legs;
  const cyc = Math.floor(seg / legs);
  const u = cyc % 2 === 0 ? (s + prog) / legs : 1 - (s + prog) / legs;
  const moving = walking ? clamp(Math.min(c, duty - c) / 0.08, 0, 1) : 0;
  return { u: clamp(u, 0, 1), walking, moving };
};
const BASIC_LIT = new THREE.MeshBasicMaterial({ color: "#ffffff" });
const Box: React.FC<{ items: Instance[] }> = ({ items }) => <Instanced items={items} geometry={UNIT_BOX} material={MATW} color={null} />;

/** Torre em Y com recuos em espiral: núcleo + 3 asas por fiada; asa (t%3) recua mais. */
const towerItems = (grow: number, lights = -1): Instance[] => {
  const items: Instance[] = [];
  for (let t = 0; t < TIERS; t++) {
    const ap = clamp(grow * (TIERS + 2) - t, 0, 1);
    if (ap <= 0.02) continue;
    const y = t * 1.5 + 0.75;
    const night = lights >= 0;
    items.push({ p: [0, y, 0], s: [2.2, 1.5 * ap, 2.2], r: [0, 0, 0], c: night ? "#2c3350" : ["#a9cfe0", "#c6e0ea", "#9fc4d6"][t % 3] });
    for (let w = 0; w < 3; w++) {
      const drop = t % 3 === w ? 2.6 : 0;
      const L = 7 - t * 0.36 - drop;
      if (L < 0.9) continue;
      const a = (w * 2 * Math.PI) / 3 + Math.PI / 6;
      const off = L / 2 + 0.9;
      const lit = night && (t * 3 + w) % 4 < lights * 2.2;
      items.push({
        p: [Math.sin(a) * off, y, Math.cos(a) * off], s: [1.7, 1.5 * ap, L], r: [0, a, 0],
        c: night ? (lit ? "#ffd98a" : "#3a4160") : w === 1 ? GLASS : GLASS_L,
      });
    }
  }
  return items;
};

const spireItem = (grow: number, extra = 0): Instance => ({ p: [0, TIERS * 1.5 + 2 + extra * 2, 0], s: [0.34, 4 + extra * 4, 0.34], r: [0, 0, 0], c: STEEL });

/** Definicao estrutural: fascia por fiada, lâminas de inox nas arestas das asas, nose-fin nas pontas,
 *  cantos do nucleo e pavimento mecanico a cada 8 fiadas — o Y deixa de ser "blocos lisos". */
const towerTrim = (grow: number, lights = -1): { g: Instance[]; s: Instance[] } => {
  const g: Instance[] = [];
  const s: Instance[] = [];
  const night = lights >= 0;
  const fascia = night ? "#4a5578" : "#dfe5e8"; // aco apenas em pecas HORIZONTAIS (topo reflete o ceu)
  const blade = night ? "#333a58" : "#8fb8cc"; // fins verticais na familia do vidro (metal lateral espelhava a areia)
  const nose = night ? "#39405e" : "#9fc0d2";
  const mech = night ? "#333a58" : "#aebfc7";
  for (let t = 0; t < TIERS; t++) {
    const ap = clamp(grow * (TIERS + 2) - t, 0, 1);
    if (ap <= 0.02) continue;
    const y = t * 1.5 + 0.75;
    const h = 1.5 * ap;
    const yt = y + h / 2 - 0.07;
    s.push({ p: [0, yt, 0], s: [2.36, 0.14, 2.36], r: [0, 0, 0], c: fascia });
    if (t % 8 === 7) g.push({ p: [0, y, 0], s: [2.5, h, 2.5], r: [0, 0, 0], c: mech });
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const)
      g.push({ p: [sx * 1.12, y, sz * 1.12], s: [0.14, h, 0.14], r: [0, 0, 0], c: blade });
    for (let w = 0; w < 3; w++) {
      const drop = t % 3 === w ? 2.6 : 0;
      const L = 7 - t * 0.36 - drop;
      if (L < 0.9) continue;
      const a = (w * 2 * Math.PI) / 3 + Math.PI / 6;
      const off = L / 2 + 0.9;
      const sa = Math.sin(a);
      const ca = Math.cos(a);
      s.push({ p: [sa * off, yt, ca * off], s: [1.82, 0.14, L + 0.12], r: [0, a, 0], c: fascia });
      for (const sd of [-0.88, 0.88] as const)
        g.push({ p: [sa * off + ca * sd, y, ca * off - sa * sd], s: [0.1, h, L], r: [0, a, 0], c: blade });
      const tip = L + 0.95;
      g.push({ p: [sa * tip, y, ca * tip], s: [0.42, h, 0.42], r: [0, a, 0], c: nose });
      s.push({ p: [sa * tip, yt + 0.1, ca * tip], s: [0.5, 0.18, 0.5], r: [0, a, 0], c: fascia });
    }
  }
  return { g, s };
};

/** Aneis telescopicos do pinaculo (base larga -> agulha), como o mastro real em segmentos. */
const spireSegs = (grow: number, extra = 0, lights = -1): Instance[] => {
  const c = lights >= 0 ? "#4a5578" : "#d9dee2";
  const y0 = TIERS * 1.5;
  return [
    { p: [0, y0 + 0.3 + extra, 0], s: [0.7, 0.5, 0.7], r: [0, 0, 0], c },
    { p: [0, y0 + 1.2 + extra * 1.2, 0], s: [0.55, 0.35, 0.55], r: [0, 0, 0], c },
    { p: [0, y0 + 2.6 + extra * 2, 0], s: [0.45, 0.3, 0.45], r: [0, 0, 0], c },
    { p: [0, y0 + 3.6 + extra * 3, 0], s: [0.3, 0.26, 0.3], r: [0, 0, 0], c },
    { p: [0, y0 + 4.8 + extra * 4, 0], s: [0.07, 1.8, 0.07], r: [0, 0, 0], c },
  ];
};

const Dunes: React.FC = () => (
  <group>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const a = (i * Math.PI) / 4 + 0.4;
      const d = 36 + (i % 3) * 7;
      return <mesh key={i} geometry={UNIT_CONE} material={mat(i % 2 ? "#dcc69b" : "#cfb78c")} position={[Math.sin(a) * d, -0.8, Math.cos(a) * d]} scale={[17 + (i % 3) * 6, 2.4 + (i % 2) * 0.8, 11 + (i % 3) * 4]} rotation={[0, a, 0]} />;
    })}
  </group>
);

const scatterItems = (seed: string, n: number, r: number): Instance[] =>
  Array.from({ length: n }, (_, i) => {
    const a = rand(`${seed}a${i}`) * Math.PI * 2;
    const d = 7 + rand(`${seed}d${i}`) * (r - 7);
    const k = rand(`${seed}k${i}`);
    return {
      p: [Math.sin(a) * d, 0.06 + k * 0.05, Math.cos(a) * d] as [number, number, number],
      s: (k > 0.72 ? [0.55, 0.4, 0.55] : [0.24, 0.16, 0.24]) as [number, number, number],
      r: [0, rand(`${seed}r${i}`) * 3, 0] as [number, number, number],
      c: k > 0.72 ? "#8a7a4a" : "#c2a878",
    };
  });

const Birds: React.FC<{ frame: number; y?: number }> = ({ frame, y = 17 }) => (
  <group>
    {[0, 1, 2].map((i) => {
      const a = frame * 0.008 + i * 2.1;
      const flap = Math.sin(frame * 0.25 + i) * 0.5;
      return (
        <group key={i} position={[Math.sin(a) * 22, y + i * 1.4, -14 + Math.cos(a) * 7]}>
          <mesh geometry={UNIT_BOX} material={mat("#4a4a44")} position={[-0.28, 0, 0]} rotation={[0, 0, 0.5 + flap]} scale={[0.6, 0.05, 0.16]} />
          <mesh geometry={UNIT_BOX} material={mat("#4a4a44")} position={[0.28, 0, 0]} rotation={[0, 0, -0.5 - flap]} scale={[0.6, 0.05, 0.16]} />
        </group>
      );
    })}
  </group>
);

const Beacon: React.FC<{ frame: number; y: number }> = ({ frame, y }) => (
  <mesh geometry={UNIT_BOX} position={[0, y, 0]} scale={[0.2, 0.2, 0.2]}>
    <meshBasicMaterial color={frame % 40 < 18 ? "#ff5a4a" : "#6a221c"} />
  </mesh>
);

const SANDMAT = mat(SAND, { map: sandTex(SAND, 10) ?? undefined });
const Desert = ({ r = 60 }: { r?: number }) => (
  <group>
    <mesh geometry={UNIT_CYLINDER} material={SANDMAT} position={[0, -0.5, 0]} scale={[r, 1, r]} receiveShadow />
    {[[-24, -30, 5], [26, -34, 6], [-34, 12, 4], [30, 16, 5]].map(([x, z, s], i) => (
      <mesh key={i} geometry={UNIT_CONE} material={mat(SAND_D)} position={[x, 0.2, z]} scale={[s * 2.4, s * 0.5, s * 1.6]} rotation={[0, i * 0.7, 0]} receiveShadow />
    ))}
  </group>
);

/* ------------------------------------------------------------ 1 · a agulha */
export const AgulhaB: React.FC = () => {
  const frame = useGFrame(0);
  const grow = clamp(trackB("grow.t", frame, 0), 0, 1);
  const city: Instance[] = [];
  for (let i = 0; i < 26; i++) {
    const h = 1.4 + rand(`c${i}`) * 4.2;
    city.push({ p: [-30 + i * 2.4 + rand(`x${i}`) * 1.4, h / 2, -36 - rand(`z${i}`) * 10], s: [1.5, h, 1.5], r: [0, rand(`r${i}`) * 0.6, 0], c: i % 3 ? "#dccfb2" : "#cfc0a0" });
  }
  return (
    <group>
      <Desert />
      <Dunes />
      <Box items={scatterItems("s1", 26, 30)} />
      <Birds frame={frame} />
      <Box items={city} />
      <BoxG items={[...towerItems(grow), ...towerTrim(grow).g]} />
      <BoxS items={towerTrim(grow).s} />
      {grow > 0.97 ? <BoxS items={[spireItem(grow), ...spireSegs(grow)]} /> : null}
      {[0, 1].map((k) => {
        const x = Math.sin(frame * 0.012 + k * 2.4) * 10;
        return <mesh key={k} geometry={UNIT_BOX} position={[x, 11 + k * 5.5, 6 - k * 2]} scale={[13, 1.5, 3.2]}>
          <meshStandardMaterial color="#ffffff" transparent opacity={0.5 - k * 0.12} roughness={1} />
        </mesh>;
      })}
      {grow > 0.97 ? <Beacon frame={frame} y={TIERS * 1.5 + 4.3} /> : null}
      <Walker pts={[[-9, 0.05, 8], [4, 0.05, 10.5]]} u={clamp(frame / 345, 0, 1)} color="#e8e2d2" mode="walk" ph={0.2} rate={0.9} skin="#8a5a30" />
      <Walker pts={[[7, 0.05, 13], [-6, 0.05, 14]]} u={clamp(frame / 360, 0, 1)} color="#7a5a3a" mode="walk" ph={0.7} rate={0.85} skin="#c98d5a" />
    </group>
  );
};

/* ------------------------------------------------------------ 2 · fundações */
export const FundacoesB: React.FC = () => {
  const frame = useGFrame(1);
  const piles = clamp(trackB("piles.t", frame, 0), 0, 1);
  const raft = clamp(trackB("raft.t", frame, 0), 0, 1);
  const items: Instance[] = [];
  for (let cx = 0; cx < 7; cx++) {
    for (let cz = 0; cz < 3; cz++) {
      const ap = clamp(piles * 1.5 - cx * 0.06 - cz * 0.04, 0, 1);
      if (ap <= 0.02) continue;
      items.push({ p: [-5.1 + cx * 1.7, -4 * ap, -2.2 + cz * 2.2], s: [0.26, 8 * ap, 0.26], r: [0, 0, 0], c: "#9aa0a6" });
      if (ap > 0.94) items.push({ p: [-5.1 + cx * 1.7, 0.28, -2.2 + cz * 2.2], s: [0.07, 0.56, 0.07], r: [0, 0, 0], c: "#6a4a3a" });
    }
  }
  return (
    <group>
      {/* chão de areia com abertura retangular sobre o poço */}
      <mesh geometry={UNIT_BOX} material={mat(SAND)} position={[-23.3, -0.5, 0]} scale={[33.4, 1, 80]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={mat(SAND)} position={[23.3, -0.5, 0]} scale={[33.4, 1, 80]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={mat(SAND)} position={[0, -0.5, -21.9]} scale={[13.2, 1, 36.2]} receiveShadow />
      <mesh geometry={UNIT_BOX} material={mat(SAND)} position={[0, -0.5, 21.9]} scale={[13.2, 1, 36.2]} receiveShadow />
      {[[-24, -30, 5], [26, -34, 6], [-34, 12, 4], [30, 16, 5]].map(([x, z, s2], i) => (
        <mesh key={i} geometry={UNIT_CONE} material={mat(SAND_D)} position={[x, 0.2, z]} scale={[s2 * 2.4, s2 * 0.5, s2 * 1.6]} rotation={[0, i * 0.7, 0]} receiveShadow />
      ))}
      <mesh geometry={UNIT_BOX} material={mat("#4a3f2e")} position={[0, -8.6, 0]} scale={[13.2, 0.6, 7.4]} />
      {[[-2.4, "#a8906a"], [-4.8, "#96805c"], [-7.0, "#847050"]].map(([y, c], i) => (
        <mesh key={i} geometry={UNIT_BOX} material={mat(c as string)} position={[0, y as number, -3.66]} scale={[13.1, 0.5, 0.08]} />
      ))}
      {[[-2.4, "#a8906a"], [-4.8, "#96805c"]].map(([y, c], i) => (
        <mesh key={i} geometry={UNIT_BOX} material={mat(c as string)} position={[-6.36, y as number, 0]} scale={[0.08, 0.5, 7.3]} />
      ))}
      <mesh geometry={UNIT_CYLINDER} material={mat("#5a5f64")} position={[-8.2, 0.7, 4.9]} rotation={[0, 0.5, 1.0]} scale={[0.11, 3.0, 0.11]} />
      <mesh geometry={UNIT_CYLINDER} material={mat("#5a5f64")} position={[-6.9, -1.1, 4.2]} rotation={[0, 0.4, 1.35]} scale={[0.11, 3.0, 0.11]} />
      <mesh geometry={UNIT_CYLINDER} material={mat("#5a5f64")} position={[-6.0, -3.4, 3.6]} rotation={[0, 0.2, 0.35]} scale={[0.11, 3.4, 0.11]} />
      <group position={[8.4, 0, 4.8]}>
        {[0, 2.1, 4.2].map((a, i) => (
          <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#6a4a2f")} position={[Math.sin(a) * 0.3, 0.55, Math.cos(a) * 0.3]} rotation={[Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22]} scale={[0.05, 1.2, 0.05]} />
        ))}
        <mesh geometry={UNIT_BOX} material={mat("#e8a13a")} position={[0, 1.2, 0]} scale={[0.34, 0.26, 0.34]} castShadow />
      </group>
      <Walker pts={[[-5, 0.05, 4.7], [5, 0.05, 4.7]]} u={shuttle01(frame / 260)} color="#e8a13a" mode="walk" ph={0.5} rate={1.0} skin="#9c6b3a" />
      {/* poço de escavação: paredes em corte */}
      {[[-6.6, 0, 0, 0.5, 9, 7.6], [6.6, 0, 0, 0.5, 9, 7.6], [0, 0, -3.9, 13.6, 9, 0.5], [0, 0, 3.9, 13.6, 9, 0.5]].map(([x, y, z, sx, sy, sz], i) => (
        <mesh key={i} geometry={UNIT_BOX} material={mat(i % 2 ? SAND_D : "#c8ae7c")} position={[x, -4.5 + y, z]} scale={[sx, sy, sz]} receiveShadow />
      ))}
      <mesh geometry={UNIT_BOX} material={mat("#b39a6c")} position={[0, -8.9, 0]} scale={[13.4, 0.5, 7.6]} receiveShadow />
      <Box items={items} />
      {raft > 0.02 ? (
        <mesh geometry={UNIT_BOX} material={mat(CONC)} position={[0, -8.2, 0]} scale={[12.4 * raft, 1.1, 6.8 * raft]} castShadow receiveShadow />
      ) : null}
      {/* betoneira + trabalhadores na borda */}
      <group position={[-9.5, 0, 5.4]}>
        <mesh geometry={UNIT_BOX} material={mat("#d8b23a")} position={[0, 0.8, 0]} scale={[3.4, 1.2, 1.6]} castShadow />
        <mesh geometry={UNIT_CYLINDER} material={mat("#c2c8cc")} position={[-0.4, 1.7, 0]} rotation={[0, 0, 0.5]} scale={[0.7, 2.2, 0.7]} castShadow />
        <mesh geometry={UNIT_BOX} material={mat("#e8a13a")} position={[1.9, 1.1, 0]} scale={[1, 1.1, 1.5]} castShadow />
      </group>
      {(() => { const g = stopGo(frame, 110, 4); return <Walker pts={[[-5, 0.05, 4.6], [-1.6, 0.05, 4.6], [1.8, 0.05, 4.6], [5, 0.05, 4.6]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.2} moving={g.moving} rate={0.9} skin="#8a5a30" />; })()}
      <Walker pts={[[-9.3, 0.05, 5.2], [-5.2, 0.05, 4.6]]} u={shuttle01(frame / 150)} color="#3a6a5a" mode="carry" ph={0.6} moving={1} rate={0.8} skin="#c98d5a" />
      {(() => { const g = stopGo(frame + 55, 160, 2); return <Walker pts={[[8.4, 0.05, 5.6], [6.2, 0.05, 6.8]]} u={g.u} color="#38507a" mode={g.walking ? "walk" : "photo"} ph={0.4} moving={g.moving} rate={0.85} skin="#9c6b3a" />; })()}
    </group>
  );
};

/* ------------------------------------------------------------ 3 · a bomba recorde */
export const BombaB: React.FC = () => {
  const frame = useGFrame(2);
  const climb = clamp(trackB("climb.t", frame, 0), 0, 1);
  const bucket = clamp(trackB("bucket.t", frame, 0), 0, 1);
  const grow = 0.42 + climb * 0.3;
  const topY = grow * TIERS * 1.5;
  const hop = bucket; // subida única do balde (sem wrap = sem teleport)
  return (
    <group>
      <Desert r={44} />
      <BoxG items={[...towerItems(grow), ...towerTrim(grow).g]} />
      <BoxS items={towerTrim(grow).s} />
      {/* forma que salta: anel laranja na fiada do topo */}
      <group position={[0, topY + 0.4, 0]}>
        {[[0, 0, 2.6, 5.4, 0.9, 0.4], [0, 0, -2.6, 5.4, 0.9, 0.4], [2.6, 0, 0, 0.4, 0.9, 5.4], [-2.6, 0, 0, 0.4, 0.9, 5.4]].map(([x, y, z, sx, sy, sz], i) => (
          <mesh key={i} geometry={UNIT_BOX} material={mat("#e8a13a")} position={[x, y, z]} scale={[sx, sy, sz]} castShadow />
        ))}
        {(() => { const g = stopGo(frame, 120, 3); return <Walker pts={[[-1.6, 0.5, 1.6], [0, 0.5, 1.6], [1.6, 0.5, 1.6]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.2} moving={g.moving} rate={0.8} skin="#8a5a30" />; })()}
        {(() => { const g = stopGo(frame + 70, 130, 3); return <Walker pts={[[1.6, 0.5, -1.6], [0, 0.5, -1.6], [-1.6, 0.5, -1.6]]} u={g.u} color="#3a6a5a" mode={g.walking ? "walk" : "hammer"} ph={0.7} moving={g.moving} rate={0.75} skin="#c98d5a" />; })()}
        {(() => { const g = stopGo(frame + 30, 90, 2); return <Walker pts={[[-3.0, 0.5, 1.9], [-2.2, 0.5, 2.6]]} u={g.u} color="#38507a" mode={g.walking ? "walk" : "photo"} ph={0.5} moving={g.moving} rate={0.8} skin="#9c6b3a" />; })()}
      </group>
      {/* guindaste no topo */}
      <group position={[3.4, topY, 0]}>
        <mesh geometry={UNIT_CYLINDER} material={STEELMAT} position={[0, 3, 0]} scale={[0.22, 6, 0.22]} castShadow />
        <mesh geometry={UNIT_BOX} material={mat("#d8b23a")} position={[-3, 5.9, 0]} scale={[11, 0.35, 0.5]} castShadow />
        <mesh geometry={UNIT_BOX} material={mat("#d8b23a")} position={[2.4, 5.5, 0]} scale={[2.4, 0.8, 0.9]} castShadow />
        <mesh geometry={UNIT_CYLINDER} material={mat("#44484c")} position={[-6.5, 4.2, 0]} scale={[0.05, 3.4, 0.05]} />
      </group>
      {/* linha de bombeamento + balde que sobe */}
      <mesh geometry={UNIT_CYLINDER} material={mat("#7a7f84")} position={[-3.4, topY / 2, 2.4]} scale={[0.12, topY, 0.12]} />
      <mesh geometry={UNIT_BOX} material={mat(CONC)} position={[-3.4, 1 + hop * (topY - 1), 2.4]} scale={[0.66, 0.66, 0.66]} castShadow />
      <mesh geometry={UNIT_CYLINDER} material={mat("#5a5f64")} position={[-3.4, topY - 0.6, 2.4]} rotation={[0.5, 0, 0]} scale={[0.1, 2.2, 0.1]} />
      <mesh geometry={UNIT_CYLINDER} material={mat("#5a5f64")} position={[-2.6, topY + 0.3, 1.6]} rotation={[0, 0, 1.2]} scale={[0.1, 2.0, 0.1]} />
      <group position={[-6.5, topY + 2.5, 0]} rotation={[0, 0, Math.sin(frame * 0.08) * 0.12]}>
        <mesh geometry={UNIT_BOX} material={mat("#44484c")} position={[0, -0.3, 0]} scale={[0.16, 0.5, 0.16]} />
        <mesh geometry={UNIT_BOX} material={mat(CONC)} position={[0, -0.85, 0]} scale={[0.62, 0.55, 0.62]} castShadow />
      </group>
      {[[2.7, 2.7], [-2.7, 2.7], [2.7, -2.7], [-2.7, -2.7]].map(([x, z], i) => (
        <mesh key={i} geometry={UNIT_BOX} material={mat("#c07a2a")} position={[x, topY - 0.35, z]} scale={[0.3, 0.7, 0.3]} />
      ))}
      {[[0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].map(([x, z], i) => (
        <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#6a4a3a")} position={[x, topY + 0.7, z]} scale={[0.05, 1.4, 0.05]} />
      ))}
    </group>
  );
};

/* ------------------------------------------------------------ 4 · flor de três pétalas */
export const FlorB: React.FC = () => {
  const frame = useGFrame(3);
  const wings = clamp(trackB("wings.t", frame, 0), 0, 1);
  return (
    <group>
      <Desert r={40} />
      <BoxG items={[...towerItems(wings), ...towerTrim(wings).g]} />
      <BoxS items={towerTrim(wings).s} />
      {wings > 0.97 ? <BoxS items={[spireItem(wings), ...spireSegs(wings)]} /> : null}
      {/* rajadas: filetes que contornam a torre */}
      {[0, 1, 2, 3].map((k) => {
        const u = ((frame * 0.006 + k * 0.25) % 1);
        const x = -26 + u * 52;
        return (
          <group key={k}>
            <mesh geometry={UNIT_BOX} position={[Math.min(x, -6) + 4, 6 + k * 4.5, -4 + k * 2]} rotation={[0, 0.12, 0.04 * (k - 1.5)]} scale={[8, 0.14, 0.14]}>
              <meshStandardMaterial color="#ffffff" transparent opacity={0.35} roughness={1} />
            </mesh>
            {x > -6 ? (
              <mesh geometry={UNIT_BOX} position={[x + 4, 6 + k * 4.5, -1 + k * 2]} rotation={[0, 0.55, 0.04 * (k - 1.5)]} scale={[8, 0.14, 0.14]}>
                <meshStandardMaterial color="#ffffff" transparent opacity={0.28} roughness={1} />
              </mesh>
            ) : null}
          </group>
        );
      })}
      <group position={[0, 0.05, 0]}>
        <mesh geometry={UNIT_BOX} material={mat("#c9ae7c")} scale={[2.6, 0.06, 2.6]} />
        {[0, 1, 2].map((w) => {
          const a = (w * 2 * Math.PI) / 3 + Math.PI / 6;
          const L = (7 - 2.6) * clamp(wings * 1.2, 0, 1);
          return <mesh key={w} geometry={UNIT_BOX} material={mat("#c9ae7c")} position={[Math.sin(a) * (L / 2 + 0.9), 0, Math.cos(a) * (L / 2 + 0.9)]} rotation={[0, a, 0]} scale={[1.9, 0.06, L]} />;
        })}
      </group>
      {[0, 1, 2].map((w) => {
        const a = (w * 2 * Math.PI) / 3 + Math.PI / 6;
        const d = 9.5 * clamp(wings * 1.15, 0, 1);
        return <mesh key={w} geometry={UNIT_CONE} material={mat("#ffffff")} position={[Math.sin(a) * d, 0.3, Math.cos(a) * d]} rotation={[Math.PI / 2, a + Math.PI, 0]} scale={[0.5, 1.4, 0.5]} />;
      })}
      {/* setas da planta: três asas no chão */}
      {[0, 1, 2].map((w) => {
        const a = (w * 2 * Math.PI) / 3 + Math.PI / 6;
        return <mesh key={w} geometry={UNIT_BOX} material={mat("#ffffff")} position={[Math.sin(a) * 12, 0.06, Math.cos(a) * 12]} rotation={[0, a, 0]} scale={[2.2, 0.1, 7]} />;
      })}
    </group>
  );
};

/* ------------------------------------------------------------ 5 · pele de vidro */
export const PeleB: React.FC = () => {
  const frame = useGFrame(4);
  const gond = clamp(trackB("gond.t", frame, 0), 0, 1);
  const panels: Instance[] = [];
  for (let c = 0; c < 7; c++) {
    for (let r = 0; r < 9; r++) {
      panels.push({ p: [(c - 3) * 1.62, 1.6 + r * 1.74, 0], s: [1.44, 1.58, 0.14], r: [0, 0, 0], c: ["#a9cfe0", "#c6e0ea", "#bfe0ec"][(c * 7 + r * 3) % 3] });
    }
  }
  const mull: Instance[] = [];
  for (let c = 0; c < 8; c++) mull.push({ p: [(c - 3.5) * 1.62, 8.6, -0.06], s: [0.16, 15.8, 0.2], r: [0, 0, 0], c: STEEL });
  for (let r = 0; r < 10; r++) mull.push({ p: [0, 0.75 + r * 1.74, -0.06], s: [11.4, 0.14, 0.2], r: [0, 0, 0], c: STEEL });
  const gy = 15.5 - gond * 10;
  const glint = ((frame * 0.14) % 16) - 8;
  return (
    <group>
      <mesh geometry={UNIT_BOX} material={mat("#a9bcc6")} position={[0, 8.6, -1.4]} scale={[12, 16.4, 2]} />
      <BoxG items={panels} />
      <BoxS items={mull} />
      <mesh geometry={UNIT_BOX} position={[glint, 8.6, 0.3]} scale={[0.7, 16.4, 0.1]} rotation={[0, 0, 0.06]}>
        <meshStandardMaterial color="#ffffff" transparent opacity={0.3} roughness={0.2} metalness={0.4} />
      </mesh>
      {[1, 3, 5].map((cxi) => (
        <mesh key={cxi} geometry={UNIT_BOX} position={[(cxi - 3) * 1.62, gy + 2.6, 0.12]} scale={[1.3, 3.4, 0.05]}>
          <meshStandardMaterial color="#eaf6fa" transparent opacity={0.4} roughness={0.15} metalness={0.3} />
        </mesh>
      ))}
      <group position={[-3.2, 13.4 - gond * 3.2, 0.9]}>
        <mesh geometry={UNIT_BOX} material={mat("#3a6a8a")} position={[0, 0, 0]} scale={[1.7, 0.28, 0.9]} castShadow />
        <mesh geometry={UNIT_CYLINDER} material={mat("#44484c")} position={[0, (16.6 - (13.4 - gond * 3.2)) / 2 + 0.4, 0]} scale={[0.04, 16.6 - (13.4 - gond * 3.2), 0.04]} />
        {(() => { const g = stopGo(frame, 95, 2); return <Walker pts={[[-0.5, 0.18, 0.1], [0.5, 0.18, 0.1]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.5} moving={g.moving} rate={0.7} skin="#b5793f" />; })()}
      </group>
      {/* gôndola com dois limpadores */}
      <group position={[1.2, gy, 0.9]}>
        <mesh geometry={UNIT_BOX} material={mat("#3a6a8a")} position={[0, 0, 0]} scale={[2.6, 0.3, 1]} castShadow />
        <mesh geometry={UNIT_BOX} material={mat(STEEL)} position={[0, 0.5, -0.45]} scale={[2.6, 0.7, 0.08]} />
        <mesh geometry={UNIT_CYLINDER} material={mat("#44484c")} position={[-1.1, (16.6 - gy) / 2 + 0.4, 0]} scale={[0.04, 16.6 - gy, 0.04]} />
        <mesh geometry={UNIT_CYLINDER} material={mat("#44484c")} position={[1.1, (16.6 - gy) / 2 + 0.4, 0]} scale={[0.04, 16.6 - gy, 0.04]} />
        {(() => { const g = stopGo(frame, 105, 3); return <Walker pts={[[-0.9, 0.2, 0.1], [0, 0.2, 0.1], [0.9, 0.2, 0.1]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.3} moving={g.moving} rate={0.75} skin="#8a5a30" />; })()}
        {(() => { const g = stopGo(frame + 60, 115, 3); return <Walker pts={[[0.9, 0.2, 0.1], [0, 0.2, 0.1], [-0.9, 0.2, 0.1]]} u={g.u} color="#3a6a5a" mode={g.walking ? "walk" : "hammer"} ph={0.8} moving={g.moving} rate={0.7} skin="#c98d5a" />; })()}
      </group>
    </group>
  );
};

/* ------------------------------------------------------------ 6 · recordes */
export const RecordesB: React.FC = () => {
  const frame = useGFrame(5);
  const bars = clamp(trackB("bars.t", frame, 0), 0, 1);
  const spire = clamp(trackB("spire.t", frame, 0), 0, 1);
  const e = clamp(bars * 3, 0, 1); // eiffel
  const m = clamp(bars * 3 - 1, 0, 1); // empire
  const b = clamp(bars * 3 - 2, 0, 1); // burj
  const eiffel: Instance[] = e > 0.02 ? [
    ...([[-1.7, -1.7, 0.1, 0.1], [1.7, -1.7, -0.1, 0.1], [-1.7, 1.7, 0.1, -0.1], [1.7, 1.7, -0.1, -0.1]] as const).map(([x, z, rx, rz]) => ({ p: [x * e, 2.5 * e, z * e] as [number, number, number], s: [0.45 * e, 5.2 * e, 0.45 * e] as [number, number, number], r: [rx, 0, rz] as [number, number, number], c: "#8a6a4a" })),
    { p: [0, 5.0 * e, 0], s: [5.0 * e, 0.4 * e, 5.0 * e], r: [0, 0, 0], c: "#96754f" },
    { p: [0, 2.6 * e, 0], s: [4.4 * e, 0.5 * e, 0.5 * e], r: [0, 0, 0.5], c: "#7a4a3a" },
    { p: [0, 2.6 * e, 0], s: [4.4 * e, 0.5 * e, 0.5 * e], r: [0, 0, -0.5], c: "#7a4a3a" },
    { p: [0, 2.6 * e, 0], s: [0.5 * e, 0.5 * e, 4.4 * e], r: [0.5, 0, 0], c: "#7a4a3a" },
    { p: [0, 2.6 * e, 0], s: [0.5 * e, 0.5 * e, 4.4 * e], r: [-0.5, 0, 0], c: "#7a4a3a" },
    { p: [0, 6.0 * e, 0], s: [2.6 * e, 0.14 * e, 0.14 * e], r: [0, 0, 0.6], c: "#7a4a3a" },
    { p: [0, 6.0 * e, 0], s: [2.6 * e, 0.14 * e, 0.14 * e], r: [0, 0, -0.6], c: "#7a4a3a" },
    { p: [0, 6.9 * e, 0], s: [2.2 * e, 3.6 * e, 2.2 * e], r: [0, 0.7854, 0], c: "#96754f" },
    { p: [0, 8.8 * e, 0], s: [2.6 * e, 0.3 * e, 2.6 * e], r: [0, 0, 0], c: "#a2805a" },
    { p: [0, 9.8 * e, 0], s: [0.9 * e, 2.0 * e, 0.9 * e], r: [0, 0.7854, 0], c: "#a2805a" },
    { p: [0, 11.2 * e, 0], s: [0.14, 1.6 * e, 0.14], r: [0, 0, 0], c: STEEL },
  ] : [];
  const empire: Instance[] = m > 0.02 ? [
    { p: [0, 2.4 * m, 0], s: [4.6 * m, 4.8 * m, 3.6 * m], r: [0, 0, 0], c: CONC },
    { p: [2.6 * m, 1.8 * m, 0], s: [1.4 * m, 3.6 * m, 2.6 * m], r: [0, 0, 0], c: "#d4cfc2" },
    { p: [-2.6 * m, 1.8 * m, 0], s: [1.4 * m, 3.6 * m, 2.6 * m], r: [0, 0, 0], c: "#d4cfc2" },
    { p: [0, 6.4 * m, 0], s: [3.4 * m, 3.6 * m, 2.8 * m], r: [0, 0, 0], c: "#d4cfc2" },
    { p: [0, 9.4 * m, 0], s: [2.2 * m, 2.6 * m, 2 * m], r: [0, 0, 0], c: CONC },
    { p: [0, 11.6 * m, 0], s: [1.2 * m, 1.8 * m, 1.2 * m], r: [0, 0, 0], c: "#d4cfc2" },
    { p: [0, 12.5 * m, 0], s: [1.6 * m, 0.3 * m, 1.6 * m], r: [0, 0, 0], c: "#d4cfc2" },
    { p: [0, 13.0 * m, 0], s: [1.0 * m, 0.3 * m, 1.0 * m], r: [0, 0, 0], c: CONC },
    { p: [0, 13.9 * m, 0], s: [0.14, 2 * m, 0.14], r: [0, 0, 0], c: STEEL },
  ] : [];
  const burj = towerItems(b).map((it) => ({ ...it, p: [it.p[0], it.p[1], it.p[2]] as [number, number, number] }));
  return (
    <group>
      <Desert r={50} />
      {[[-4.2, 0.06, 3.5, 3.4], [0, 0.06, 0, 3.0], [4.0, 0.06, -5, 4.6]].map(([x, y, z, s2], i) => (
        <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#c2a172")} position={[x, y as number, z]} scale={[s2 as number, 0.1, s2 as number]} />
      ))}
      <group position={[-4.2, 0, 3.5]} scale={[0.8, 0.8, 0.8]}>
        <Box items={eiffel} />
        <mesh geometry={UNIT_CYLINDER} material={mat("#e8e4da")} position={[0, 12.4 * e, 0]} scale={[0.05, 1.2, 0.05]} />
        <mesh geometry={UNIT_BOX} material={mat("#f6c96a")} position={[0.3, 12.7 * e, 0]} scale={[0.5, 0.3, 0.05]} />
      </group>
      <group position={[0, 0, 0]} scale={[0.8, 0.8, 0.8]}>
        <Box items={empire} />
        <mesh geometry={UNIT_BOX} material={mat("#e8e4da")} position={[0.3, 15.1 * m, 0]} scale={[0.5, 0.3, 0.05]} />
      </group>
      <group position={[4.0, 0, -5]} scale={[0.8, 0.8, 0.8]} rotation={[0, 0.5, 0]}>
        <BoxG items={[...burj, ...towerTrim(b).g]} />
        <BoxS items={towerTrim(b).s} />
        {b > 0.97 ? <BoxS items={[{ ...spireItem(b, spire * 0.5), p: [0, TIERS * 1.5 + 2 + spire * 2, 0] as [number, number, number] }, ...spireSegs(b, spire * 0.5)]} /> : null}
        {b > 0.97 ? <mesh geometry={UNIT_BOX} material={mat("#8ab4f0")} position={[0.3, TIERS * 1.5 + 4.4 + spire * 4, 0]} scale={[0.5, 0.3, 0.05]} /> : null}
      </group>
      <Walker pts={[[-4, 0.05, 8], [6, 0.05, 10]]} u={clamp(frame / 320, 0, 1)} color="#7a3850" mode="walk" ph={0.4} rate={0.9} skin="#8a5a30" />
      {(() => { const g = stopGo(frame + 40, 150, 3); return <Walker pts={[[-6, 0.05, 11], [-2, 0.05, 12], [2, 0.05, 11.5]]} u={g.u} color="#38507a" mode={g.walking ? "walk" : "photo"} ph={0.6} moving={g.moving} rate={0.85} skin="#c98d5a" />; })()}
    </group>
  );
};

/* ------------------------------------------------------------ 7 · a estreia */
export const EstreiaB: React.FC = () => {
  const frame = useGFrame(6);
  const lights = clamp(trackB("lights.t", frame, 0), 0, 1);
  const city: Instance[] = [];
  for (let i = 0; i < 22; i++) {
    const h = 1 + rand(`n${i}`) * 3;
    city.push({ p: [-28 + i * 2.7, h / 2, -34 - rand(`nz${i}`) * 8], s: [1.4, h, 1.4], r: [0, 0, 0], c: (i * 7) % 3 ? "#f6c96a" : "#3a3f5c" });
  }
  const fw: Instance[] = [];
  for (let bI = 0; bI < 3; bI++) {
    const ph = (frame / 64 + bI * 0.37) % 1;
    if (ph > 0.55) continue;
    const rr = ph * 11;
    const cy = 16 + bI * 4.2;
    const cx = [-7, 5, -1][bI];
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      fw.push({ p: [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8, -5], s: [0.36, 0.36, 0.36], r: [0, 0, 0], c: ["#f6c96a", "#e86a5a", "#8ab4f0"][bI] });
      fw.push({ p: [cx + Math.cos(a) * rr * 0.55, cy + Math.sin(a) * rr * 0.44, -5], s: [0.2, 0.2, 0.2], r: [0, 0, 0], c: ["#ffe9b0", "#ffc0b4", "#d0e2ff"][bI] });
    }
  }
  return (
    <group>
      <mesh geometry={UNIT_CYLINDER} material={mat("#6a5f4a")} position={[0, -0.5, 0]} scale={[60, 1, 60]} receiveShadow />
      <Box items={city} />
      <mesh geometry={UNIT_CYLINDER} position={[0, TIERS * 1.5 + 10, 0]} scale={[0.09, 14, 0.09]}>
        <meshBasicMaterial color="#9ab4f0" transparent opacity={0.35 + 0.2 * Math.sin(frame * 0.1)} />
      </mesh>
      <BoxG items={[...towerItems(1, lights).filter((it) => it.c !== "#ffd98a"), ...towerTrim(1, lights).g]} />
      <BoxS items={[...towerTrim(1, lights).s, ...spireSegs(1, 0, lights)]} />
      {Array.from({ length: 9 }, (_, i) => (
        <group key={i} position={[-9 + i * 2.3, Math.max(0, Math.sin(frame * 0.14 + i * 1.7)) * 0.16, 9 + (i % 3) * 1.8]} rotation={[0, 0, Math.sin(frame * 0.1 + i) * 0.05]}>
          <mesh geometry={UNIT_BOX} material={mat("#20242e")} position={[0, 0.5, 0]} scale={[0.32, 1.0, 0.24]} />
          <mesh geometry={UNIT_BOX} material={mat("#20242e")} position={[-0.24, 1.05, 0]} scale={[0.08, 0.5, 0.08]} rotation={[0, 0, 0.6 + Math.sin(frame * 0.18 + i) * 0.3]} />
          <mesh geometry={UNIT_BOX} material={mat("#20242e")} position={[0.24, 1.05, 0]} scale={[0.08, 0.5, 0.08]} rotation={[0, 0, -0.6 - Math.sin(frame * 0.18 + i + 1) * 0.3]} />
          {i % 3 === 0 ? <mesh geometry={UNIT_BOX} position={[0.12, 0.95, 0.14]} scale={[0.1, 0.16, 0.04]}>
            <meshBasicMaterial color="#cfe4ff" />
          </mesh> : null}
        </group>
      ))}
      <Instanced items={[...towerItems(1, lights).filter((it) => it.c === "#ffd98a"), spireItem(1)]} geometry={UNIT_BOX} material={BASIC_LIT} color={null} />
      <Box items={fw} />
    </group>
  );
};

/* ------------------------------------------------------------ 8 · hoje */
export const HojeB: React.FC = () => {
  const frame = useGFrame(7);
  const elev = clamp(trackB("elev.t", frame, 0), 0, 1);
  const jets: Instance[] = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const hgt = 1 + Math.abs(Math.sin(frame * 0.12 + i * 0.9)) * 2.6;
    jets.push({ p: [Math.cos(a) * 6.4, 0.5 + hgt / 2, 8 + Math.sin(a) * 3.4], s: [0.12, hgt, 0.12], r: [0, 0, 0], c: "#bfe6f2" });
  }
  return (
    <group>
      <Desert r={54} />
      <BoxG items={[...towerItems(1), ...towerTrim(1).g]} />
      <BoxS items={[...towerTrim(1).s, ...spireSegs(1)]} />
      {/* podio + espelho d'agua + fonte */}
      <mesh geometry={UNIT_BOX} material={mat("#d8d2c4")} position={[0, 0.3, 4]} scale={[18, 0.6, 14]} receiveShadow />
      <mesh geometry={UNIT_CYLINDER} material={mat("#7fc4d8")} position={[0, 0.66, 8]} scale={[7, 0.16, 4.2]} />
      <Box items={jets} />
      {[0, 1, 2].map((i) => {
        const u = (frame / 40 + i / 3) % 1;
        return (
          <mesh key={i} geometry={UNIT_CYLINDER} position={[0, 0.72, 8]} scale={[1 + u * 6, 0.05, (1 + u * 6) * 0.6]}>
            <meshStandardMaterial color="#dff3ff" transparent opacity={(1 - u) * 0.4} />
          </mesh>
        );
      })}
      {jets.map((j, i) => (
        <mesh key={i} geometry={UNIT_BOX} position={[j.p[0], 0.5 + (j.s as [number, number, number])[1] + 0.2, j.p[2]]} scale={[0.34, 0.3, 0.34]}>
          <meshStandardMaterial color="#ffffff" transparent opacity={0.45} />
        </mesh>
      ))}
      {[[-10, 10.5], [10, 10.5], [-12.5, 3], [12.5, 3], [0, 13.5]].map(([x, z], i) => (
        <group key={i} position={[x, 0.6, z]}>
          <mesh geometry={UNIT_CYLINDER} material={mat("#7a5a2f")} position={[0, 1.1, 0]} scale={[0.12, 2.2, 0.12]} castShadow />
          {[0, 1, 2, 3, 4].map((k) => {
            const a = (k * 2 * Math.PI) / 5 + i;
            return <mesh key={k} geometry={UNIT_CONE} material={mat(k % 2 ? "#4a7a4a" : "#5a8a52")} position={[Math.sin(a) * 0.7, 2.3, Math.cos(a) * 0.7]} rotation={[Math.cos(a) * 1.15, 0, -Math.sin(a) * 1.15]} scale={[0.22, 1.7, 0.22]} />;
          })}
        </group>
      ))}
      {[[-7.5, 12.5], [7.5, 12.5]].map(([x, z], i) => (
        <group key={i} position={[x, 0.6, z]}>
          <mesh geometry={UNIT_CYLINDER} material={mat("#e8e4da")} position={[0, 1.4, 0]} scale={[0.06, 2.8, 0.06]} />
          <mesh geometry={UNIT_BOX} material={mat(i ? "#3a6a5a" : "#7a3850")} position={[0.42, 2.5, 0]} scale={[0.8, 0.46, 0.05]} />
        </group>
      ))}
      {/* elevador externo subindo */}
      <mesh geometry={UNIT_BOX} material={mat("#e8e4da")} position={[2.2, 1 + elev * 22, 2.6]} scale={[0.6, 1, 0.5]} castShadow />
      <mesh geometry={UNIT_BOX} material={mat("#6a7076")} position={[-2.2, 23 - elev * 22, 2.6]} scale={[0.5, 0.8, 0.4]} />
      <mesh geometry={UNIT_BOX} position={[2.2, (1 + elev * 22) / 2, 2.6]} scale={[0.08, 1 + elev * 22, 0.08]}>
        <meshStandardMaterial color="#ffffff" transparent opacity={0.35} />
      </mesh>
      <Walker pts={[[-7, 0.65, 9], [7, 0.65, 10.5]]} u={shuttle01(frame / 330)} color="#7a3850" mode="walk" ph={0.2} rate={1.0} skin="#8a5a30" />
      <Walker pts={[[8, 0.65, 7], [-6, 0.65, 6]]} u={shuttle01(frame / 360 + 0.35)} color="#38507a" mode="walk" ph={0.6} rate={0.95} skin="#c98d5a" />
      {(() => { const g = stopGo(frame + 25, 130, 3); return <Walker pts={[[-9, 0.05, 12], [-5, 0.05, 13], [-1, 0.05, 12.4]]} u={g.u} color="#3a6a5a" mode={g.walking ? "walk" : "photo"} ph={0.4} moving={g.moving} rate={0.8} skin="#9c6b3a" />; })()}
      <Walker pts={[[4, 0.65, 12], [-4, 0.65, 12.6]]} u={shuttle01(frame / 150)} color="#e8b23a" mode="walk" ph={0.9} rate={1.25} skin="#8a5a30" />
    </group>
  );
};
