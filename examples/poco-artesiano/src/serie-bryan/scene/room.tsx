// ————— QUARTO3D REUTILIZÁVEL (serie-bryan/3d-base) —————
// Cenário compacto da série: cama, janela+lua, cortina funcional (lenVar 0..1),
// mesa de cabeceira + luminária âmbar, mesa, prateleira, planta, porta, alfombra.
// Contrato: ROOM w5/d4.4/h2.7 · janela leste x2.5 y[0.95,2.15] z[−0.45,1.25]
// Derived from ep01-3d-v4/bedroom-v4 (testes EP01 aprovados) — não apagar v4.
import { RoundedBox } from "@react-three/drei";
import React from "react";
import { BufferGeometry, Float32BufferAttribute } from "three";

// ————— Quarto v3 — direção LOW POLY 3D animation —————
// Contrato espacial IDÊNTICO à v1/v2 (mesmos pontos de contato e câmeras),
// agora como SET de animação low poly:
//  · geometria chanfrada/facetada em tudo (flatShading), cores chapadas
//  · tapete octogonal, mobília com chanfros, cortina com pregos em zigue-zague
//  · céu e skyline em geometria pura (sem textura pintada)
//  · contraste azul noturno × luzes quentes (luminária de mesa/canto)

export const ROOM = {
  w: 5.0,
  d: 4.4,
  h: 2.7,
  win: { z0: -0.45, z1: 1.25, y0: 0.95, y1: 2.15 },
  rod: { x: 2.42, y: 2.24, z0: -0.55, z1: 1.35 },
  curtainFixedZ: -0.45,
  curtainLenClosed: 1.62,
  gripY: 1.34,
};

// compat API (anim usa as fórmulas da v1)
export const curtainEdgeZ = (lenVar: number): number => ROOM.curtainFixedZ + lenVar;
export const curtainLenAt = (pull: number): number =>
  ROOM.curtainLenClosed - pull * (ROOM.curtainLenClosed - 0.75);

const M = {
  wall: "#20283a",       // azul noturno frio
  wallDark: "#1a2130",
  floor: "#463a2e",      // madeira quente (contraste)
  floorDark: "#3a2f25",
  trim: "#2c3446",
  bedWood: "#544638",
  sheet: "#aab0bc",
  blanket: "#5d6b80",
  pillow: "#c3c8d1",
  curtain: "#aeb6c2",
  rod: "#7d838d",
  door: "#413a32",
  metal: "#9aa0a8",
  rug: "#4a5063",
  rugInner: "#5a6178",
  table: "#4e4237",
  lampShade: "#e8d3a6",
  leaf: "#4d7a55",
  pot: "#8a6a52",
};

const flat = (color: string, rough = 0.92): React.ReactElement => (
  <meshStandardMaterial color={color} roughness={rough} flatShading />
);

export const Room: React.FC = () => {
  const halfW = ROOM.w / 2;
  const halfD = ROOM.d / 2;
  const { z0, z1, y0, y1 } = ROOM.win;
  return (
    <group>
      {/* piso: base + tábuas (linhas faceted) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM.w, ROOM.d]} />
        <meshStandardMaterial color={M.floor} roughness={0.85} flatShading />
      </mesh>
      {[-1.6, -0.8, 0, 0.8, 1.6].map((z) => (
        <mesh key={z} position={[0, 0.004, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[ROOM.w, 0.02]} />
          <meshStandardMaterial color={M.floorDark} roughness={1} flatShading />
        </mesh>
      ))}

      {/* tapete OCTOGONAL (assinatura low poly) */}
      <mesh position={[1.5, 0.012, 1.65]} rotation={[-Math.PI / 2, 0, Math.PI / 8]} receiveShadow>
        <cylinderGeometry args={[1.45, 1.45, 0.024, 8]} />
        <meshStandardMaterial color={M.rug} roughness={1} flatShading />
      </mesh>
      <mesh position={[1.5, 0.026, 1.65]} rotation={[-Math.PI / 2, 0, Math.PI / 8]}>
        <cylinderGeometry args={[1.2, 1.2, 0.014, 8]} />
        <meshStandardMaterial color={M.rugInner} roughness={1} flatShading />
      </mesh>

      {/* paredes */}
      {(
        [
          [[-halfW, ROOM.h / 2, 0], [0, Math.PI / 2, 0], ROOM.d],
          [[0, ROOM.h / 2, -halfD], [0, 0, 0], ROOM.w],
          [[0, ROOM.h / 2, halfD], [0, Math.PI, 0], ROOM.w],
        ] as [number[], number[], number][]
      ).map((b, i) => (
        <mesh key={i} position={b[0] as [number, number, number]} rotation={b[1] as [number, number, number]} receiveShadow>
          <planeGeometry args={[b[2], ROOM.h]} />
          <meshStandardMaterial color={M.wall} roughness={1} side={2} flatShading />
        </mesh>
      ))}
      {/* parede leste com recorte da janela */}
      {(() => {
        const x = halfW;
        const band = (cy: number, cz: number, sw: number, sh: number, key: string) => (
          <mesh key={key} position={[x, cy, cz]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[sw, sh]} />
            <meshStandardMaterial color={M.wall} roughness={1} side={2} flatShading />
          </mesh>
        );
        return (
          <group>
            {band(y0 / 2, 0, ROOM.d, y0, "below")}
            {band((y1 + ROOM.h) / 2, 0, ROOM.d, ROOM.h - y1, "above")}
            {band((y0 + y1) / 2, (z0 - halfD) / 2, z0 + halfD, y1 - y0, "north")}
            {band((y0 + y1) / 2, (z1 + halfD) / 2, halfD - z1, y1 - y0, "south")}
          </group>
        );
      })()}
      {/* teto */}
      <mesh position={[0, ROOM.h, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM.w, ROOM.d]} />
        <meshStandardMaterial color={M.wallDark} roughness={1} flatShading />
      </mesh>

      {/* rodapés */}
      {[[-halfW + 0.02, 0, 0, Math.PI / 2], [0, 0, -halfD + 0.02, 0], [0, 0, halfD - 0.02, Math.PI]].map((b, i) => (
        <mesh key={i} position={[b[0], 0.05, b[2]]} rotation={[0, b[3], 0]} receiveShadow>
          <boxGeometry args={[i === 0 ? ROOM.d : ROOM.w, 0.1, 0.03]} />
          {flat(M.trim)}
        </mesh>
      ))}

      {/* cama (parede oeste) — volumes chanfrados */}
      <group position={[-1.75, 0, 0.78]}>
        <RoundedBox args={[1.24, 0.3, 1.78]} radius={0.03} smoothness={1} position={[0, 0.22, 0]} castShadow receiveShadow>
          {flat(M.bedWood, 0.85)}
        </RoundedBox>
        <RoundedBox args={[1.16, 0.24, 1.7]} radius={0.04} smoothness={1} position={[0, 0.46, 0]} castShadow>
          {flat(M.sheet)}
        </RoundedBox>
        {/* lençol */}
        <RoundedBox args={[1.13, 0.05, 1.66]} radius={0.015} smoothness={1} position={[0, 0.585, 0.02]}>
          {flat("#c7ced8")}
        </RoundedBox>
        {/* edredum com dobra angular */}
        <group position={[0, 0.62, 0.38]}>
          <RoundedBox args={[1.18, 0.1, 0.92]} radius={0.03} smoothness={1} castShadow>
            {flat(M.blanket)}
          </RoundedBox>
          <mesh position={[-0.18, 0.06, -0.08]} rotation={[0, 0.3, 0]}>
            <boxGeometry args={[0.5, 0.06, 0.7]} />
            {flat("#525f73")}
          </mesh>
          <mesh position={[0.3, 0.05, 0.2]} rotation={[0, -0.2, 0]}>
            <boxGeometry args={[0.4, 0.05, 0.45]} />
            {flat("#66758c")}
          </mesh>
        </group>
        {/* travesseiros (blocos inclinados) */}
        <RoundedBox args={[0.78, 0.14, 0.4]} radius={0.035} smoothness={1}
          position={[0, 0.65, -0.6]} rotation={[0, 0.06, 0.04]} castShadow>
          {flat(M.pillow)}
        </RoundedBox>
        <RoundedBox args={[0.5, 0.12, 0.32]} radius={0.03} smoothness={1}
          position={[0.1, 0.69, -0.5]} rotation={[0, -0.1, -0.04]} castShadow>
          {flat("#b6bcc7")}
        </RoundedBox>
        {/* cabeceira */}
        <RoundedBox args={[1.26, 0.72, 0.07]} radius={0.025} smoothness={1} position={[0, 0.62, -0.89]} castShadow>
          {flat(M.bedWood, 0.85)}
        </RoundedBox>
      </group>

      {/* criado-mudo + luminária quente + livro */}
      <group position={[-2.2, 0, -0.35]}>
        <RoundedBox args={[0.42, 0.44, 0.4]} radius={0.02} smoothness={1} position={[0, 0.22, 0]} castShadow>
          {flat(M.table, 0.85)}
        </RoundedBox>
        <mesh position={[0.215, 0.3, 0]} rotation={[0, Math.PI / 2, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.16, 6]} />
          {flat(M.metal, 0.6)}
        </mesh>
        <group position={[-0.07, 0.465, 0.05]} rotation={[0, 0.35, 0]}>
          <RoundedBox args={[0.2, 0.04, 0.26]} radius={0.006} smoothness={1}>
            {flat("#7a5142")}
          </RoundedBox>
          <mesh position={[0.101, 0, 0]}>
            <boxGeometry args={[0.01, 0.034, 0.24]} />
            {flat("#d9d2c2")}
          </mesh>
        </group>
        <mesh position={[0.09, 0.55, -0.06]} castShadow>
          <cylinderGeometry args={[0.03, 0.05, 0.2, 6]} />
          {flat(M.metal, 0.6)}
        </mesh>
        <mesh position={[0.09, 0.7, -0.06]} castShadow>
          <cylinderGeometry args={[0.1, 0.135, 0.13, 6]} />
          <meshStandardMaterial color={M.lampShade} roughness={0.9} flatShading
            emissive="#ffbb66" emissiveIntensity={1.0} />
        </mesh>
        <pointLight position={[0.09, 0.66, -0.06]} intensity={1.5} distance={3.4} decay={2} color="#ffab5e" />
      </group>

      {/* luminária de canto NO (quente) — acento ao fundo dos planos da cama */}
      <group position={[-2.3, 0, -1.65]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.17, 0.04, 7]} />
          {flat("#3f444b", 0.6)}
        </mesh>
        <mesh position={[0, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 1.56, 6]} />
          {flat("#3f444b", 0.6)}
        </mesh>
        <mesh position={[0, 1.62, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.22, 0.26, 6]} />
          <meshStandardMaterial color="#e6d3ad" roughness={0.95} flatShading
            emissive="#ffcf8e" emissiveIntensity={0.9} />
        </mesh>
        <pointLight position={[0, 1.55, 0]} intensity={1.15} distance={3.8} decay={2} color="#ffb768" />
      </group>

      {/* planta low poly (canto sudoeste da janela) — composição */}
      <group position={[2.15, 0, 1.9]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.1, 0.28, 6]} />
          {flat(M.pot, 0.85)}
        </mesh>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.02, 0.02, 0.5, 5]} />
          {flat("#5a4632")}
        </mesh>
        {[
          [0.1, 0.62, 0, 0.5],
          [-0.09, 0.7, 0.04, -0.6],
          [0.05, 0.8, -0.06, 0.3],
          [-0.05, 0.9, 0.02, -0.25],
        ].map((l, i) => (
          <mesh key={i} position={[l[0], l[1], l[2]]} rotation={[0.3, 0, l[3]]} castShadow>
            <coneGeometry args={[0.11, 0.26, 5]} />
            {flat(i % 2 ? M.leaf : "#456e4c")}
          </mesh>
        ))}
      </group>

      {/* prateleira com livros + vaso (parede norte) — personalidade */}
      <group position={[0.95, 1.72, -halfD + 0.12]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.05, 0.22]} />
          {flat(M.table)}
        </mesh>
        {[
          { x: -0.34, w: 0.07, h: 0.3, c: "#8a4a3b" },
          { x: -0.26, w: 0.06, h: 0.26, c: "#3f5a74" },
          { x: -0.19, w: 0.07, h: 0.32, c: "#a5854f" },
          { x: -0.11, w: 0.05, h: 0.24, c: "#5a6b4a" },
          { x: -0.045, w: 0.06, h: 0.29, c: "#74485a" },
        ].map((b, i) => (
          <mesh key={i} position={[b.x, 0.025 + b.h / 2, 0]} rotation={[0, 0, i === 4 ? -0.12 : 0]} castShadow>
            <boxGeometry args={[b.w, b.h, 0.16]} />
            {flat(b.c)}
          </mesh>
        ))}
        <mesh position={[0.16, 0.06, 0]} rotation={[0, 0.15, 0]} castShadow>
          <boxGeometry args={[0.3, 0.07, 0.15]} />
          {flat("#3f5a74")}
        </mesh>
        <mesh position={[0.16, 0.105, 0.01]} rotation={[0, -0.1, 0]} castShadow>
          <boxGeometry args={[0.26, 0.05, 0.14]} />
          {flat("#a5854f")}
        </mesh>
        <group position={[0.38, 0.025, 0]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.04, 0.12, 6]} />
            {flat(M.pot)}
          </mesh>
          {[0.5, -0.6, 0.2].map((r, i) => (
            <mesh key={i} position={[i === 1 ? -0.03 : 0.02, 0.16 + i * 0.03, 0]} rotation={[0.2, 0, r]} castShadow>
              <coneGeometry args={[0.045, 0.14, 5]} />
              {flat(i % 2 ? M.leaf : "#456e4c")}
            </mesh>
          ))}
        </group>
      </group>

      {/* bilhetes fixados (parede oeste) */}
      {[
        { y: 1.5, z: 1.42, r: 0.08, c: "#d8d3c4" },
        { y: 1.95, z: 1.5, r: -0.1, c: "#c9d4de" },
      ].map((n, i) => (
        <mesh key={i} position={[-halfW + 0.03, n.y, n.z]} rotation={[0, Math.PI / 2, n.r]}>
          <planeGeometry args={[0.16, 0.2]} />
          <meshStandardMaterial color={n.c} roughness={1} flatShading side={2} />
        </mesh>
      ))}

      {/* porta na parede norte (com painéis) */}
      <group position={[-0.9, 0, -halfD + 0.03]}>
        <mesh position={[0, 1.02, 0]} receiveShadow>
          <planeGeometry args={[0.98, 2.04]} />
          {flat(M.door, 0.85)}
        </mesh>
        <mesh position={[0, 1.5, 0.012]}>
          <boxGeometry args={[0.66, 0.78, 0.02]} />
          {flat("#37312a")}
        </mesh>
        <mesh position={[0, 0.55, 0.012]}>
          <boxGeometry args={[0.66, 0.66, 0.02]} />
          {flat("#37312a")}
        </mesh>
        <mesh position={[0.34, 1.0, 0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.14, 6]} />
          {flat(M.metal, 0.55)}
        </mesh>
        <mesh position={[0, 1.05, -0.01]}>
          <boxGeometry args={[1.1, 2.16, 0.04]} />
          {flat(M.trim)}
        </mesh>
      </group>

      {/* arte geométrica na parede oeste */}
      <group position={[-halfW + 0.04, 1.7, 0.78]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[0.58, 0.46, 0.03]} />
          {flat("#312a22", 0.85)}
        </mesh>
        <mesh position={[-0.08, 0.04, 0.02]}>
          <circleGeometry args={[0.12, 5]} />
          <meshStandardMaterial color="#d8b26a" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.09, -0.05, 0.02]} rotation={[0, 0, Math.PI / 4]}>
          <planeGeometry args={[0.2, 0.2]} />
          <meshStandardMaterial color="#5d7ea8" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.05, 0.1, 0.02]} rotation={[0, 0, 0.4]}>
          <planeGeometry args={[0.26, 0.05]} />
          <meshStandardMaterial color="#a85d6a" roughness={0.9} flatShading />
        </mesh>
      </group>

      {/* relógio (parede norte) */}
      <group position={[1.1, 2.0, -halfD + 0.03]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.04, 8]} />
          {flat("#3f444b", 0.6)}
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <circleGeometry args={[0.13, 8]} />
          {flat("#ece7dc", 0.95)}
        </mesh>
        <mesh position={[0.04, 0.008, 0.028]}>
          <boxGeometry args={[0.075, 0.012, 0.006]} />
          {flat("#22252a", 0.6)}
        </mesh>
        <mesh position={[-0.018, 0.048, 0.028]} rotation={[0, 0, 1.0]}>
          <boxGeometry args={[0.095, 0.01, 0.005]} />
          {flat("#22252a", 0.6)}
        </mesh>
      </group>
    </group>
  );
};

// ————— janela + noite low poly (geometria pura) —————
export const Window: React.FC = () => {
  const halfW = ROOM.w / 2;
  const { z0, z1, y0, y1 } = ROOM.win;
  const cz = (z0 + z1) / 2;
  const cy = (y0 + y1) / 2;
  const wz = z1 - z0;
  const wh = y1 - y0;
  return (
    <group>
      {/* fundo noturno (chapado) */}
      <mesh position={[halfW + 1.7, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[12, 7]} />
        <meshStandardMaterial color="#0e1522" roughness={1} flatShading />
      </mesh>
      {/* lua (disco) */}
      <mesh position={[halfW + 1.65, 1.95, 0.7]} rotation={[0, -Math.PI / 2, 0]}>
        <circleGeometry args={[0.34, 8]} />
        <meshBasicMaterial color="#eef0da" />
      </mesh>
      {/* estrelas */}
      {[
        [2.9, 3.1, -2.6], [3.1, 2.5, 1.9], [2.8, 3.3, 0.7], [3.0, 2.8, -0.4], [3.2, 3.4, 2.6],
      ].map((s, i) => (
        <mesh key={i} position={[halfW + 1.6, s[1], s[2]]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.06, 0.06]} />
          <meshBasicMaterial color="#cfdaf0" />
        </mesh>
      ))}
      {/* prédios com janelas acesas (caixas) */}
      {[
        { z: -1.9, h: 3.2, w: 1.5, x: 0.95 },
        { z: 0.5, h: 1.6, w: 1.8, x: 1.15 },
        { z: 2.7, h: 2.7, w: 1.3, x: 1.0 },
        { z: -3.6, h: 4.8, w: 1.6, x: 1.3 },
        { z: 4.3, h: 3.7, w: 1.7, x: 1.25 },
      ].map((b, i) => (
        <group key={i} position={[halfW + b.x, 0, b.z]}>
          <mesh position={[0, b.h / 2, 0]}>
            <boxGeometry args={[b.w, b.h, 0.9]} />
            {flat("#161d2b", 1)}
          </mesh>
          {[
            [-0.3, b.h - 0.7], [0.28, b.h - 1.5], [-0.12, b.h - 2.3], [0.3, b.h - 3.0],
          ]
            .filter((w) => w[1] > 0.4)
            .map((w, j) => (
              <mesh key={j} position={[-b.w / 2 - 0.01, w[1], w[0] * 0.7]} rotation={[0, -Math.PI / 2, 0]}>
                <planeGeometry args={[0.24, 0.32]} />
                <meshBasicMaterial color={j % 3 ? "#e8c47a" : "#bcd4f2"} />
              </mesh>
            ))}
        </group>
      ))}

      {/* janelas acesas distantes (leem como cidade atrás do vidro) */}
      {[
        [3.9, 1.42, 0.62, 0.2, 0.28],
        [3.9, 1.08, 0.95, 0.16, 0.22],
        [3.9, 1.66, 1.05, 0.18, 0.24],
        [3.9, 1.2, 0.68, 0.14, 0.2],
      ].map((q, i) => (
        <mesh key={`lw${i}`} position={[q[0], q[1], q[2]]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[q[3], q[4]]} />
          <meshBasicMaterial color={i % 2 ? "#e8c47a" : "#f0d79a"} />
        </mesh>
      ))}

      {/* moldura: 4 barras em volta da abertura (abertura livre p/ a cidade) */}
      {(
        [
          [cz, y1 + 0.035, wz + 0.12, 0.07, "t"],
          [cz, y0 - 0.035, wz + 0.12, 0.07, "b"],
          [z0 - 0.035, cy, 0.07, wh + 0.12, "n"],
          [z1 + 0.035, cy, 0.07, wh + 0.12, "s"],
        ] as [number, number, number, number, string][]
      ).map((f) => (
        <mesh key={f[4]} position={[halfW, f[1], f[0]]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[f[2], f[3]]} />
          {flat(M.trim)}
        </mesh>
      ))}
      <mesh position={[halfW - 0.02, cy, cz]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[wz - 0.08, wh - 0.08]} />
        <meshStandardMaterial color="#8fb2d8" roughness={0.3} metalness={0.15} flatShading
          transparent opacity={0.34} emissive="#33507a" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[halfW - 0.03, cy, cz]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[wz - 0.06, 0.055]} />
        {flat(M.trim)}
      </mesh>
      {[cz - 0.42, cz, cz + 0.42].map((mz) => (
        <mesh key={mz} position={[halfW - 0.03, cy, mz]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.055, wh - 0.06]} />
          {flat(M.trim)}
        </mesh>
      ))}
      {/* peitoril */}
      <RoundedBox args={[0.17, 0.06, wz + 0.16]} radius={0.012} smoothness={1}
        position={[halfW - 0.07, y0 - 0.03, cz]} receiveShadow castShadow>
        {flat("#4a5468")}
      </RoundedBox>
    </group>
  );
};

// ————— cortina v3: painel com pregos em zigue-zague (low poly) —————
export const Curtain: React.FC<{ lenVar: number }> = ({ lenVar }) => {
  const base = ROOM.curtainLenClosed;
  const height = 1.55;
  const centerZ = ROOM.curtainFixedZ + lenVar / 2;

  // geometria: tira vertical com zigue-zague faceted ao longo do comprimento
  const geo = React.useMemo(() => {
    const wSeg = 24;
    const hSeg = 4;
    const verts: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= hSeg; j++) {
      for (let i = 0; i <= wSeg; i++) {
        const u = i / wSeg;
        // pregos em zigue-zague PROFUNDOS — dobras legíveis sob luz rasante
        const fold = ((i % 4) - 1.5) * 0.05 + (i % 2) * 0.03 - Math.abs(j / hSeg - 0.5) * 0.02;
        verts.push((u - 0.5) * base, (j / hSeg - 0.5) * height, fold);
      }
    }
    for (let j = 0; j < hSeg; j++)
      for (let i = 0; i < wSeg; i++) {
        const a = j * (wSeg + 1) + i;
        const b = a + wSeg + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(verts, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);

  const uPos = [-0.7, -0.35, 0, 0.35, 0.7];
  return (
    <group position={[ROOM.rod.x - 0.05, ROOM.rod.y - 0.06 - height / 2, centerZ]} rotation={[0, Math.PI / 2, 0]}>
      <mesh geometry={geo} scale={[lenVar / base, 1, 1]} castShadow receiveShadow>
        <meshStandardMaterial color={M.curtain} roughness={1} flatShading side={2}
          emissive="#2c3542" emissiveIntensity={0.22} />
      </mesh>
      {/* anéis + ganchos */}
      {uPos.map((u, i) => (
        <mesh key={i} position={[u * lenVar * 0.5, height / 2 - 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.03, 0.008, 5, 8]} />
          {flat(M.rod, 0.55)}
        </mesh>
      ))}
      {uPos.map((u) => (
        <mesh key={`h${u}`} position={[u * lenVar * 0.5, height / 2 + 0.03, 0]}>
          <torusGeometry args={[0.035, 0.007, 5, 8]} />
          {flat(M.rod, 0.55)}
        </mesh>
      ))}
      {/* barra */}
      <mesh position={[0, height / 2 + 0.06, -0.02]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.018, 0.018, base + 0.4, 7]} />
        {flat(M.rod, 0.55)}
      </mesh>
    </group>
  );
};
