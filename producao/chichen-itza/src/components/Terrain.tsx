import { useMemo } from "react";
import * as THREE from "three";
import { Bar } from "./Bar";
import { MATTE, PALETTE } from "../theme";
import { CENOTE_CENTER, CENOTE_R, CENOTE_WATER_Y, SACBE_Z0, SACBE_Z1 } from "./siteConstants";

// Terreno do diorama: planície de calcário com o buraco do cenote, praça de saibro, sacbe, o Cenote Sagrado (paredes
// verticais + água; com cenote.cut as paredes viram meia-lua para a câmera ver dentro), as oferendas caindo (cena 2) e o
// cenote subterrâneo sob a pirâmide (cena 6, com o solo em "raio-x" quando cenote.below > 0).

const GROUND_HALF = 420;
/** Raio da parede interna do cenote na altura y (tronco de cone: 30 m na borda, 27 m no fundo). */
const wallR = (y: number) => CENOTE_R - 3 * (0.5 - y) / (-CENOTE_WATER_Y + 2);
const R0 = (s: number) => {
  const x = Math.sin(s * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
/** Estalactites (ângulo, comprimento, raio) penduradas na borda do cenote. */
const ROCKS = Array.from({ length: 16 }, (_, i) => ({ a: R0(i) * Math.PI * 2, len: 2 + R0(i + 20) * 5, rad: 0.35 + R0(i + 40) * 0.7 }));
/** Cipós/raízes penduradas na borda (ângulo, comprimento) — metade norte, a que a câmera de dentro encara. */
const VINES = Array.from({ length: 22 }, (_, i) => ({ a: Math.PI * (1.02 + 0.96 * R0(i + 200)), len: 5 + R0(i + 220) * 9 }));
/** Lajes em saliência nas paredes (ângulo, altura, largura). */
// só na metade NORTE (a câmera de dentro do poço fica na borda sudeste, acima da água, e olha para noroeste)
const LEDGES = Array.from({ length: 13 }, (_, i) => ({ a: Math.PI * (1.08 + 0.84 * R0(i + 100)), y: -5 - R0(i + 120) * 13, w: 4 + R0(i + 140) * 6 }));
/** Textura alfa radial (centro opaco → borda transparente) para a praça de saibro. */
const plazaTex = (() => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.55, "rgba(255,255,255,1)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26; i++) {
    const a = R0(i) * Math.PI * 2;
    const d = 90 + R0(i + 30) * 28;
    g.fillStyle = `rgba(255,255,255,${0.3 + R0(i + 60) * 0.45})`;
    g.beginPath();
    g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 9 + R0(i + 90) * 14, 0, Math.PI * 2);
    g.fill();
  }
  return new THREE.CanvasTexture(c);
})();
/** Textura vertical das paredes do cenote: calcário claro na borda, úmido e escuro perto da água. */
const rockTex = (() => {
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 8;
  c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, "#bdb59d");
  grad.addColorStop(0.3, "#948b74");
  grad.addColorStop(0.7, "#5f5849");
  grad.addColorStop(1, "#3e392f");
  g.fillStyle = grad;
  g.fillRect(0, 0, 8, 256);
  for (let i = 0; i < 48; i++) {
    g.fillStyle = R0(i) < 0.5 ? `rgba(30,26,20,${0.08 + R0(i + 7) * 0.14})` : `rgba(235,226,200,${0.06 + R0(i + 7) * 0.1})`;
    g.fillRect(R0(i + 5) * 3, R0(i + 3) * 256, 2 + R0(i + 13) * 4, 2 + R0(i + 11) * 12);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

export const Ground: React.FC<{ xray: number }> = ({ xray }) => {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-GROUND_HALF, -GROUND_HALF);
    shape.lineTo(GROUND_HALF, -GROUND_HALF);
    shape.lineTo(GROUND_HALF, GROUND_HALF);
    shape.lineTo(-GROUND_HALF, GROUND_HALF);
    shape.closePath();
    const hole = new THREE.Path();
    // depois da rotação −90° em x, y do shape vira −z do mundo → furo em (0, z do cenote)
    hole.absarc(0, -CENOTE_CENTER[2], CENOTE_R, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    return new THREE.ShapeGeometry(shape);
  }, []);
  const tr = xray > 0.001 ? { transparent: true, opacity: 1 - 0.7 * xray } : {};
  return (
    <group>
      <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow>
        <meshStandardMaterial color={PALETTE.grass} {...MATTE} {...tr} />
      </mesh>
      {/* praça de saibro com borda esvanecida (alfa radial) — não lê como retângulo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 10]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color={PALETTE.plaza} map={plazaTex} transparent depthWrite={false} opacity={1 - 0.7 * xray} {...MATTE} />
      </mesh>
      {/* sacbe: caminho branco elevado da pirâmide ao cenote (300 m, distância real) */}
      <mesh position={[0, 0.35, (SACBE_Z0 + SACBE_Z1) / 2]} receiveShadow castShadow>
        <boxGeometry args={[7, 0.7, SACBE_Z0 - SACBE_Z1]} />
        <meshStandardMaterial color={PALETTE.sacbe} {...MATTE} {...tr} />
      </mesh>
    </group>
  );
};

export const SacredCenote: React.FC<{ cut: number; offerings: number }> = ({ cut, offerings }) => {
  const half = cut > 0.5;
  const thetaStart = half ? -Math.PI / 2 : 0; // em corte mantém a metade SUL (a câmera olha do norte/nordeste)
  const thetaLength = half ? Math.PI : Math.PI * 2;
  const depth = -CENOTE_WATER_Y + 2;
  const discs = useMemo(() => {
    const r = (s: number) => {
      const x = Math.sin(s * 12.9898) * 43758.5453;
      return x - Math.floor(x);
    };
    return Array.from({ length: 10 }, (_, i) => ({ a: r(i) * Math.PI * 2, d: 6 + r(i + 50) * 16, k: i % 3, t: r(i + 99) * 0.5 }));
  }, []);
  const k = Math.min(1, Math.max(0, offerings));
  const surf = CENOTE_WATER_Y + 0.2;
  return (
    <group position={[CENOTE_CENTER[0], 0, CENOTE_CENTER[2]]}>
      {/* paredes verticais de calcário (vistas por dentro) */}
      <mesh position={[0, -depth / 2 + 0.5, 0]}>
        <cylinderGeometry args={[CENOTE_R, CENOTE_R * 0.9, depth, 48, 1, true, thetaStart, thetaLength]} />
        <meshStandardMaterial color="#ffffff" map={rockTex ?? undefined} side={THREE.BackSide} {...MATTE} />
      </mesh>
      {/* estalactites na borda + lajes em saliência: profundidade vista de dentro (cena 2) */}
      {ROCKS.map((s, i) => (
        <mesh key={"st" + i} position={[Math.cos(s.a) * (CENOTE_R - 1.2), -s.len / 2 + 0.3, Math.sin(s.a) * (CENOTE_R - 1.2)]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[s.rad, s.len, 6]} />
          <meshStandardMaterial color="#a59d86" {...MATTE} />
        </mesh>
      ))}
      {/* cipós: colados à parede (que afunila para baixo) — do bordo até −len */}
      {VINES.map((v, i) => {
        const y0 = 0.3, y1 = 0.3 - v.len;
        const r0 = wallR(y0) - 0.25, r1 = wallR(y1) - 0.25;
        return <Bar key={"v" + i} a={[Math.cos(v.a) * r0, y0, Math.sin(v.a) * r0]} b={[Math.cos(v.a) * r1, y1, Math.sin(v.a) * r1]} r={0.09} color="#2f5a2a" segments={4} />;
      })}
      {/* lajes em saliência: centro 0,5 m para dentro da parede na altura da laje */}
      {LEDGES.map((l, i) => {
        const r = wallR(l.y) - 0.5;
        return (
          <mesh key={"lg" + i} position={[Math.cos(l.a) * r, l.y, Math.sin(l.a) * r]} rotation={[0, -l.a - Math.PI / 2, 0]} castShadow>
            <boxGeometry args={[l.w, 0.6, 2.2]} />
            <meshStandardMaterial color="#8a8370" {...MATTE} />
          </mesh>
        );
      })}
      {/* face externa das paredes (quando em corte, a parede tem espessura) */}
      {half ? (
        <mesh position={[0, -depth / 2 + 0.5, 0]}>
          <cylinderGeometry args={[CENOTE_R + 1.2, CENOTE_R + 1.2, depth, 48, 1, true, thetaStart, thetaLength]} />
          <meshStandardMaterial color={PALETTE.limestoneDark} side={THREE.FrontSide} {...MATTE} />
        </mesh>
      ) : null}
      {/* água */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, CENOTE_WATER_Y, 0]}>
        <circleGeometry args={[CENOTE_R * 0.9, 48]} />
        <meshStandardMaterial color={PALETTE.cenote} emissive={PALETTE.cenoteDeep} emissiveIntensity={0.95} side={THREE.DoubleSide} roughness={0.25} metalness={0.05} />
      </mesh>
      {/* ondulações concêntricas na água */}
      {[8, 15, 21].map((r, i) => (
        <mesh key={"rip" + r} rotation={[-Math.PI / 2, 0, 0]} position={[0, CENOTE_WATER_Y + 0.06 + i * 0.01, 0]}>
          <ringGeometry args={[r, r + 0.35, 48]} />
          <meshBasicMaterial color="#9fe8e0" transparent opacity={0.28 - i * 0.06} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
      {/* luz do céu entrando no poço (as paredes internas ficam na sombra do sol) + reposta baixa: água e parede do fundo */}
      <pointLight position={[0, 6, 0]} intensity={420} distance={130} decay={2} color="#e3ecdf" />
      <pointLight position={[0, -13, 0]} intensity={160} distance={48} decay={2} color="#cfe8df" />
      {/* borda de pedra */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[CENOTE_R, CENOTE_R + 3, 48]} />
        <meshStandardMaterial color={PALETTE.limestoneDark} {...MATTE} />
      </mesh>
      {/* oferendas (jade / ouro / copal) caindo em direção à água — cena 2 */}
      {k > 0.001
        ? discs.map((d, i) => {
            const y = Math.max(surf, -1 - (Math.min(1, Math.max(0, k * 1.3 - d.t)) * (depth - 3)));
            const c = d.k === 0 ? PALETTE.jade : d.k === 1 ? PALETTE.gold : "#f1e4c8";
            return (
              <mesh key={i} position={[Math.cos(d.a) * d.d, y, Math.sin(d.a) * d.d]} rotation={[0.6, d.a, 0.3]}>
                <cylinderGeometry args={[0.55, 0.55, 0.18, 10]} />
                <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.25} metalness={d.k === 1 ? 0.5 : 0} roughness={0.4} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

/** Cenote subterrâneo sob a pirâmide (detectado em 2015): bolsão de água a ~12 m de profundidade, em raio-x. */
export const UnderCenote: React.FC<{ below: number }> = ({ below }) => {
  if (below < 0.001) return null;
  const k = Math.min(1, below);
  return (
    <group position={[3, -12, -2]}>
      <mesh scale={[1, 0.42, 0.72]}>
        <sphereGeometry args={[14, 24, 16]} />
        <meshStandardMaterial color={PALETTE.cenote} transparent opacity={0.78 * k} emissive={PALETTE.cenoteDeep} emissiveIntensity={0.35} roughness={0.3} />
      </mesh>
      <mesh scale={[1.06, 0.48, 0.78]}>
        <sphereGeometry args={[14, 24, 16]} />
        <meshBasicMaterial color={PALETTE.accent} wireframe transparent opacity={0.22 * k} />
      </mesh>
    </group>
  );
};
