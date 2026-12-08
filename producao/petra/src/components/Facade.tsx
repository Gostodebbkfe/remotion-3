import { useMemo } from "react";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import type { Vec3 } from "../utils/animation";

// Fachada rupestre genérica (Tesouro, Túmulos Reais, Mosteiro): releio de pedra recém-cortada sobre a face de um maciço.
// Quadro LOCAL: a fachada está no plano z = 0 e olha para +z; os elementos avançam até ~1,5 m (ficam "recuados" em relação
// aos batentes/galaxé do entorno). Dois pavimentos: ordem inferior (colunas ou pilastras + portal + frontão) e ordem superior
// (tholos entre frontões partidos no Tesouro/Mosteiro; colunata e frontão nos túmulos). `raw` (0–1) é a fração da altura ainda
// coberta pela rocha bruta no entalhe de cima para baixo (só o Tesouro, cena 4): a laje de rocha desce junto com a banqueta
// onde os operários trabalham (Rababeh 2005).
export type FacadeSpec = {
  w: number; // largura (m)
  h: number; // altura total (m) — o topo da urna (ou do ático) bate exatamente aqui
  lowerH: number; // altura do topo da ordem inferior (m)
  cols: number; // colunas da ordem inferior
  tholos?: boolean; // templo circular no centro do pavimento superior
  urn?: boolean; // urna no topo
  pilasters?: boolean; // pilastras em vez de colunas na ordem inferior (Mosteiro)
  upperCols?: boolean; // colunata no pavimento superior (túmulos)
};

const std = (color: string) => new THREE.MeshStandardMaterial({ color, ...MATTE });
const MAT = {
  cut: std(PALETTE.cut),
  cutDark: std(PALETTE.cutDark),
  recess: std(PALETTE.recess),
  cliff: std(PALETTE.cliff),
  cliffDark: std(PALETTE.cliffDark),
  cliffPale: std(PALETTE.cliffPale),
};
const COL_GEO = new THREE.CylinderGeometry(1, 1, 1, 8, 1);
const CONE_GEO = new THREE.ConeGeometry(1, 1, 8, 1);

/** Prisma triangular (frontão) de base w, altura h e profundidade d, centrado. */
const pedimentGeo = (w: number, h: number, d: number) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};

const Box: React.FC<{ p: [number, number, number]; s: [number, number, number]; m: THREE.Material }> = ({ p, s, m }) => (
  <mesh position={p} scale={s} material={m} castShadow receiveShadow>
    <boxGeometry args={[1, 1, 1]} />
  </mesh>
);
const Cyl: React.FC<{ p: [number, number, number]; r: number; h: number; m: THREE.Material; dz?: number }> = ({ p, r, h, m, dz = 1 }) => (
  <mesh position={p} scale={[r, h, r * dz]} material={m} castShadow>
    <primitive object={COL_GEO} attach="geometry" />
  </mesh>
);
const Cone: React.FC<{ p: [number, number, number]; r: number; h: number; m: THREE.Material; dz?: number }> = ({ p, r, h, m, dz = 1 }) => (
  <mesh position={p} scale={[r, h, r * dz]} material={m} castShadow>
    <primitive object={CONE_GEO} attach="geometry" />
  </mesh>
);
const Ped: React.FC<{ p: [number, number, number]; w: number; h: number; d: number; m: THREE.Material; rz?: number }> = ({ p, w, h, d, m, rz = 0 }) => {
  const g = useMemo(() => pedimentGeo(w, h, d), [w, h, d]);
  return (
    <mesh position={p} rotation={[0, 0, rz]} material={m} geometry={g} castShadow />
  );
};

/** Coluna ( pedestal + fuste + capitel ) entre y0 e y1 em (x, z). */
const Column: React.FC<{ x: number; y0: number; y1: number; z: number; r: number }> = ({ x, y0, y1, z, r }) => {
  const ped = 1.1 * (r / 0.75);
  const cap = 0.9 * (r / 0.75);
  const shaft = y1 - y0 - ped - cap;
  return (
    <>
      <Box p={[x, y0 + ped / 2, z]} s={[r * 2.6, ped, r * 2.6]} m={MAT.cutDark} />
      <Cyl p={[x, y0 + ped + shaft / 2, z]} r={r} h={shaft} m={MAT.cut} />
      <Box p={[x, y1 - cap / 2, z]} s={[r * 2.4, cap, r * 2.4]} m={MAT.cutDark} />
    </>
  );
};

export const Facade: React.FC<{ spec: FacadeSpec; position: Vec3; yaw: number; raw?: number; nose?: boolean }> = ({ spec, position, yaw, raw = 0, nose = false }) => {
  const { w, h, lowerH, cols, tholos = false, urn = false, pilasters = false, upperCols = false } = spec;
  const pedLow = useMemo(() => pedimentGeo(w * 0.62, Math.min(3.2, w * 0.12), 1.2), [w]);
  const items: React.ReactNode[] = [];
  // stylobate e ordem inferior
  items.push(<Box key="stb" p={[0, 0.35, 0.7]} s={[w + 1.2, 0.7, 2.6]} m={MAT.cutDark} />);
  const doorW = Math.min(5.2, w / 4.5);
  const xs: number[] = [];
  for (let i = 0; i < cols; i++) xs.push(-w / 2 + 2.2 + (i * (w - 4.4)) / Math.max(1, cols - 1));
  if (pilasters) {
    xs.forEach((x) => items.push(<Box key={`pl${x}`} p={[x, lowerH / 2 - 0.6, 0.6]} s={[1.6, lowerH - 1.2, 1.2]} m={MAT.cut} />));
  } else {
    xs.forEach((x) => items.push(<Column key={`c${x}`} x={x} y0={0.7} y1={lowerH - 1.6} z={0.7} r={0.75} />));
  }
  // portal central (recesso escuro com moldura) e nichos laterais
  items.push(<Box key="doorF" p={[0, 0.7 + 4.6, 0.3]} s={[doorW + 1.4, 9.2, 0.7]} m={MAT.cutDark} />);
  items.push(<Box key="door" p={[0, 0.7 + 4.2, 0.5]} s={[doorW, 8.4, 0.7]} m={MAT.recess} />);
  if (cols >= 4) {
    [-1, 1].forEach((sg) => {
      const x = sg * (w / 4 + 0.6);
      items.push(<Box key={`nic${sg}`} p={[x, 0.7 + 3.4, 0.2]} s={[1.6, 4.6, 0.5]} m={MAT.recess} />);
    });
  }
  // entablature e frontão inferior
  items.push(<Box key="ent" p={[0, lowerH - 0.8, 0.65]} s={[w, 1.6, 1.3]} m={MAT.cut} />);
  items.push(<mesh key="pedLow" position={[0, lowerH, 0.6]} material={MAT.cut} geometry={pedLow} castShadow />);
  const up0 = lowerH + Math.min(3.2, w * 0.12);
  if (tholos) {
    // pavilhões laterais com 2 colunas e frontões partidos; tholos central com anel, cone e urna
    const sideW = Math.max(5, w / 2 - 6.5);
    [-1, 1].forEach((sg) => {
      const cx = sg * (w / 2 - sideW / 2 - 0.8);
      [-1, 1].forEach((k) => items.push(<Column key={`uc${sg}${k}`} x={cx + k * (sideW / 2 - 1.2)} y0={up0 - 0.4} y1={up0 + 7.5} z={0.7} r={0.55} />));
      items.push(<Box key={`ue${sg}`} p={[cx, up0 + 8.1, 0.65]} s={[sideW, 1.2, 1.2]} m={MAT.cut} />);
      items.push(<Ped key={`up${sg}`} p={[cx + sg * 0.6, up0 + 8.7, 0.6]} w={sideW * 0.95} h={2.4} d={1.1} m={MAT.cut} rz={sg * 0.12} />);
    });
    const colH = Math.max(4, h - up0 - 8.5);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      items.push(<Column key={`th${i}`} x={Math.cos(a) * 2.6} y0={up0 - 0.6} y1={up0 - 0.6 + colH} z={0.7 + Math.sin(a) * 0.45} r={0.55} />);
    }
    items.push(<Cyl key="thBase" p={[0, up0 - 0.9, 0.7]} r={3.4} h={0.6} m={MAT.cutDark} dz={0.3} />);
    items.push(<Cyl key="thRing" p={[0, up0 - 0.6 + colH + 0.45, 0.7]} r={3.5} h={0.9} m={MAT.cut} dz={0.3} />);
    const coneH = Math.max(1.6, h - (up0 - 0.6 + colH + 0.9) - (urn ? 3.2 : 0.2));
    items.push(<Cone key="thCone" p={[0, up0 - 0.6 + colH + 0.9 + coneH / 2, 0.7]} r={3.4} h={coneH} m={MAT.cutDark} dz={0.3} />);
    if (urn) {
      const uy = up0 - 0.6 + colH + 0.9 + coneH;
      items.push(<Cyl key="urnA" p={[0, uy + 1.0, 0.7]} r={0.95} h={2.0} m={MAT.cut} dz={0.6} />);
      items.push(<Cone key="urnB" p={[0, uy + 2.6, 0.7]} r={1.1} h={1.2} m={MAT.cut} dz={0.6} />);
    }
  } else {
    // colunata superior + frontão central + ático
    const n = Math.max(2, cols);
    const y1 = up0 + Math.min(7, Math.max(4, h - up0 - 3.5));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 2.4 + (i * (w - 4.8)) / (n - 1);
      if (upperCols) items.push(<Column key={`uc${i}`} x={x} y0={up0 - 0.4} y1={y1} z={0.7} r={0.55} />);
      else items.push(<Box key={`ub${i}`} p={[x, (up0 + y1) / 2, 0.5]} s={[1.4, y1 - up0, 1.0]} m={MAT.cutDark} />);
    }
    items.push(<Box key="uent" p={[0, y1 + 0.6, 0.65]} s={[w, 1.2, 1.2]} m={MAT.cut} />);
    const rest = h - (y1 + 1.2);
    if (rest > 1.5) items.push(<Ped key="uped" p={[0, y1 + 1.2, 0.6]} w={w * 0.5} h={Math.min(rest, 3)} d={1.1} m={MAT.cut} />);
    items.push(<Box key="attic" p={[0, h - 0.5, 0.5]} s={[w, 1.0, 1.0]} m={MAT.cutDark} />);
  }
  // rocha bruta ainda por entalhar (só enquanto raw > 0): a laje desce de cima para baixo, a banqueta acompanha
  const rock = raw > 0.002 ? (
    <>
      <Box p={[0, (h * raw) / 2, 2.8]} s={[w + 2.4, h * raw, 1.2]} m={MAT.cliffDark} />
      <Box p={[0, h * raw + 0.5, 4.0]} s={[w + 2.4, 1.0, 1.6]} m={MAT.cliff} />
    </>
  ) : null;
  // "galoxé" (batentes e parede acima) na cor do paredão, para a fachada ficar recuada na rocha
  const frame = nose ? (
    <>
      <Box p={[-(w / 2 + 1.2), h / 2, 0.8]} s={[2.4, h, 1.6]} m={MAT.cliff} />
      <Box p={[w / 2 + 1.2, h / 2, 0.8]} s={[2.4, h, 1.6]} m={MAT.cliff} />
      <Box p={[0, h + 30, 0.8]} s={[w + 4.8, 60, 1.6]} m={MAT.cliff} />
      <Box p={[0, h + 2, 0.8]} s={[w + 4.8, 2.4, 1.6]} m={MAT.cliffPale} />
    </>
  ) : null;
  return (
    <group position={position} rotation={[0, yaw, 0]}>
      {items}
      {frame}
      {rock}
    </group>
  );
};

export const FACADE_MATS = MAT;
