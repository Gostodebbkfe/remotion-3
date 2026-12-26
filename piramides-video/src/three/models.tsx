import * as THREE from "three";
import { useMemo } from "react";
import { PALETTE } from "../theme";
import { clamp, smooth, easeOut } from "../timeline";
import { Part, boxGeo, coneGeo, cylGeo, icoGeo, toon, type GroupProps, type V3 } from "./shading";

// ───────────────────────── Trabalhador (low poly, articulado) ─────────────────────────

export type Pose = "idle" | "walk" | "pull" | "hammer" | "pour" | "carry";

/** Figura humana simples: pernas, tronco, cabeça e braços com pivôs nas articulações. */
export function Worker({
  pose = "idle",
  t = 0,
  phase = 0,
  linen = PALETTE.linen,
  skin = PALETTE.skin,
  scale = 1,
  ...rest
}: { pose?: Pose; t?: number; phase?: number; linen?: string; skin?: string; scale?: number } & GroupProps) {
  const w = t * 5.5 + phase;
  let legA = 0;
  let legB = 0;
  let armA = 0;
  let armB = 0;
  let bob = Math.sin(t * 1.6 + phase) * 0.006;
  switch (pose) {
    case "walk":
      legA = Math.sin(w) * 0.55;
      legB = -legA;
      armA = -legA * 0.7;
      armB = -armA;
      bob = Math.abs(Math.sin(w)) * 0.012;
      break;
    case "pull":
      legA = -0.25;
      legB = 0.25;
      armA = -1.25 + Math.sin(w) * 0.08;
      armB = armA + 0.1;
      bob = Math.sin(w) * 0.01;
      break;
    case "hammer":
      legA = -0.15;
      legB = 0.15;
      armA = -1.9 + 1.2 * Math.max(0, Math.sin(w * 0.6));
      armB = -0.5;
      break;
    case "pour":
      legA = -0.2;
      legB = 0.2;
      armA = -1.5;
      armB = -0.3;
      break;
    case "carry":
      legA = Math.sin(w) * 0.4;
      legB = -legA;
      armA = -1.2;
      armB = -1.2;
      break;
    default:
      break;
  }
  return (
    <group {...rest} scale={scale}>
      <group position={[0, bob, 0]}>
        <Part geo={boxGeo(0.05, 0.15, 0.05, "top")} color={linen} outline={0.06} position={[-0.035, 0.15, 0]} rotation={[legA, 0, 0]} />
        <Part geo={boxGeo(0.05, 0.15, 0.05, "top")} color={linen} outline={0.06} position={[0.035, 0.15, 0]} rotation={[legB, 0, 0]} />
        <Part geo={cylGeo(0.05, 0.065, 0.14, 6)} color={linen} outline={0.04} position={[0, 0.15, 0]} />
        <Part geo={boxGeo(0.035, 0.14, 0.035, "top")} color={skin} outline={0.06} position={[-0.07, 0.27, 0]} rotation={[armA, 0, 0]} />
        <Part geo={boxGeo(0.035, 0.14, 0.035, "top")} color={skin} outline={0.06} position={[0.07, 0.27, 0]} rotation={[armB, 0, 0]} />
        <Part geo={icoGeo(0.042, 0)} color={skin} outline={0.05} position={[0, 0.35, 0]} />
        <Part geo={boxGeo(0.09, 0.03, 0.09)} color={PALETTE.hair} outline={0} position={[0, 0.385, -0.005]} />
      </group>
    </group>
  );
}

// ───────────────────────── Pirâmide (camadas + revestimento) ─────────────────────────

/**
 * Pirâmide em degraus de N camadas (cada uma "assentada" conforme `courses[k]` vai de 0 a 1)
 * e, opcionalmente, o revestimento liso (cone de base quadrada) com opacidade `casing`.
 */
export function Pyramid({
  H = 2,
  h = 2.5,
  N = 8,
  courses = [],
  casing = 0,
  ...rest
}: { H?: number; h?: number; N?: number; courses?: number[]; casing?: number } & GroupProps) {
  const hk = h / N;
  const items: React.ReactNode[] = [];
  for (let k = 0; k < N; k++) {
    const p = clamp(courses[k] ?? 0);
    if (p <= 0) continue;
    const half = H * (1 - k / N);
    const drop = (1 - easeOut(p)) * 1.4;
    items.push(
      <Part
        key={`L${k}`}
        geo={boxGeo(2 * half, hk, 2 * half)}
        color={k % 2 ? PALETTE.limestoneShade : PALETTE.limestone}
        outline={0.03}
        position={[0, k * hk + hk / 2 + drop, 0]}
      />,
    );
  }
  return (
    <group {...rest}>
      {items}
      {casing > 0 && (
        <Part
          geo={coneGeo(H * Math.SQRT2, h, 4)}
          color={PALETTE.limestone}
          opacity={casing}
          outline={casing >= 1 ? 0.03 : 0}
          rotation={[0, Math.PI / 4, 0]}
        />
      )}
    </group>
  );
}

// ───────────────────────── Terreno, rio e céu ─────────────────────────

const smoothstep = (a: number, b: number, x: number) => smooth((x - a) / (b - a));

/** Dunas em baixo poly; o centro fica plano para a base da pirâmide. */
export function Dunes({ color = PALETTE.sand, amp = 0.28, seed = 1, river = false }: { color?: string; amp?: number; seed?: number; river?: boolean }) {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(80, 80, 56, 56);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x, z);
      const mask = smoothstep(2.6, 5.5, r);
      let y =
        mask *
        amp *
        (Math.sin(x * 0.55 + seed) * Math.cos(z * 0.42) +
          0.5 * Math.sin(x * 1.4 - z * 0.9 + seed * 2) +
          0.35 * Math.cos(z * 1.1 + x * 0.3));
      if (river && Math.abs(z) < 2.6) y = -0.28;
      pos.setY(i, y);
    }
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();
    return flat;
  }, [color, amp, seed, river]);
  return <mesh geometry={geom} material={toon(color)} receiveShadow />;
}

/** Faixa de água com ondas em baixo poly, animadas pelo tempo `t`. */
export function River({ z = 0, width = 5.2, t = 0, color = PALETTE.river, ...rest }: { z?: number; width?: number; t?: number; color?: string } & GroupProps) {
  const geom = useMemo(() => {
    const g = new THREE.PlaneGeometry(90, width, 60, 4);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setY(i, 0.02 + 0.03 * Math.sin(x * 0.8 + t * 1.3) * Math.cos(z * 2 + t * 0.4));
    }
    const flat = g.toNonIndexed();
    flat.computeVertexNormals();
    return flat;
  }, [t, width, z]);
  return (
    <group {...rest} position={[0, 0, z]}>
      <mesh geometry={geom} material={toon(color)} receiveShadow />
    </group>
  );
}

/** Sol em baixo poly com halo translúcido. */
export function Sun({ position }: { position: V3 }) {
  return (
    <group position={position}>
      <mesh>
        <icosahedronGeometry args={[0.55, 1]} />
        <meshBasicMaterial color={PALETTE.sun} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.0, 1]} />
        <meshBasicMaterial color="#ffe9a6" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

// ───────────────────────── Objetos da cena ─────────────────────────

/** Bloco de calcário (cubo com contorno). */
export function Block({ w = 0.5, h = 0.3, d = 0.4, color = PALETTE.limestone, ...rest }: { w?: number; h?: number; d?: number; color?: string } & GroupProps) {
  return <Part geo={boxGeo(w, h, d)} color={color} {...rest} />;
}

export function Palm({ h = 1.3, lean = 0.12, ...rest }: { h?: number; lean?: number } & GroupProps) {
  return (
    <group {...rest}>
      <Part geo={cylGeo(0.045, 0.07, h, 5)} color={PALETTE.palm} outline={0.05} rotation={[0, 0, lean]} />
      <group position={[lean * h, h, 0]}>
        {Array.from({ length: 6 }, (_, k) => (
          <group key={k} rotation={[0, (k * Math.PI * 2) / 6, 0]}>
            <Part geo={coneGeo(0.13, 0.7, 3)} color={PALETTE.palmLeaf} outline={0.05} rotation={[0, 0, -Math.PI / 2 + 0.4]} />
          </group>
        ))}
      </group>
    </group>
  );
}

/** Barco de carga do Nilo: casco, blocos empilhados no convés e, opcionalmente, um tripulante. */
export function Boat({ blocks = 4, crew = false, t = 0, ...rest }: { blocks?: number; crew?: boolean; t?: number } & GroupProps) {
  return (
    <group {...rest}>
      <group position={[0, 0.03 + Math.sin(t * 2.1) * 0.02, 0]} rotation={[Math.sin(t * 1.7) * 0.03, 0, 0]}>
        <Part geo={boxGeo(1.7, 0.22, 0.56)} color={PALETTE.wood} outline={0.04} position={[0, 0.08, 0]} />
        {Array.from({ length: blocks }, (_, i) => (
          <Part
            key={i}
            geo={boxGeo(0.36, 0.22, 0.24)}
            color={PALETTE.limestone}
            outline={0.03}
            position={[-0.36 + Math.floor(i / 2) * 0.38, 0.3, -0.13 + (i % 2) * 0.26]}
          />
        ))}
        {crew && <Worker pose="idle" t={t} position={[0.55, 0.19, 0.1]} rotation={[0, -Math.PI / 2, 0]} scale={1.1} />}
      </group>
    </group>
  );
}

/** Trenó de madeira com um bloco; os patins deslizam sobre a areia. */
export function Sledge({ ...rest }: GroupProps) {
  return (
    <group {...rest}>
      <Part geo={boxGeo(1.2, 0.05, 0.08)} color={PALETTE.wood} outline={0.03} position={[0, 0.03, -0.22]} />
      <Part geo={boxGeo(1.2, 0.05, 0.08)} color={PALETTE.wood} outline={0.03} position={[0, 0.03, 0.22]} />
      <Part geo={boxGeo(1.2, 0.05, 0.56)} color={PALETTE.wood} outline={0.03} position={[0, 0.075, 0]} />
      <Part geo={boxGeo(0.8, 0.5, 0.55)} color={PALETTE.limestone} outline={0.03} position={[0, 0.33, 0]} />
    </group>
  );
}

