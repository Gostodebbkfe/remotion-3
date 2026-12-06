import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { isVisible, track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";
import { MATTE, PALETTE } from "../theme";

// Exposição Universal de 1889 (trilha fair.on: os pavilhões "brotam" do terreno): duas fiadas de pavilhões com
// fachada creme e coberturas coloridas em volta do Champ de Mars, o Dôme Central dourado no eixo e o Palácio das
// Máquinas (abóbada de vidro) atrás da École Militaire. A fábrica de Levallois-Perret (esquemática, com chimeneas
// e fumaça) só aparece quando é citada (objeto "factory" da cena 5).

const ROOFS = [PALETTE.fairRed, PALETTE.fairTeal, PALETTE.gold, PALETTE.fairRed, "#b86a4a", PALETTE.fairTeal];

const Pavilions: React.FC<{ on: number }> = ({ on }) => {
  const k = Math.max(0.001, on);
  const items = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number; h: number; roof: number; rot: number }[] = [];
    for (let i = 0; i < 9; i++) {
      const z = 36 + i * 18;
      for (const side of [-1, 1]) out.push({ x: side * 37, z, w: 14, d: 12, h: 5 + rand(`ph:${i}:${side}`) * 3, roof: Math.floor(rand(`pr:${i}:${side}`) * ROOFS.length), rot: side > 0 ? 0 : 0 });
    }
    for (let i = 0; i < 4; i++) {
      const x = -70 + i * 47;
      if (Math.abs(x) < 12) continue;
      out.push({ x, z: -42, w: 16, d: 10, h: 5 + rand(`qh:${i}`) * 2.5, roof: Math.floor(rand(`qr:${i}`) * ROOFS.length), rot: 0 });
    }
    return out;
  }, []);
  return (
    <group>
      {items.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]} scale={[1, k, 1]}>
          <mesh position={[0, p.h / 2, 0]} castShadow>
            <boxGeometry args={[p.w, p.h, p.d]} />
            <meshStandardMaterial color={PALETTE.fairCream} {...MATTE} />
          </mesh>
          <mesh position={[0, p.h + 1.1, 0]} castShadow>
            <boxGeometry args={[p.w + 1, 2.2, p.d + 1]} />
            <meshStandardMaterial color={ROOFS[p.roof]} {...MATTE} />
          </mesh>
          <mesh position={[0, p.h + 3.2, 0]}>
            <coneGeometry args={[Math.min(p.w, p.d) * 0.45, 2.4, 4]} />
            <meshStandardMaterial color={ROOFS[(p.roof + 2) % ROOFS.length]} {...MATTE} />
          </mesh>
        </group>
      ))}
      {/* Dôme Central (45 m) e as duas torres gêmeas no eixo */}
      <group position={[0, 0, 112]} scale={[1, k, 1]}>
        <mesh position={[0, 6, 0]} castShadow><cylinderGeometry args={[11, 12, 12, 12]} /><meshStandardMaterial color={PALETTE.fairCream} {...MATTE} /></mesh>
        <mesh position={[0, 15, 0]} castShadow><sphereGeometry args={[11, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={PALETTE.gold} roughness={0.5} metalness={0.3} flatShading /></mesh>
        <mesh position={[0, 27, 0]}><cylinderGeometry args={[1.2, 1.6, 5, 8]} /><meshStandardMaterial color={PALETTE.gold} roughness={0.5} metalness={0.3} flatShading /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 16, 10, 0]} castShadow><boxGeometry args={[5, 20, 5]} /><meshStandardMaterial color={PALETTE.fairCream} {...MATTE} /></mesh>
        ))}
      </group>
      {/* Palácio das Máquinas: abóbada de vidro atrás da École Militaire */}
      <group position={[0, 0, 248]} scale={[1, k, 1]}>
        <mesh position={[0, 0, 0]} castShadow rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[13, 13, 112, 18, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#9fc1cf" roughness={0.35} metalness={0.2} flatShading />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 56.5, 6.5, 0]} castShadow><boxGeometry args={[1.5, 13, 26]} /><meshStandardMaterial color={PALETTE.fairCream} {...MATTE} /></mesh>
        ))}
      </group>
    </group>
  );
};

const softTexture = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const ctx = cv.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,0.9)");
  g.addColorStop(0.5, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(cv);
  return t;
};

const Factory: React.FC = () => {
  const frame = useCurrentFrame();
  const tex = useMemo(softTexture, []);
  const puffs = useMemo(() => Array.from({ length: 3 * 6 }, (_, i) => ({ chimney: i % 3, phase: (i / 18) * 1.0 + rand(`pp:${i}`) * 0.1 })), []);
  const sprites = useRef<(THREE.Sprite | null)[]>([]);
  useLayoutEffect(() => {
    const t = frame / 30;
    puffs.forEach((p, i) => {
      const u = (t * 0.22 + p.phase) % 1;
      const spr = sprites.current[i];
      if (!spr) return;
      spr.position.set(-4 + p.chimney * 6 + u * 7, 18 + u * 20, -3 - p.chimney * 3 + u * 3);
      const s = 2.5 + u * 7;
      spr.scale.set(s, s, 1);
      (spr.material as THREE.SpriteMaterial).opacity = (1 - u) * 0.55 * Math.min(1, u * 6);
    });
  }, [frame, puffs]);
  return (
    <group position={[-34, 5, -165]}>
      <mesh position={[0, 3, 0]} castShadow><boxGeometry args={[30, 6, 16]} /><meshStandardMaterial color={PALETTE.parisStoneShade} {...MATTE} /></mesh>
      {[-10, -3, 4, 11].map((x) => (
        <mesh key={x} position={[x, 7.2, 0]} rotation={[0, 0, 0]} castShadow><boxGeometry args={[4, 2.4, 16]} /><meshStandardMaterial color={PALETTE.parisRoofDark} {...MATTE} /></mesh>
      ))}
      {[0, 1, 2].map((c) => (
        <mesh key={c} position={[-4 + c * 6, 12, -3]} castShadow><cylinderGeometry args={[0.9, 1.3, 16, 8]} /><meshStandardMaterial color="#8a6a52" {...MATTE} /></mesh>
      ))}
      {puffs.map((p, i) => (
        <sprite key={i} ref={(el) => { sprites.current[i] = el; }}>
          <spriteMaterial map={tex} color={PALETTE.smoke} transparent opacity={0} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
};

export const Fair: React.FC = () => {
  const frame = useCurrentFrame();
  const on = clamp(track("fair.on", frame, 0), 0, 1);
  const factoryOn = isVisible("factory", frame);
  return (
    <group>
      {on > 0.002 ? <Pavilions on={on} /> : null}
      {factoryOn ? <Factory /> : null}
    </group>
  );
};
