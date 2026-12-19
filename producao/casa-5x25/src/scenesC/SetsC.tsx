// SetsC.tsx — 8 sets da casa 5×25 (low-poly, 1 u = 1 m). Lote x −2,5..2,5 · z 0..25;
// rua/calçada em z > 25; casa z 7..22 (5×15), 2 pavimentos (2,9 m cada) + platibanda.
// Regra da casa: ninguém parado — stop-&-go entre estações, caminhões entram/saem de quadro.
import { Walker, mat, useGFrame } from "../scenes6/setlib";
import { brickTex, concreteTex, woodTex } from "../components/textures";
import { Instanced, UNIT_BOX, UNIT_CONE, UNIT_CYLINDER, type Instance } from "../components/Instanced";
import { clamp, rand } from "../utils/animation";
import { trackC } from "../data/scenesC";

const MATW = mat("#ffffff");
const Box: React.FC<{ items: Instance[] }> = ({ items }) => <Instanced items={items} geometry={UNIT_BOX} material={MATW} color={null} />;
const CONC = mat("#c9c4b8", { map: concreteTex("#c9c4b8", 6) ?? undefined });
const BLOCK = mat("#c07a5a", { map: brickTex("#c07a5a", 5) ?? undefined });
const PLASTER = mat("#e6dfcf", { map: concreteTex("#e6dfcf", 5) ?? undefined });
const PAINT = mat("#efe9dc");
const WOOD = mat("#b08048", { map: woodTex("#b08048", 5) ?? undefined });
const STEELM = mat("#9aa0a6", { metalness: 0.8, roughness: 0.35 });
const GLASSW = mat("#bcd8e2", { roughness: 0.15, metalness: 0.25 });
const SOILC = mat("#8a6a48");
const SIDEW = mat("#b8b4ac", { map: concreteTex("#b8b4ac", 8) ?? undefined });
const ASPH = mat("#54555c");

const shuttle01 = (u: number) => 1 - Math.abs(1 - 2 * (u % 1));
/** stop-&-go contínuo (ida-e-volta sem teleport): anda entre estações e trabalha em cada uma. */
const stopGo = (f: number, period: number, stops: number, duty = 0.42) => {
  const legs = Math.max(1, stops - 1);
  const t = f / period;
  const seg = Math.floor(t);
  const c = t - seg;
  const walking = c < duty;
  const prog = walking ? c / duty : 1;
  const s0 = seg % legs;
  const cyc = Math.floor(seg / legs);
  const u = cyc % 2 === 0 ? (s0 + prog) / legs : 1 - (s0 + prog) / legs;
  const moving = walking ? clamp(Math.min(c, duty - c) / 0.08, 0, 1) : 0;
  return { u: clamp(u, 0, 1), walking, moving };
};

/* ------------------------------------------------ rua, vizinhos e lote */
const Street: React.FC = () => (
  <group>
    <mesh geometry={UNIT_BOX} material={ASPH} position={[0, -0.06, 32]} scale={[70, 0.12, 9]} receiveShadow />
    <mesh geometry={UNIT_BOX} material={SIDEW} position={[0, 0.06, 26.5]} scale={[70, 0.18, 3.4]} receiveShadow />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <mesh key={i} geometry={UNIT_BOX} position={[-25 + i * 10, 0.16, 32]} scale={[1.6, 0.03, 0.18]}>
        <meshStandardMaterial color="#e8e4d8" />
      </mesh>
    ))}
    {/* vizinhos geminados */}
    <mesh geometry={UNIT_BOX} material={PLASTER} position={[-5.6, 2.7, 15]} scale={[5.8, 5.4, 18]} castShadow receiveShadow />
    <mesh geometry={UNIT_BOX} material={mat("#8a4a3a")} position={[-5.6, 5.55, 15]} scale={[6.1, 0.3, 18.4]} castShadow />
    <mesh geometry={UNIT_BOX} material={PLASTER} position={[5.6, 2.4, 15]} scale={[5.8, 4.8, 18]} castShadow receiveShadow />
    <mesh geometry={UNIT_BOX} material={mat("#6a6a72")} position={[5.6, 4.95, 15]} scale={[6.1, 0.26, 18.4]} castShadow />
    {[0, 1, 2].map((i) => (
      <mesh key={i} geometry={UNIT_BOX} material={GLASSW} position={[-8.55, 1.6 + (i % 2) * 2.2, 10 + i * 4]} scale={[0.1, 1.1, 1.3]} />
    ))}
    {[0, 1, 2].map((i) => (
      <mesh key={i} geometry={UNIT_BOX} material={GLASSW} position={[8.55, 1.5 + (i % 2) * 2, 10 + i * 4]} scale={[0.1, 1, 1.2]} />
    ))}
    {/* quarteirão ao fundo */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const h = 3.5 + rand(`q${i}`) * 5;
      return <mesh key={i} geometry={UNIT_BOX} material={mat(i % 2 ? "#d8cfbc" : "#c9bfa8")} position={[-24 + i * 7 + rand(`w${i}`) * 2, h / 2, -8 - rand(`z${i}`) * 8]} scale={[4.5, h, 6]} castShadow />;
    })}
  </group>
);

const LotGround: React.FC<{ dug?: number }> = ({ dug = 0 }) => (
  <group>
    <mesh geometry={UNIT_BOX} material={SOILC} position={[0, -0.15, 12.5]} scale={[5, 0.3, 25]} receiveShadow />
    {dug > 0.02 ? (
      <mesh geometry={UNIT_BOX} material={mat("#6a4c30")} position={[0, -0.9 * dug, 14.5]} scale={[4.6, 1.8 * dug, 15]} />
    ) : null}
  </group>
);

/** Tapume de obra com portão (some na entrega). */
const Tapume: React.FC<{ t: number }> = ({ t }) => {
  const panels: Instance[] = [];
  const n = 12;
  for (let i = 0; i < n; i++) {
    if (i / n > t) break;
    const z = 1 + (i * 24) / (n - 1);
    panels.push({ p: [-2.55, 1.1, z], s: [0.08, 2.2, 2.0], r: [0, 0, 0], c: i % 2 ? "#7d8896" : "#8b96a4" });
    panels.push({ p: [2.55, 1.1, z], s: [0.08, 2.2, 2.0], r: [0, 0, 0], c: i % 2 ? "#8b96a4" : "#7d8896" });
  }
  if (t > 0.5) {
    // portão de 2 m aberto no meio: a rua (e os caminhões) aparece através do tapume
    panels.push({ p: [-1.75, 1.1, 24.9], s: [1.5, 2.2, 0.08], r: [0, 0, 0], c: "#7d8896" });
    panels.push({ p: [1.75, 1.1, 24.9], s: [1.5, 2.2, 0.08], r: [0, 0, 0], c: "#8b96a4" });
  }
  return <Box items={panels} />;
};

/** Gabarito de madeira: ponteletes, tábuas e linhas definindo as paredes. */
const Gabarito: React.FC<{ t: number }> = ({ t }) => {
  const items: Instance[] = [];
  const corners: [number, number][] = [[-2.5, 7], [2.5, 7], [-2.5, 22], [2.5, 22], [0, 7], [0, 22], [-2.5, 14.5], [2.5, 14.5]];
  corners.forEach(([x, z], i) => {
    if (i / 8 > t * 1.6) return;
    items.push({ p: [x, 0.45, z], s: [0.09, 0.9, 0.09], r: [0, 0, 0], c: "#a4763e" });
  });
  if (t > 0.45) {
    items.push({ p: [0, 0.86, 7], s: [5.4, 0.12, 0.14], r: [0, 0, 0], c: "#c89a58" });
    items.push({ p: [0, 0.86, 22], s: [5.4, 0.12, 0.14], r: [0, 0, 0], c: "#c89a58" });
    items.push({ p: [-2.5, 0.86, 14.5], s: [0.14, 0.12, 15.4], r: [0, 0, 0], c: "#c89a58" });
    items.push({ p: [2.5, 0.86, 14.5], s: [0.14, 0.12, 15.4], r: [0, 0, 0], c: "#c89a58" });
  }
  if (t > 0.8) {
    items.push({ p: [0, 0.94, 14.5], s: [0.02, 0.02, 15], r: [0, 0, 0], c: "#f2ead8" });
    items.push({ p: [-1.7, 0.94, 14.5], s: [0.02, 0.02, 15], r: [0, 0, 0], c: "#f2ead8" });
    items.push({ p: [1.7, 0.94, 14.5], s: [0.02, 0.02, 15], r: [0, 0, 0], c: "#f2ead8" });
    items.push({ p: [0, 0.94, 9], s: [5, 0.02, 0.02], r: [0, 0, 0], c: "#f2ead8" });
    items.push({ p: [0, 0.94, 20], s: [5, 0.02, 0.02], r: [0, 0, 0], c: "#f2ead8" });
  }
  return <Box items={items} />;
};

/* ------------------------------------------------ máquinas e caminhões */
/** Retroescavadeira pequena: esteiras, cabine e braço com ciclo cavar->erguer->descarregar. */
const Retro: React.FC<{ frame: number; on: number }> = ({ frame, on }) => {
  const c = (frame % 180) / 180;
  const reach = c < 0.3 ? c / 0.3 : c < 0.5 ? 1 : c < 0.75 ? 1 - (c - 0.5) / 0.25 : 0;
  const curl = c < 0.3 ? 0.3 : c < 0.5 ? 0.3 + ((c - 0.3) / 0.2) * 0.9 : c < 0.75 ? 1.2 : 1.2 - ((c - 0.75) / 0.25) * 0.9;
  const boom = -0.5 - reach * 0.35 + (c >= 0.5 && c < 0.75 ? -0.5 : 0);
  return (
    <group position={[1.6, 0, 17.5]} rotation={[0, -0.5, 0]} scale={on}>
      <mesh geometry={UNIT_BOX} material={mat("#3a3a3e")} position={[-0.55, 0.35, 0]} scale={[0.5, 0.5, 2.6]} castShadow />
      <mesh geometry={UNIT_BOX} material={mat("#3a3a3e")} position={[0.55, 0.35, 0]} scale={[0.5, 0.5, 2.6]} castShadow />
      <mesh geometry={UNIT_BOX} material={mat("#d8a020")} position={[0, 0.85, -0.5]} scale={[1.5, 0.7, 1.6]} castShadow />
      <mesh geometry={UNIT_BOX} material={mat("#bcd8e2")} position={[0, 1.5, -0.4]} scale={[1.2, 0.7, 1.1]} />
      <group position={[0, 1.1, 0.7]} rotation={[boom, 0, 0]}>
        <mesh geometry={UNIT_BOX} material={mat("#d8a020")} position={[0, 0.5, 0.9]} rotation={[0.7, 0, 0]} scale={[0.28, 2.2, 0.28]} castShadow />
        <group position={[0, 1.35, 1.75]} rotation={[curl, 0, 0]}>
          <mesh geometry={UNIT_BOX} material={mat("#c89018")} position={[0, -0.1, 0.7]} rotation={[0.9, 0, 0]} scale={[0.22, 1.6, 0.22]} castShadow />
          <mesh geometry={UNIT_BOX} material={mat("#5a5a5e")} position={[0, -0.35, 1.35]} scale={[0.7, 0.5, 0.6]} castShadow />
        </group>
      </group>
    </group>
  );
};

/** Caminhão genérico na rua (entra/sai por x). kind: cacamba | betoneira | mudanca. */
const Truck: React.FC<{ x: number; kind: "cacamba" | "betoneira" | "mudanca"; frame?: number; tilt?: number }> = ({ x, kind, frame = 0, tilt = 0 }) => (
  <group position={[x, 0.15, kind === "betoneira" ? 27.6 : 26.8]} rotation={[0, Math.PI / 2, 0]}>
    <mesh geometry={UNIT_BOX} material={mat("#2e3238")} position={[0, 0.55, 0]} scale={[5.6, 0.35, 2.2]} castShadow />
    {[-1.9, -1.2, 1.4, 2.1].map((z, i) => (
      <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#1a1a1c")} position={[z, 0.42, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.42, 2.3, 0.42]} />
    ))}
    <mesh geometry={UNIT_BOX} material={mat(kind === "mudanca" ? "#e8e2d2" : "#c8452a")} position={[-2.6, 1.5, 0]} scale={[1.5, 1.7, 2.1]} castShadow />
    <mesh geometry={UNIT_BOX} material={mat("#bcd8e2")} position={[-3.0, 1.7, 0]} scale={[0.5, 0.7, 1.7]} />
    {kind === "cacamba" ? (
      <group position={[0.9, 0.75, 0]} rotation={[0, 0, tilt]}>
        <mesh geometry={UNIT_BOX} material={mat("#d8a020")} position={[0, 0.6, 0]} scale={[3.4, 1.0, 2.0]} castShadow />
        {tilt > 0.1 ? <mesh geometry={UNIT_CONE} material={SOILC} position={[1.9, -0.2, 0]} rotation={[0, 0, -1.2]} scale={[0.5, 1.2, 0.5]} /> : null}
      </group>
    ) : null}
    {kind === "betoneira" ? (
      <group position={[0.8, 1.5, 0]}>
        <mesh geometry={UNIT_CYLINDER} material={mat("#e4e0d4")} position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2 + 0.18]} scale={[0.95, 3.2, 0.95]} castShadow />
        <mesh geometry={UNIT_CYLINDER} material={mat("#c8452a")} position={[0, 0, 0]} rotation={[frame * 0.12, Math.PI / 2 + 0.18, 0]} scale={[0.98, 1.1, 0.98]} />
        <mesh geometry={UNIT_BOX} material={mat("#9aa0a6")} position={[2.1, -0.5, 0]} rotation={[0, 0, 0.7]} scale={[1.8, 0.12, 0.7]} castShadow />
      </group>
    ) : null}
    {kind === "mudanca" ? (
      <group position={[0.8, 1.6, 0]}>
        <mesh geometry={UNIT_BOX} material={mat("#e8e2d2")} position={[0, 0, 0]} scale={[3.6, 1.9, 2.1]} castShadow />
        <mesh geometry={UNIT_BOX} material={mat("#3a6a8a")} position={[0, 0.2, 1.06]} scale={[3.0, 0.5, 0.05]} />
        <mesh geometry={UNIT_BOX} material={mat("#2e3238")} position={[1.85, -0.4, 0]} rotation={[0, 0, 1.35]} scale={[1.4, 0.08, 1.6]} />
      </group>
    ) : null}
  </group>
);

/* ------------------------------------------------ fundação */
const SAPATAS: [number, number][] = [[-1.7, 9], [1.7, 9], [-1.7, 14.5], [1.7, 14.5], [-1.7, 20], [1.7, 20]];
const Fundacao: React.FC<{ rebar: number; conc: number }> = ({ rebar, conc }) => {
  const items: Instance[] = [];
  SAPATAS.forEach(([x, z], i) => {
    const r = clamp(rebar * 6 - i, 0, 1);
    if (r > 0.05) {
      for (const [dx, dz] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]] as const)
        items.push({ p: [x + dx, -1.6 + r * 1.1, z + dz], s: [0.06, 2.2 * r, 0.06], r: [0, 0, 0], c: "#6a4a3a" });
      for (const yy of [0.3, 0.7] as const)
        if (r > yy) items.push({ p: [x, -1.6 + yy * 2.2, z], s: [0.95, 0.05, 0.95], r: [0, 0, 0], c: "#7a5a4a" });
    }
    const cN = clamp(conc * 7 - i, 0, 1);
    if (cN > 0.02) {
      items.push({ p: [x, -1.7 + cN * 0.35, z], s: [1.3, 0.7 * cN, 1.3], r: [0, 0, 0], c: "#c9c4b8" });
      if (cN < 0.95) for (const [sx, sz] of [[-0.72, 0], [0.72, 0], [0, -0.72], [0, 0.72]] as const)
        items.push({ p: [x + sx, -1.2, z + sz], s: [sx ? 0.06 : 1.5, 0.9, sz ? 0.06 : 1.5], r: [0, 0, 0], c: "#a4763e" });
    }
  });
  const bN = clamp(conc * 3 - 1.6, 0, 1);
  if (bN > 0.02) {
    items.push({ p: [-1.7, -0.25, 14.5], s: [0.35, 0.5, 15 * bN], r: [0, 0, 0], c: "#c9c4b8" });
    items.push({ p: [1.7, -0.25, 14.5], s: [0.35, 0.5, 15 * bN], r: [0, 0, 0], c: "#c9c4b8" });
    items.push({ p: [0, -0.25, 9], s: [3.4 * bN, 0.5, 0.35], r: [0, 0, 0], c: "#c9c4b8" });
    items.push({ p: [0, -0.25, 20], s: [3.4 * bN, 0.5, 0.35], r: [0, 0, 0], c: "#c9c4b8" });
  }
  return <Box items={items} />;
};

/* ------------------------------------------------ paredes / lajes / esquadrias */
const H1 = 2.9;
const H2 = 5.8;
/** Paredes de bloco sobem com `wall`; vãos rebaixados; fiada escalonada no topo. */
const Paredes: React.FC<{ wall: number }> = ({ wall }) => {
  const h = wall * H2;
  if (h <= 0.05) return null;
  const items: Instance[] = [];
  const seg = (x: number, z: number, sx: number, sz: number) => items.push({ p: [x, h / 2, z], s: [sx, h, sz], r: [0, 0, 0], c: "#c07a5a" });
  seg(0, 22, 5, 0.3);
  seg(0, 7, 5, 0.3);
  seg(-2.35, 14.5, 0.3, 15);
  seg(2.35, 14.5, 0.3, 15);
  seg(0, 14.5, 0.25, 15); // parede de dentro (corredor)
  // fiada escalonada no topo (obra viva)
  if (wall < 0.99) for (let i = 0; i < 6; i++) {
    const x = -2 + i * 0.8;
    items.push({ p: [x, h + 0.1, 22], s: [0.4, 0.2, 0.3], r: [0, 0, 0], c: "#c07a5a" });
    if (i % 2) items.push({ p: [x + 0.4, h + 0.1, 7], s: [0.4, 0.2, 0.3], r: [0, 0, 0], c: "#c07a5a" });
  }
  return (
    <group>
      <Instanced items={items} geometry={UNIT_BOX} material={BLOCK} color={null} />
      {/* vãos rebaixados (portas/janelas) */}
      {h > 2.2 ? <mesh geometry={UNIT_BOX} material={mat("#4a4038")} position={[-1.1, 1.05, 22]} scale={[1.0, 2.1, 0.36]} /> : null}
      {h > 2.3 ? <mesh geometry={UNIT_BOX} material={mat("#4a4038")} position={[1.1, 1.6, 22]} scale={[1.4, 1.2, 0.36]} /> : null}
      {h > 5.2 ? (
        <>
          <mesh geometry={UNIT_BOX} material={mat("#4a4038")} position={[-1.3, 4.5, 22]} scale={[1.2, 1.2, 0.36]} />
          <mesh geometry={UNIT_BOX} material={mat("#4a4038")} position={[1.3, 4.5, 22]} scale={[1.2, 1.2, 0.36]} />
          <mesh geometry={UNIT_BOX} material={mat("#4a4038")} position={[0, 4.5, 7]} scale={[1.6, 1.2, 0.36]} />
        </>
      ) : null}
    </group>
  );
};

const Laje1: React.FC = () => (
  <mesh geometry={UNIT_BOX} material={CONC} position={[0, H1 + 0.1, 14.5]} scale={[5, 0.22, 15]} castShadow receiveShadow />
);

/** Pilares+vigas do 2º pavimento (shore) e placas da laje de cobertura (slab). */
const Laje2: React.FC<{ shore: number; slab: number }> = ({ shore, slab }) => {
  const items: Instance[] = [];
  const ph = H1 + 0.2 + shore * (H2 - H1 - 0.2);
  if (shore > 0.02) for (const [x, z] of [[-2.3, 7.4], [2.3, 7.4], [-2.3, 21.6], [2.3, 21.6], [-2.3, 14.5], [2.3, 14.5]] as const)
    items.push({ p: [x, (H1 + 0.2 + ph) / 2, z], s: [0.24, ph - H1 - 0.2, 0.4], r: [0, 0, 0], c: "#c9c4b8" });
  if (shore > 0.85) {
    items.push({ p: [0, H2 + 0.12, 7.3], s: [5, 0.34, 0.4], r: [0, 0, 0], c: "#c9c4b8" });
    items.push({ p: [0, H2 + 0.12, 21.7], s: [5, 0.34, 0.4], r: [0, 0, 0], c: "#c9c4b8" });
    items.push({ p: [-2.3, H2 + 0.12, 14.5], s: [0.4, 0.34, 15], r: [0, 0, 0], c: "#c9c4b8" });
    items.push({ p: [2.3, H2 + 0.12, 14.5], s: [0.4, 0.34, 15], r: [0, 0, 0], c: "#c9c4b8" });
  }
  // escoramento: floresta de ponteiros sob a laje
  if (shore > 0.3 && slab < 0.98) for (let i = 0; i < 5; i++) for (const x of [-1.4, 0, 1.4] as const)
    items.push({ p: [x, (H1 + 0.3 + H2) / 2, 8.5 + i * 3], s: [0.09, H2 - H1 - 0.3, 0.09], r: [0, 0, 0], c: "#a4763e" });
  // placas pré-moldadas assentando uma a uma
  for (let i = 0; i < 5; i++) {
    const pN = clamp(slab * 6 - i, 0, 1);
    if (pN > 0.5) items.push({ p: [0, H2 + 0.3, 8.5 + i * 3], s: [4.6, 0.16, 2.9], r: [0, 0, 0], c: "#d5d0c2" });
  }
  if (slab > 0.9) items.push({ p: [0, H2 + 0.46, 14.5], s: [5, 0.12, 15], r: [0, 0, 0], c: "#c9c4b8" });
  return <Box items={items} />;
};

const Cobertura: React.FC<{ roof: number; win: number }> = ({ roof, win }) => {
  const items: Instance[] = [];
  if (roof > 0.02) {
    const ph = roof * 0.7;
    items.push({ p: [0, H2 + 0.5 + ph / 2, 21.85], s: [5, ph, 0.25], r: [0, 0, 0], c: "#e6dfcf" });
    items.push({ p: [0, H2 + 0.5 + ph / 2, 7.15], s: [5, ph, 0.25], r: [0, 0, 0], c: "#e6dfcf" });
    items.push({ p: [-2.4, H2 + 0.5 + ph / 2, 14.5], s: [0.25, ph, 15], r: [0, 0, 0], c: "#e6dfcf" });
    items.push({ p: [2.4, H2 + 0.5 + ph / 2, 14.5], s: [0.25, ph, 15], r: [0, 0, 0], c: "#e6dfcf" });
  }
  if (roof > 0.5) items.push({ p: [0, H2 + 0.56, 14.5], s: [4.6 * clamp((roof - 0.5) * 2, 0, 1), 0.05, 14.6 * clamp((roof - 0.5) * 2, 0, 1)], r: [0, 0, 0], c: "#3a3a3e" });
  // esquadrias: caixilho + vidro por vão
  const winN = win;
  const vao = (x: number, y: number, z: number, w: number, h: number, horiz: boolean, k: number) => {
    const tN = clamp(winN * 7 - k, 0, 1);
    if (tN <= 0.05) return;
    const sx = horiz ? w : 0.16;
    const sz = horiz ? 0.16 : w;
    items.push({ p: horiz ? [x, y, z - 0.02] : [x - w / 2 + 0.08, y, z], s: horiz ? [sx * tN, 0.1, sz] : [0.16, h * tN, sz], r: [0, 0, 0], c: "#f2f0ea" });
    items.push({ p: horiz ? [x, y + h, z - 0.02] : [x + w / 2 - 0.08, y, z], s: horiz ? [sx * tN, 0.1, sz] : [0.16, h * tN, sz], r: [0, 0, 0], c: "#f2f0ea" });
    items.push({ p: horiz ? [x - w / 2 + 0.05, y + h / 2, z] : [x, y - h / 2 + 0.05, z], s: horiz ? [0.1, h, sz] : [w, 0.1, sz], r: [0, 0, 0], c: "#f2f0ea" });
    items.push({ p: horiz ? [x + w / 2 - 0.05, y + h / 2, z] : [x, y + h / 2 - 0.05, z], s: horiz ? [0.1, h, sz] : [w, 0.1, sz], r: [0, 0, 0], c: "#f2f0ea" });
    if (tN > 0.7) items.push({ p: [x, y + h / 2, z], s: horiz ? [w - 0.15, h - 0.15, 0.06] : [w - 0.15, h - 0.15, 0.06], r: [0, 0, 0], c: "#bcd8e2" });
  };
  vao(1.1, 1.6, 22.25, 1.4, 1.2, true, 0);
  vao(-1.3, 4.5, 22.25, 1.2, 1.2, true, 1);
  vao(1.3, 4.5, 22.25, 1.2, 1.2, true, 2);
  vao(0, 4.5, 7, 1.6, 1.2, true, 3);
  vao(-1.2, 4.5, 7, 1.2, 1.2, true, 4);
  return (
    <group>
      <Box items={items} />
      {win > 0.6 ? (
        <mesh geometry={UNIT_BOX} material={mat("#5a3a2a")} position={[-1.1, 1.05, 22.24]} scale={[0.95 * clamp((win - 0.6) * 2.5, 0, 1), 2.05, 0.16]} castShadow />
      ) : null}
    </group>
  );
};

/** Reboco/pintura subindo em faixas por cima do bloco. */
const Acabamento: React.FC<{ fin: number }> = ({ fin }) => {
  if (fin <= 0.02) return null;
  const h = fin * (H2 + 0.9);
  const items: Instance[] = [
    { p: [0, h / 2, 22.19], s: [5.04, h, 0.06], r: [0, 0, 0], c: "#efe9dc" },
    { p: [0, h / 2, 6.81], s: [5.04, h, 0.06], r: [0, 0, 0], c: "#e9e2d2" },
    { p: [-2.53, h / 2, 14.5], s: [0.06, h, 15.04], r: [0, 0, 0], c: "#e9e2d2" },
    { p: [2.53, h / 2, 14.5], s: [0.06, h, 15.04], r: [0, 0, 0], c: "#efe9dc" },
  ];
  return <Instanced items={items} geometry={UNIT_BOX} material={PAINT} color={null} />;
};

/* ------------------------------------------------ cena 1 · terreno */
export const Etapa1: React.FC = () => {
  const frame = useGFrame(0);
  const fence = clamp(trackC("fence.t", frame, 0), 0, 1);
  const gab = clamp(trackC("gab.t", frame, 0), 0, 1);
  const g1 = stopGo(frame + 20, 150, 3);
  const g2 = stopGo(frame, 120, 2);
  return (
    <group>
      <Street />
      <LotGround />
      <Tapume t={fence} />
      <Gabarito t={gab} />
      {(() => {
        const g = stopGo(frame, 170, 3);
        return <Walker pts={[[-4.5, 0.18, 26], [0, 0.18, 24.5], [3.5, 0.18, 26]]} u={g.u} color="#38507a" mode={g.walking ? "walk" : "photo"} ph={0.3} moving={g.moving} rate={0.85} skin="#9c6b3a" />;
      })()}
      <group position={[-3.6, 0.18, 25.2]}>
        {[0, 2.1, 4.2].map((a, i) => (
          <mesh key={i} geometry={UNIT_CYLINDER} material={mat("#6a4a2f")} position={[Math.sin(a) * 0.28, 0.55, Math.cos(a) * 0.28]} rotation={[Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22]} scale={[0.05, 1.2, 0.05]} />
        ))}
        <mesh geometry={UNIT_BOX} material={mat("#e8a13a")} position={[0, 1.2, 0]} scale={[0.34, 0.26, 0.34]} castShadow />
      </group>
      <Walker pts={[[-1.8, 0.16, 23], [1.8, 0.16, 22.4]]} u={shuttle01(frame / 200)} color="#e8a13a" mode="carry" ph={0.5} moving={1} rate={0.8} skin="#8a5a30" />
      <Walker pts={[[2.2, 0.16, 8], [2.2, 0.16, 21]]} u={g2.u} color="#3a6a5a" mode="walk" ph={0.7} moving={1} rate={0.9} skin="#c98d5a" />
      {g1.walking ? null : null}
    </group>
  );
};

/* ------------------------------------------------ cena 2 · escavação */
export const Etapa2: React.FC = () => {
  const frame = useGFrame(1);
  const dig = clamp(trackC("dig.t", frame, 0), 0, 1);
  const visit = shuttle01(frame / 260);
  const truckX = -30 + visit * 30;
  const pile = Math.max(0, Math.sin(dig * Math.PI)) * 1.1;
  return (
    <group>
      <Street />
      <LotGround dug={dig} />
      <Tapume t={1} />
      <Gabarito t={1} />
      <Retro frame={frame} on={1} />
      {pile > 0.05 ? <mesh geometry={UNIT_CONE} material={SOILC} position={[-1.5, pile / 2, 23.2]} scale={[1.5, pile, 1.2]} castShadow /> : null}
      <Truck x={truckX} kind="cacamba" tilt={visit > 0.85 ? (visit - 0.85) * 2 : 0} />
      {(() => {
        const g = stopGo(frame, 130, 3);
        return <Walker pts={[[-1.5, 0.0, 23.5], [0.5, -0.4 * dig, 18], [1.5, -0.4 * dig, 12]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.2} moving={g.moving} rate={0.9} skin="#8a5a30" />;
      })()}
      <Walker pts={[[3.4, 0.18, 26], [-3.4, 0.18, 26.4]]} u={shuttle01(frame / 300 + 0.4)} color="#7a3850" mode="walk" ph={0.6} moving={1} rate={0.95} skin="#c98d5a" />
    </group>
  );
};

/* ------------------------------------------------ cena 3 · fundação */
export const Etapa3: React.FC = () => {
  const frame = useGFrame(2);
  const rebar = clamp(trackC("rebar.t", frame, 0), 0, 1);
  const conc = clamp(trackC("conc.t", frame, 0), 0, 1);
  const pour = conc > 0.15 && conc < 0.95;
  return (
    <group>
      <Street />
      <LotGround dug={1} />
      <Tapume t={1} />
      <Fundacao rebar={rebar} conc={conc} />
      <Truck x={0.6} kind="betoneira" frame={pour ? frame : 0} />
      {pour ? (
        <>
          <mesh geometry={UNIT_CYLINDER} material={mat("#5a5f64")} position={[-1.2, 0.5, 24]} rotation={[1.2, 0, 0]} scale={[0.09, 3.4, 0.09]} />
          <mesh geometry={UNIT_CYLINDER} material={mat("#5a5f64")} position={[-1.5, 0.2, 21.5]} rotation={[1.35, 0, 0.2]} scale={[0.09, 3.0, 0.09]} />
          {[0, 1, 2].map((i) => {
            const u = (frame / 26 + i / 3) % 1;
            return <mesh key={i} geometry={UNIT_BOX} material={CONC} position={[-1.7, 0.6 - u * 2.2, 20 - u * 1.5]} scale={[0.22, 0.22, 0.22]} />;
          })}
        </>
      ) : null}
      {(() => {
        const g = stopGo(frame, 120, 3);
        return <Walker pts={[[-1.7, -1.1, 9], [-1.7, -1.1, 14.5], [1.7, -1.1, 20]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.2} moving={g.moving} rate={0.8} skin="#8a5a30" />;
      })()}
      {(() => {
        const g = stopGo(frame + 60, 140, 3);
        return <Walker pts={[[1.7, -1.1, 9], [1.7, -1.1, 14.5], [-1.7, -1.1, 20]]} u={g.u} color="#3a6a5a" mode={g.walking ? "walk" : "hammer"} ph={0.7} moving={g.moving} rate={0.75} skin="#c98d5a" />;
      })()}
      <Walker pts={[[-2.0, 0.15, 24.5], [-1.4, 0.0, 20.5]]} u={shuttle01(frame / 170)} color="#38507a" mode="carry" ph={0.4} moving={1} rate={0.85} skin="#9c6b3a" />
    </group>
  );
};

/* ------------------------------------------------ cena 4 · alvenaria */
export const Etapa4: React.FC = () => {
  const frame = useGFrame(3);
  const wall = clamp(trackC("wall.t", frame, 0), 0, 1);
  const h = wall * H2;
  const lift = (frame % 200) / 200;
  return (
    <group>
      <Street />
      <LotGround dug={1} />
      <Fundacao rebar={1} conc={1} />
      <Paredes wall={wall} />
      {wall > 0.5 ? <Laje1 /> : null}
      {/* andaime frontal em 2 niveis */}
      {wall > 0.35 ? (
        <group>
          {[-2.2, 0, 2.2].map((x, i) => (
            <mesh key={i} geometry={UNIT_CYLINDER} material={STEELM} position={[x, Math.min(h, H2) / 2 + 0.2, 23.1]} scale={[0.05, Math.min(h, H2) + 0.6, 0.05]} />
          ))}
          <mesh geometry={UNIT_BOX} material={WOOD} position={[0, Math.min(1.6, h), 23.1]} scale={[4.8, 0.08, 0.7]} castShadow />
          {h > 3.4 ? <mesh geometry={UNIT_BOX} material={WOOD} position={[0, Math.min(4.4, h), 23.1]} scale={[4.8, 0.08, 0.7]} castShadow /> : null}
        </group>
      ) : null}
      {/* gincha: mastro + pallet de blocos subindo */}
      <group position={[2.9, 0, 23.6]}>
        <mesh geometry={UNIT_CYLINDER} material={STEELM} position={[0, 3.4, 0]} scale={[0.07, 6.8, 0.07]} castShadow />
        <mesh geometry={UNIT_BOX} material={STEELM} position={[0, 6.7, 0.5]} scale={[0.1, 0.1, 1.2]} />
        <mesh geometry={UNIT_CYLINDER} material={mat("#44484c")} position={[0, 6.6, 0.9]} rotation={[0, 0, Math.PI / 2]} scale={[0.12, 0.3, 0.12]} />
        <mesh geometry={UNIT_CYLINDER} material={mat("#44484c")} position={[0, 6.6 - lift * 5.4, 0.9]} scale={[0.02, 5.4 * lift + 0.2, 0.02]} />
        <group position={[0, 6.3 - lift * 5.4, 0.9]}>
          <mesh geometry={UNIT_BOX} material={WOOD} position={[0, 0, 0]} scale={[0.9, 0.08, 0.7]} castShadow />
          <mesh geometry={UNIT_BOX} material={BLOCK} position={[0, 0.24, 0]} scale={[0.8, 0.4, 0.6]} castShadow />
        </group>
      </group>
      {/* pedreiro sobe com a fiada; servente vai-e-vem com blocos */}
      {(() => {
        const g = stopGo(frame, 110, 3);
        return <Walker pts={[[-1.6, h + 0.05, 22.6], [0, h + 0.05, 22.6], [1.6, h + 0.05, 22.6]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.2} moving={g.moving} rate={0.75} skin="#8a5a30" />;
      })()}
      {(() => {
        const g = stopGo(frame + 55, 130, 3);
        return <Walker pts={[[1.6, Math.min(h, H1) + 0.05, 7.4], [0, Math.min(h, H1) + 0.05, 7.4], [-1.6, Math.min(h, H1) + 0.05, 7.4]]} u={g.u} color="#3a6a5a" mode={g.walking ? "walk" : "hammer"} ph={0.7} moving={g.moving} rate={0.7} skin="#c98d5a" />;
      })()}
      <Walker pts={[[2.6, 0.15, 23.5], [-1.5, 0.15, 22.6]]} u={shuttle01(frame / 160)} color="#38507a" mode="carry" ph={0.5} moving={1} rate={0.9} skin="#9c6b3a" />
      {/* carrinho de mão parado-com-propósito: servente empurrando */}
      <mesh geometry={UNIT_BOX} material={mat("#7a8086")} position={[-1.5 + shuttle01(frame / 160) * 4.1, 0.45, 22.9]} scale={[0.5, 0.35, 0.4]} castShadow />
    </group>
  );
};

/* ------------------------------------------------ cena 5 · laje */
export const Etapa5: React.FC = () => {
  const frame = useGFrame(4);
  const shore = clamp(trackC("shore.t", frame, 0), 0, 1);
  const slab = clamp(trackC("slab.t", frame, 0), 0, 1);
  const pour = slab > 0.55 && slab < 0.98;
  return (
    <group>
      <Street />
      <LotGround dug={1} />
      <Fundacao rebar={1} conc={1} />
      <Paredes wall={1} />
      <Laje1 />
      <Laje2 shore={shore} slab={slab} />
      {pour ? <Truck x={-3} kind="betoneira" frame={frame} /> : null}
      {pour ? (
        <mesh geometry={UNIT_CYLINDER} material={mat("#c8452a")} position={[0, H2 + 1.6, 18]} rotation={[1.1, 0, 0.3]} scale={[0.08, 6.5, 0.08]} />
      ) : null}
      {(() => {
        const g = stopGo(frame, 120, 3);
        return <Walker pts={[[-1.5, H2 + 0.5, 10], [0, H2 + 0.5, 14.5], [1.5, H2 + 0.5, 19]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.3} moving={g.moving} rate={0.7} skin="#8a5a30" />;
      })()}
      {(() => {
        const g = stopGo(frame + 65, 140, 2);
        return <Walker pts={[[1.6, H2 + 0.5, 21], [-1.6, H2 + 0.5, 21]]} u={g.u} color="#3a6a5a" mode={g.walking ? "walk" : "photo"} ph={0.6} moving={g.moving} rate={0.75} skin="#c98d5a" />;
      })()}
      <Walker pts={[[-2.0, 0.15, 24], [2.0, 0.15, 23.4]]} u={shuttle01(frame / 190)} color="#38507a" mode="carry" ph={0.4} moving={1} rate={0.85} skin="#9c6b3a" />
    </group>
  );
};

/* ------------------------------------------------ cena 6 · cobertura e esquadrias */
export const Etapa6: React.FC = () => {
  const frame = useGFrame(5);
  const roof = clamp(trackC("roof.t", frame, 0), 0, 1);
  const win = clamp(trackC("win.t", frame, 0), 0, 1);
  return (
    <group>
      <Street />
      <LotGround dug={1} />
      <Fundacao rebar={1} conc={1} />
      <Paredes wall={1} />
      <Laje1 />
      <Laje2 shore={1} slab={1} />
      <Cobertura roof={roof} win={win} />
      {(() => {
        const g = stopGo(frame, 130, 3);
        return <Walker pts={[[-1.5, H2 + 0.62, 10], [0, H2 + 0.62, 14.5], [1.5, H2 + 0.62, 19]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "hammer"} ph={0.2} moving={g.moving} rate={0.7} skin="#8a5a30" />;
      })()}
      {(() => {
        const g = stopGo(frame + 40, 150, 3);
        return <Walker pts={[[-1.4, 0.15, 23.4], [1.1, 0.15, 23.4], [1.6, 0.15, 23.2]]} u={g.u} color="#3a6a5a" mode={g.walking ? "walk" : "hammer"} ph={0.6} moving={g.moving} rate={0.8} skin="#c98d5a" />;
      })()}
      <mesh geometry={UNIT_CYLINDER} material={STEELM} position={[1.9, 2.2, 23.6]} rotation={[0, 0, 0.12]} scale={[0.05, 4.4, 0.05]} />
      <mesh geometry={UNIT_CYLINDER} material={STEELM} position={[2.2, 2.2, 23.6]} rotation={[0, 0, -0.12]} scale={[0.05, 4.4, 0.05]} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={UNIT_BOX} material={WOOD} position={[2.05, 0.9 + i * 1.1, 23.6]} scale={[0.5, 0.06, 0.12]} />
      ))}
    </group>
  );
};

/* ------------------------------------------------ cena 7 · acabamentos */
export const Etapa7: React.FC = () => {
  const frame = useGFrame(6);
  const fin = clamp(trackC("fin.t", frame, 0), 0, 1);
  return (
    <group>
      <Street />
      <LotGround dug={1} />
      <Fundacao rebar={1} conc={1} />
      <Paredes wall={1} />
      <Laje1 />
      <Laje2 shore={1} slab={1} />
      <Cobertura roof={1} win={1} />
      <Acabamento fin={fin} />
      {/* pintor com rolo na fachada + eletricista na escada */}
      {(() => {
        const g = stopGo(frame, 120, 3);
        return <Walker pts={[[-1.8, 0.15, 22.9], [0, 0.15, 22.9], [1.8, 0.15, 22.9]]} u={g.u} color="#e8e2d2" mode={g.walking ? "walk" : "hammer"} ph={0.3} moving={g.moving} rate={0.7} skin="#8a5a30" />;
      })()}
      {(() => {
        const g = stopGo(frame + 70, 160, 2);
        return <Walker pts={[[2.3, 0.15, 20], [2.3, 0.15, 12]]} u={g.u} color="#38507a" mode={g.walking ? "walk" : "hammer"} ph={0.5} moving={g.moving} rate={0.8} skin="#9c6b3a" />;
      })()}
      <mesh geometry={UNIT_CYLINDER} material={STEELM} position={[-2.1, 2.0, 23.3]} rotation={[0, 0, 0.14]} scale={[0.05, 4.0, 0.05]} />
      <mesh geometry={UNIT_CYLINDER} material={STEELM} position={[-1.8, 2.0, 23.3]} rotation={[0, 0, -0.14]} scale={[0.05, 4.0, 0.05]} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={UNIT_BOX} material={WOOD} position={[-1.95, 0.8 + i * 1.0, 23.3]} scale={[0.45, 0.06, 0.12]} />
      ))}
      <Walker pts={[[-4, 0.18, 26.2], [4, 0.18, 26.6]]} u={shuttle01(frame / 280)} color="#7a3850" mode="walk" ph={0.2} moving={1} rate={0.95} skin="#c98d5a" />
    </group>
  );
};

/* ------------------------------------------------ cena 8 · entrega */
export const Etapa8: React.FC = () => {
  const frame = useGFrame(7);
  const mov = clamp(trackC("mov.t", frame, 0), 0, 1);
  const truckX = -34 + mov * 31;
  return (
    <group>
      <Street />
      <LotGround />
      <Paredes wall={1} />
      <Laje1 />
      <Laje2 shore={1} slab={1} />
      <Cobertura roof={1} win={1} />
      <Acabamento fin={1} />
      {/* jardim frontal + número */}
      <mesh geometry={UNIT_BOX} material={mat("#7aa05a")} position={[0, 0.06, 23.6]} scale={[4.6, 0.12, 2.6]} receiveShadow />
      {[-1.6, 1.6].map((x, i) => (
        <mesh key={i} geometry={UNIT_CONE} material={mat("#4a7a4a")} position={[x, 0.5, 23.4]} scale={[0.4, 0.8, 0.4]} castShadow />
      ))}
      <mesh geometry={UNIT_BOX} material={mat("#3a6a5a")} position={[2.3, 1.5, 22.2]} scale={[0.3, 0.4, 0.06]} />
      <Truck x={truckX} kind="mudanca" />
      {mov > 0.9 ? (
        <>
          {(() => {
            const g = stopGo(frame, 110, 3);
            return <Walker pts={[[-1.2, 0.16, 26.2], [0, 0.16, 24], [-1.1, 0.16, 21.6]]} u={g.u} color="#e8a13a" mode={g.walking ? "walk" : "carry"} ph={0.2} moving={g.walking ? 1 : 0.2} rate={0.85} skin="#8a5a30" />;
          })()}
          {(() => {
            const g = stopGo(frame + 50, 130, 3);
            return <Walker pts={[[-0.6, 0.16, 26.4], [0.6, 0.16, 23.8], [0.4, 0.16, 21.8]]} u={g.u} color="#3a6a5a" mode={g.walking ? "walk" : "carry"} ph={0.6} moving={g.walking ? 1 : 0.2} rate={0.8} skin="#c98d5a" />;
          })()}
          <Walker pts={[[4.5, 0.18, 26.5], [1.5, 0.18, 25]]} u={clamp(frame / 300, 0, 1)} color="#7a3850" mode="walk" ph={0.4} moving={1} rate={0.8} skin="#9c6b3a" />
          <Walker pts={[[-4.5, 0.18, 26.8], [-1.5, 0.18, 25.4]]} u={clamp(frame / 320, 0, 1)} color="#38507a" mode="walk" ph={0.8} moving={1} rate={0.75} skin="#8a5a30" />
          <Walker pts={[[-3, 0.18, 27.4], [2, 0.18, 27.8]]} u={clamp(frame / 340, 0, 1)} color="#d84343" mode="walk" ph={0.1} moving={1} rate={1.3} skin="#c98d5a" />
        </>
      ) : null}
    </group>
  );
};
