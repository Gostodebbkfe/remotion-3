import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { isVisible, track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { clamp } from "../utils/animation";
import { FIGURE_H, FIGURE_PARTS, figureRadiusAt } from "./Statue";
import { BENCH2, BENCH_H, GRID_POINT, GRID_SIZE, MODEL_BASE, MODEL_SCALE, STUDIO_Y, VAT_POS } from "./studioConstants";

// A oficina (Paris na cena 2; "São Gonçalo" na cena 4) é um cenário low-poly montado NO CÉU, acima do
// diorama (y = 70), para onde a câmera "entra" pelas fichas de localização das camadas 2D. Mesma escala
// relativa do resto do vídeo (1 u3d = 3,75 m): o modelo de gesso de 4 m tem 1,07 u3d, um banco de 0,9 m
// tem 0,24 u3d e a figura do escultor tem 1,75 m. Tudo lê trilhas no frame GLOBAL.

const WOOD = "#8a5a2b";
const WOOD_DARK = "#6e4521";
const WALL = "#d9d2c3";
const FLOOR = "#7a5230";

const WIRES = 24;
const wireSpec = Array.from({ length: WIRES }, (_, i) => {
  const y = 0.08 + (FIGURE_H - 0.2) * (i / (WIRES - 1));
  return { y, r: figureRadiusAt(y) * 1.06 + 0.06 };
});

// ------------------------------------------------------------------ sala
const Room: React.FC = () => (
  <group>
    <mesh position={[0.6, STUDIO_Y - 0.05, 2.8]} receiveShadow>
      <boxGeometry args={[9.0, 0.1, 8.4]} />
      <meshStandardMaterial color={FLOOR} {...MATTE} />
    </mesh>
    <mesh position={[0.6, STUDIO_Y + 1.3, -1.4]} receiveShadow>
      <boxGeometry args={[5.4, 2.6, 0.1]} />
      <meshStandardMaterial color={WALL} {...MATTE} />
    </mesh>
    <mesh position={[-3.9, STUDIO_Y + 1.3, 2.8]} receiveShadow>
      <boxGeometry args={[0.1, 2.6, 8.4]} />
      <meshStandardMaterial color={WALL} {...MATTE} />
    </mesh>
    <mesh position={[5.1, STUDIO_Y + 1.3, 2.8]} receiveShadow>
      <boxGeometry args={[0.1, 2.6, 8.4]} />
      <meshStandardMaterial color={WALL} {...MATTE} />
    </mesh>
    {/* janela (luz do dia) — à esquerda, para deixar a parede do fundo livre para a folha quadriculada */}
    <mesh position={[-1.6, STUDIO_Y + 1.45, -1.34]}>
      <planeGeometry args={[0.72, 0.98]} />
      <meshBasicMaterial color="#fff6dd" />
    </mesh>
    {[
      [-1.6, STUDIO_Y + 1.96, 0.8, 0.06],
      [-1.6, STUDIO_Y + 0.94, 0.8, 0.06],
      [-1.98, STUDIO_Y + 1.45, 0.06, 1.06],
      [-1.22, STUDIO_Y + 1.45, 0.06, 1.06],
      [-1.6, STUDIO_Y + 1.45, 0.05, 1.0],
    ].map(([x, y, w, h], i) => (
      <mesh key={i} position={[x, y, -1.33]}>
        <boxGeometry args={[w, h, 0.03]} />
        <meshStandardMaterial color="#4a3a2a" {...MATTE} />
      </mesh>
    ))}
    {/* prateleira com peças de gesso — à direita da folha */}
    <mesh position={[1.5, STUDIO_Y + 1.95, -1.2]} castShadow>
      <boxGeometry args={[1.1, 0.05, 0.24]} />
      <meshStandardMaterial color={WOOD_DARK} {...MATTE} />
    </mesh>
    {[1.15, 1.4, 1.7, 1.9].map((x, i) => (
      <mesh key={i} position={[x, STUDIO_Y + 2.03 + (i % 2) * 0.02, -1.2]} castShadow>
        <boxGeometry args={[0.12, 0.14 + (i % 2) * 0.04, 0.1]} />
        <meshStandardMaterial color={PALETTE.plaster} {...MATTE} />
      </mesh>
    ))}
    <pointLight position={[-1.6, STUDIO_Y + 1.5, 0.9]} intensity={1.3} color="#ffe8c8" distance={7} decay={2} />
  </group>
);

// ------------------------------------------------------------------ modelo de 4 m + arames
const Model4m: React.FC<{ opacity: number; wires: number }> = ({ opacity, wires }) => {
  const plaster = useMemo(() => new THREE.MeshStandardMaterial({ color: PALETTE.plaster, transparent: true, opacity: 1, ...MATTE }), []);
  useLayoutEffect(() => {
    plaster.opacity = opacity;
  }, [opacity, plaster]);
  if (opacity <= 0.002) return null;
  const n = Math.round(clamp(wires, 0, WIRES));
  return (
    <group>
      {/* banco */}
      <mesh position={[0, STUDIO_Y + BENCH_H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.4, BENCH_H, 0.8]} />
        <meshStandardMaterial color={WOOD} {...MATTE} />
      </mesh>
      <group position={MODEL_BASE} scale={MODEL_SCALE}>
        {FIGURE_PARTS.map((p) => (
          <mesh key={p.key} geometry={p.geometry} position={p.position} material={plaster} castShadow />
        ))}
        {/* arames horizontais (um por vez) */}
        {wireSpec.slice(0, n).map((w, i) => (
          <mesh key={i} position={[0, w.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[w.r, 0.028, 4, 30]} />
            <meshStandardMaterial color="#3a3a44" />
          </mesh>
        ))}
        {/* arames vertinais (aparecem com a segunda metade) */}
        {n > WIRES / 2
          ? [0.7, -0.7, 2.4, -2.4].map((a, i) => (
              <mesh key={`v${i}`} position={[Math.sin(a) * 1.75, FIGURE_H / 2, Math.cos(a) * 1.75]}>
                <cylinderGeometry args={[0.025, 0.025, FIGURE_H, 4]} />
                <meshStandardMaterial color="#3a3a44" />
              </mesh>
            ))
          : null}
      </group>
      {/* o escultor (1,75 m), de frente para o modelo — à direita, fora do caminho da folha */}
      <group position={[0.78, STUDIO_Y, 0.5]} rotation={[0, -0.9, 0]}>
        <mesh position={[0, 0.11, 0]} castShadow>
          <boxGeometry args={[0.14, 0.22, 0.1]} />
          <meshStandardMaterial color="#3a3230" {...MATTE} />
        </mesh>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.18, 0.26, 0.12]} />
          <meshStandardMaterial color="#4a3a2a" {...MATTE} />
        </mesh>
        <mesh position={[0, 0.55, 0]}>
          <sphereGeometry args={[0.07, 7, 6]} />
          <meshStandardMaterial color="#e8c9a8" {...MATTE} />
        </mesh>
      </group>
    </group>
  );
};

// ------------------------------------------------------------------ folha quadriculada na parede (desenho da estátua em 100 quadrados)
/** Contorno esquemático da estátua (unidades da figura: pés em y=0, altura 8, braços ±3,95). */
const SILHOUETTE: [number, number][] = [
  [-0.3, 0], [-1.28, 0], [-1.22, 1.0], [-1.05, 2.6], [-1.0, 3.4], [-1.1, 4.6], [-1.28, 5.4],
  [-3.15, 5.45], [-3.95, 5.4], [-3.97, 5.75], [-3.2, 6.3], [-1.25, 6.35], [-0.55, 6.55], [-0.42, 6.85],
  [-0.55, 7.25], [-0.5, 7.75], [-0.28, 8.05], [0, 8.12], [0.28, 8.05], [0.5, 7.75], [0.55, 7.25], [0.42, 6.85],
  [0.55, 6.55], [1.25, 6.35], [3.2, 6.3], [3.97, 5.75], [3.95, 5.4], [3.15, 5.45], [1.28, 5.4],
  [1.1, 4.6], [1.0, 3.4], [1.05, 2.6], [1.22, 1.0], [1.28, 0], [0.3, 0],
];
const SHEET_PX = 1600; // px por u3d na textura (a folha ainda é ampliada ×7,5)
/** Textura da folha: papel cru, grade 10 × 15 (células ≈ 13 cm na oficina) e o desenho à tinta. */
const makeSheetTexture = () => {
  const W = Math.round(GRID_SIZE[0] * SHEET_PX);
  const H = Math.round(GRID_SIZE[1] * SHEET_PX);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f6efdc";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#8fa3bf";
    ctx.lineWidth = 4;
    for (let i = 0; i <= 10; i++) {
      const x = Math.round((i * W) / 10);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let j = 0; j <= 15; j++) {
      const y = Math.round((j * H) / 15);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    // desenho: figura com 0,95 u3d de altura, pés a 0,45 u3d da base da folha, centro em x = 0,55 u3d
    const k = (0.95 / 8) * SHEET_PX;
    const cx = 0.55 * SHEET_PX;
    const by = H - 0.45 * SHEET_PX;
    ctx.strokeStyle = "#2b2b3a";
    ctx.lineWidth = 6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    SILHOUETTE.forEach(([u, v], i) => (i ? ctx.lineTo(cx + u * k, by - v * k) : ctx.moveTo(cx + u * k, by - v * k)));
    ctx.closePath();
    ctx.stroke();
    // linhas de referencia: ombros e cabeça (os "arames" que viraram linhas do desenho)
    ctx.strokeStyle = "#2b2b3a";
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 24]);
    [5.9, 7.5].forEach((v) => {
      ctx.beginPath();
      ctx.moveTo(0.1 * SHEET_PX, by - v * k);
      ctx.lineTo(W - 0.1 * SHEET_PX, by - v * k);
      ctx.stroke();
    });
    ctx.setLineDash([]);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};

const GridSheet: React.FC<{ reveal: number; scale: number }> = ({ reveal, scale }) => {
  const texture = useMemo(() => makeSheetTexture(), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0 }), [texture]);
  useLayoutEffect(() => {
    mat.opacity = reveal;
  }, [reveal, mat]);
  if (reveal <= 0.002) return null;
  // "ampliado quase oito vezes": a folha cresce a partir do próprio centro (as células da grade aumentam)
  return (
    <mesh position={GRID_POINT} material={mat} scale={[scale, scale, 1]}>
      <planeGeometry args={[GRID_SIZE[0], GRID_SIZE[1]]} />
    </mesh>
  );
};

// ------------------------------------------------------------------ piscina de argamassa, gesso, negativo (cena 4)
const SHARDS = 10;
const shardSpec = Array.from({ length: SHARDS }, (_, i) => ({
  dir: new THREE.Vector3(Math.sin(i * 1.9) * 0.6, 0.5 + 0.5 * Math.cos(i * 2.3), Math.cos(i * 1.3) * 0.5).normalize(),
}));

const Vat: React.FC = () => {
  const frame = useCurrentFrame();
  const fill = track("vat.fill", frame);
  const dip = track("block.dip", frame);
  const lift = track("block.lift", frame);
  const burst = track("debris.burst", frame);
  const revealN = track("negative.reveal", frame);
  const pour = track("pour.progress", frame);
  const surface = useRef<THREE.Mesh>(null);
  const base = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.7, 0.5, 24, 16);
    return Float32Array.from(g.attributes.position.array);
  }, []);
  useLayoutEffect(() => {
    const m = surface.current;
    if (!m) return;
    const pos = (m.geometry as THREE.PlaneGeometry).attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const y = base[i * 3 + 1];
      const d = Math.hypot(x, y);
      const ripple = 0.012 * Math.sin(x * 38 + frame * 0.35) + 0.009 * Math.sin(y * 33 - frame * 0.28);
      const drop = dip > 0.02 && dip < 0.98 ? 0.05 * Math.sin(d * 28 - frame * 0.9) * Math.exp(-d * 4) : 0;
      pos.setZ(i, ripple + drop);
    }
    pos.needsUpdate = true;
    (m.geometry as THREE.PlaneGeometry).computeVertexNormals();
  });
  const surfaceY = VAT_POS[1] + 0.08 + 0.32 * clamp(fill, 0, 1);
  // bloco de gesso: mergulha → sobe → vai para o banco do negativo
  const dipY = VAT_POS[1] + 0.98 - 0.76 * clamp(dip, 0, 1);
  const l = clamp(lift, 0, 1);
  const blockPos: [number, number, number] = [
    THREE.MathUtils.lerp(VAT_POS[0], BENCH2[0], l),
    l <= 0 ? dipY : THREE.MathUtils.lerp(dipY, BENCH2[1] + 0.17, l) + Math.sin(Math.PI * l) * 0.35,
    THREE.MathUtils.lerp(VAT_POS[2], BENCH2[2], l),
  ];
  const blockOpacity = 1 - clamp((revealN - 0.3) / 0.4, 0, 1);
  const b = clamp(burst, 0, 1);
  return (
    <group>
      {/* paredes e fundo do tanque */}
      {[
        [VAT_POS[0], VAT_POS[1] + 0.25, VAT_POS[2] + 0.3, 0.8, 0.5, 0.05],
        [VAT_POS[0], VAT_POS[1] + 0.25, VAT_POS[2] - 0.3, 0.8, 0.5, 0.05],
        [VAT_POS[0] + 0.375, VAT_POS[1] + 0.25, VAT_POS[2], 0.05, 0.5, 0.55],
        [VAT_POS[0] - 0.375, VAT_POS[1] + 0.25, VAT_POS[2], 0.05, 0.5, 0.55],
        [VAT_POS[0], VAT_POS[1] + 0.03, VAT_POS[2], 0.8, 0.06, 0.6],
      ].map(([x, y, z, w, h, d], i) => (
        <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
          <boxGeometry args={[w, h, d]} />
          <meshStandardMaterial color="#8c8c88" {...MATTE} />
        </mesh>
      ))}
      {/* superfície da argamassa */}
      <mesh ref={surface} rotation={[-Math.PI / 2, 0, 0]} position={[VAT_POS[0], surfaceY, VAT_POS[2]]} visible={fill > 0.02}>
        <planeGeometry args={[0.7, 0.5, 24, 16]} />
        <meshStandardMaterial color="#b9b4a6" {...MATTE} />
      </mesh>
      {/* bloco de gesso */}
      {blockOpacity > 0.002 ? (
        <mesh position={blockPos} castShadow>
          <boxGeometry args={[0.22, 0.3, 0.18]} />
          <meshStandardMaterial color={PALETTE.plaster} transparent opacity={blockOpacity} {...MATTE} />
        </mesh>
      ) : null}
      {/* cacos */}
      {b > 0.002 && b < 0.998
        ? shardSpec.map((s, i) => (
            <mesh key={i} position={[blockPos[0] + s.dir.x * 0.45 * b, blockPos[1] + s.dir.y * 0.3 * b - 0.35 * b * b, blockPos[2] + s.dir.z * 0.4 * b]} rotation={[b * 4 * i, b * 3, b * 5 * i]} scale={1 - 0.5 * b}>
              <boxGeometry args={[0.06, 0.03, 0.045]} />
              <meshStandardMaterial color={PALETTE.plaster} transparent opacity={1 - b} {...MATTE} />
            </mesh>
          ))
        : null}
      {/* banco do negativo */}
      <mesh position={[BENCH2[0], STUDIO_Y + BENCH_H / 2, BENCH2[2]]} castShadow receiveShadow>
        <boxGeometry args={[0.8, BENCH_H, 0.6]} />
        <meshStandardMaterial color={WOOD} {...MATTE} />
      </mesh>
      {/* molde negativo (caixa aberta) + concreto despejado */}
      {revealN > 0.002 ? (
        <group position={[BENCH2[0], BENCH2[1], BENCH2[2]]} scale={0.7 + 0.3 * clamp(revealN, 0, 1)}>
          {[
            [0, 0.17, 0.115, 0.3, 0.34, 0.03],
            [0, 0.17, -0.115, 0.3, 0.34, 0.03],
            [0.135, 0.17, 0, 0.03, 0.34, 0.2],
            [-0.135, 0.17, 0, 0.03, 0.34, 0.2],
            [0, 0.015, 0, 0.3, 0.03, 0.26],
          ].map(([x, y, z, w, h, d], i) => (
            <mesh key={i} position={[x, y, z]} castShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color={PALETTE.concreteDark} transparent opacity={clamp(revealN * 1.5, 0, 1)} {...MATTE} />
            </mesh>
          ))}
          {pour > 0.002 ? (
            <mesh position={[0, 0.03 + 0.14 * clamp(pour, 0, 1), 0]}>
              <boxGeometry args={[0.24, 0.28 * clamp(pour, 0, 1), 0.2]} />
              <meshStandardMaterial color={PALETTE.concrete} {...MATTE} />
            </mesh>
          ) : null}
        </group>
      ) : null}
    </group>
  );
};

// ------------------------------------------------------------------ composição
export const Studio: React.FC = () => {
  const frame = useCurrentFrame();
  const modelOpacity = track("model4m.opacity", frame, 1);
  const wires = track("wires.count", frame);
  const gridReveal = track("grid.reveal", frame);
  const gridScale = track("grid.scale", frame, 1);
  if (!isVisible("studio", frame)) return null;
  return (
    <group>
      <Room />
      <Model4m opacity={modelOpacity} wires={wires} />
      <GridSheet reveal={gridReveal} scale={gridScale} />
      <Vat />
    </group>
  );
};
