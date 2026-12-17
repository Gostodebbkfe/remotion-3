import { useMemo } from "react";
import { Quaternion, Vector3 } from "three";
import { PALETTE } from "../../theme";
import { clamp, lerp } from "../../utils/animation";
import { MoonModel } from "./MoonModel";

// Sistemas espaciais 3D:
// 1. EarthModel: Terra low-poly com oceanos, continentes em relevo, calotas polares, nuvens e halo atmosférico.
// 2. SpaceScaleSystem (s9): Terra (y=-4.2, r=0.16) e Lua (y=+5.4, r=0.044) em escala proporcional (1 : 0.273)
//    com 30 mini-Terras animadas lado a lado (9.6 u3d = 30 × 0.32 u3d).
// 3. EarthRotationSystem (s15): Terra ampliada girando 90° (~6 h time-lapse) com eixo inclinado,
//    pin do observador, seta de rotação e arco tracejado da deriva aparente lunar (~14,5°/h).

const UP = new Vector3(0, 1, 0);

const CONTINENTS: Array<{ dir: [number, number, number]; r: number; sx: number; sz: number; alt?: boolean }> = [
  // América do Sul
  { dir: [-0.42, -0.28, 0.86], r: 0.36, sx: 0.72, sz: 1.35 },
  // América do Norte
  { dir: [-0.56, 0.44, 0.7], r: 0.42, sx: 1.15, sz: 1.0, alt: true },
  // África
  { dir: [0.36, -0.02, 0.93], r: 0.4, sx: 0.85, sz: 1.25 },
  // Europa
  { dir: [0.28, 0.56, 0.78], r: 0.28, sx: 1.2, sz: 0.72, alt: true },
  // Ásia
  { dir: [0.82, 0.4, 0.41], r: 0.48, sx: 1.35, sz: 0.95 },
  // Oceania
  { dir: [0.85, -0.38, -0.36], r: 0.28, sx: 1.1, sz: 0.8, alt: true },
  // Face traseira (para giro contínuo em s15!)
  { dir: [-0.2, 0.35, -0.92], r: 0.42, sx: 1.3, sz: 0.88 },
  { dir: [0.35, -0.25, -0.9], r: 0.34, sx: 0.9, sz: 1.15, alt: true },
];

export const EarthModel: React.FC<{
  radius?: number;
  spinDeg?: number;
  tiltDeg?: number;
  showClouds?: boolean;
  showAxis?: boolean;
  showObserverPin?: boolean;
  detail?: number;
}> = ({
  radius = 1.8,
  spinDeg = 0,
  tiltDeg = 0,
  showClouds = true,
  showAxis = false,
  showObserverPin = false,
  detail = 2,
}) => {
  const plates = useMemo(
    () =>
      CONTINENTS.map((c) => {
        const n = new Vector3(...c.dir).normalize();
        return { n: [n.x, n.y, n.z] as [number, number, number], q: new Quaternion().setFromUnitVectors(UP, n), ...c };
      }),
    [],
  );

  return (
    <group rotation={[0, 0, (-tiltDeg * Math.PI) / 180]}>
      {/* Eixo de rotação (N / S) */}
      {showAxis ? (
        <group>
          <mesh>
            <cylinderGeometry args={[radius * 0.032, radius * 0.032, radius * 2.95, 8]} />
            <meshStandardMaterial color="#e2e8f0" emissive="#93e9ff" emissiveIntensity={0.4} roughness={0.4} />
          </mesh>
          <mesh position={[0, radius * 1.52, 0]}>
            <coneGeometry args={[radius * 0.095, radius * 0.22, 8]} />
            <meshStandardMaterial color="#4fdcff" emissive="#4fdcff" emissiveIntensity={0.7} flatShading />
          </mesh>
        </group>
      ) : null}

      {/* Halo atmosférico translúcido */}
      <mesh scale={1.11}>
        <icosahedronGeometry args={[radius, detail]} />
        <meshBasicMaterial color={PALETTE.earthAtmo} transparent opacity={0.16} depthWrite={false} />
      </mesh>

      {/* Corpo giratório */}
      <group rotation={[0, (spinDeg * Math.PI) / 180, 0]}>
        <mesh castShadow receiveShadow>
          <icosahedronGeometry args={[radius, detail]} />
          <meshStandardMaterial
            color={PALETTE.earthOcean}
            emissive="#0d3b8a"
            emissiveIntensity={0.22}
            roughness={0.68}
            flatShading
          />
        </mesh>

        {/* Continentes 3D em relevo */}
        {plates.map((p, i) => (
          <mesh
            key={i}
            position={[p.n[0] * radius * 0.99, p.n[1] * radius * 0.99, p.n[2] * radius * 0.99]}
            quaternion={p.q}
            scale={[p.sx, 1, p.sz]}
          >
            <cylinderGeometry args={[radius * p.r * 0.78, radius * p.r * 0.96, radius * 0.09, 6]} />
            <meshStandardMaterial
              color={p.alt ? PALETTE.earthLandAlt : PALETTE.earthLand}
              roughness={0.85}
              flatShading
            />
          </mesh>
        ))}

        {/* Calotas polares */}
        <mesh position={[0, radius * 0.94, 0]}>
          <cylinderGeometry args={[radius * 0.22, radius * 0.42, radius * 0.14, 8]} />
          <meshStandardMaterial color={PALETTE.earthIce} roughness={0.8} flatShading />
        </mesh>
        <mesh position={[0, -radius * 0.94, 0]}>
          <cylinderGeometry args={[radius * 0.42, radius * 0.22, radius * 0.14, 8]} />
          <meshStandardMaterial color={PALETTE.earthIce} roughness={0.8} flatShading />
        </mesh>

        {/* Nuvens sutis flutuando acima da superfície */}
        {showClouds
          ? [
              [0.65, 0.25, 0.76],
              [-0.78, -0.1, 0.65],
              [0.12, 0.72, 0.72],
              [-0.25, -0.58, 0.8],
            ].map(([cx, cy, cz], i) => {
              const len = Math.hypot(cx, cy, cz);
              const s = (radius * 1.075) / len;
              return (
                <mesh key={`cl-${i}`} position={[cx * s, cy * s, cz * s]} scale={[1.5, 0.45, 0.8]}>
                  <dodecahedronGeometry args={[radius * 0.14, 0]} />
                  <meshStandardMaterial color="#f8fafc" transparent opacity={0.78} roughness={0.9} flatShading />
                </mesh>
              );
            })
          : null}

        {/* Pin do observador girando junto com a Terra (s15) */}
        {showObserverPin ? (
          <group position={[-0.28 * radius, 0.15 * radius, 0.96 * radius]} rotation={[0.45, -0.25, 0.2]}>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.44, 6]} />
              <meshStandardMaterial color="#ef476f" emissive="#ef476f" emissiveIntensity={0.6} />
            </mesh>
            <mesh position={[0, 0.48, 0]}>
              <sphereGeometry args={[0.14, 8, 8]} />
              <meshStandardMaterial color="#ffd166" emissive="#ffd166" emissiveIntensity={0.95} />
            </mesh>
          </group>
        ) : null}
      </group>
    </group>
  );
};

/** Cena s9: Terra (y=-2.8, r=0.14) até Lua (y=+5.6, r=0.038) com 30 mini-Terras em escala proporcional!
 *  Faixa vertical centralizada entre y=430px (abaixo do badge) e y=1265px (acima das legendas!). */
export const SpaceScaleSystem: React.FC<{
  scale: number;
  chainProgress: number;
  frame: number;
}> = ({ scale, chainProgress, frame }) => {
  if (scale <= 0.002) return null;

  const earthY = -2.7;
  const moonY = 5.7;
  const earthR = 0.14; // diâmetro = 0.28 u3d => 30 × 0.28 = 8.40 u3d = moonY - earthY!
  const moonR = 0.0382; // 0.14 × 0.273 ≈ 0.0382 u3d (proporção real!)
  const countF = clamp(chainProgress, 0, 1) * 30;

  return (
    <group scale={scale}>
      {/* Linha vertical luminosa de cota conectando Terra e Lua */}
      <mesh position={[0, (earthY + moonY) / 2, -0.05]}>
        <cylinderGeometry args={[0.022, 0.022, moonY - earthY, 6]} />
        <meshBasicMaterial color="#4fdcff" transparent opacity={0.42} />
      </mesh>
      {/* Barras de extremidade e cota lateral direita */}
      <mesh position={[0.78, (earthY + moonY) / 2, 0]}>
        <cylinderGeometry args={[0.018, 0.018, moonY - earthY, 6]} />
        <meshBasicMaterial color="#3be37d" transparent opacity={0.68} />
      </mesh>
      {[earthY, moonY].map((yy, i) => (
        <mesh key={`tk-${i}`} position={[0.56, yy, 0]}>
          <boxGeometry args={[0.52, 0.045, 0.045]} />
          <meshBasicMaterial color="#3be37d" />
        </mesh>
      ))}

      {/* TERRA real em escala (com leve halo azul para brilhar no celular) */}
      <group position={[0, earthY, 0]}>
        <mesh>
          <ringGeometry args={[earthR * 1.45, earthR * 2.05, 24]} />
          <meshBasicMaterial color="#4fdcff" transparent opacity={0.55} side={2} />
        </mesh>
        <EarthModel radius={earthR * 1.25} spinDeg={frame * 0.9} showClouds={false} detail={1} />
      </group>

      {/* 30 mini-Terras translúcidas brotando em cascata */}
      {Array.from({ length: 30 }, (_, i) => {
        const local = clamp(countF - i, 0, 1);
        if (local <= 0.01) return null;
        const y = lerp(earthY + earthR, moonY - earthR, i / 29);
        const popScale = local < 0.7 ? (local / 0.7) * 1.18 : lerp(1.18, 1.0, (local - 0.7) / 0.3);
        const isFifth = (i + 1) % 5 === 0;
        return (
          <group key={`me-${i}`} position={[0, y, 0]} scale={popScale}>
            <mesh>
              <icosahedronGeometry args={[earthR * 0.88, 1]} />
              <meshStandardMaterial
                color={isFifth ? "#38bdf8" : "#1d6fe8"}
                emissive={isFifth ? "#4fdcff" : "#14499e"}
                emissiveIntensity={isFifth ? 0.65 : 0.35}
                transparent
                opacity={isFifth ? 0.96 : 0.84}
                flatShading
              />
            </mesh>
            {/* Pequeno continente verde para identificar como "Terra" */}
            <mesh position={[earthR * 0.24, earthR * 0.12, earthR * 0.78]}>
              <dodecahedronGeometry args={[earthR * 0.36, 0]} />
              <meshStandardMaterial color="#3be37d" roughness={0.8} flatShading />
            </mesh>
            {isFifth ? (
              <mesh position={[0.42, 0, 0]}>
                <boxGeometry args={[0.26, 0.032, 0.032]} />
                <meshBasicMaterial color="#ffd166" />
              </mesh>
            ) : null}
          </group>
        );
      })}

      {/* LUA real em escala (minúscula + anel marcador ciano para apontar à lupa 2D!) */}
      <group position={[0, moonY, 0]}>
        <mesh>
          <ringGeometry args={[moonR * 2.8, moonR * 4.4, 20]} />
          <meshBasicMaterial color="#fff3b0" transparent opacity={0.72} side={2} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[moonR * 1.35, 1]} />
          <meshStandardMaterial color={PALETTE.moonBase} emissive="#fff8dc" emissiveIntensity={0.9} flatShading />
        </mesh>
      </group>
    </group>
  );
};

/** Cena s15: Rotação da Terra (time-lapse ~6 h = 90°) e deriva aparente da Lua (~14,5°/h). */
export const EarthRotationSystem: React.FC<{
  scale: number;
  spinDeg: number;
  trailProgress: number;
}> = ({ scale, spinDeg, trailProgress }) => {
  if (scale <= 0.002) return null;

  const arcSteps = 22;
  const visibleSteps = Math.floor(clamp(trailProgress, 0, 1) * arcSteps);
  // Arco mais compacto para permanecer 100% dentro da largura 9:16 em toda a órbita!
  const moonAngle = lerp(0.58, 2.56, clamp(trailProgress, 0, 1));
  const moonX = Math.cos(moonAngle) * 2.35;
  const moonY = 1.05 + Math.sin(moonAngle) * 2.15;

  return (
    <group position={[0, -0.35, 0]} scale={scale}>
      {/* Terra herói inclinada girando */}
      <EarthModel
        radius={1.55}
        spinDeg={spinDeg}
        tiltDeg={23.4}
        showClouds
        showAxis
        showObserverPin
        detail={2}
      />

      {/* Anel equatorial com seta curva mostrando giro para leste (+x na frente) */}
      <group rotation={[Math.PI / 2, -0.25, -23.4 * (Math.PI / 180)]}>
        <mesh rotation={[0, 0, -0.7]}>
          <torusGeometry args={[2.06, 0.052, 6, 28, Math.PI * 0.85]} />
          <meshBasicMaterial color="#f8c815" transparent opacity={0.92} />
        </mesh>
      </group>
      {/* Ponta da seta de giro */}
      <mesh position={[1.72, 0.38, 1.12]} rotation={[0.15, 0.45, -1.05]}>
        <coneGeometry args={[0.16, 0.4, 7]} />
        <meshStandardMaterial color="#f8c815" emissive="#f8c815" emissiveIntensity={0.6} flatShading />
      </mesh>

      {/* Arco tracejado da deriva aparente lunar no céu */}
      {Array.from({ length: arcSteps }, (_, i) => {
        if (i > visibleSteps) return null;
        const a = lerp(0.58, 2.56, i / (arcSteps - 1));
        const px = Math.cos(a) * 2.35;
        const py = 1.05 + Math.sin(a) * 2.15;
        return (
          <mesh key={`tr-${i}`} position={[px, py, -1.1]}>
            <sphereGeometry args={[0.062, 6, 6]} />
            <meshBasicMaterial color="#fff3b0" transparent opacity={0.45 + 0.5 * (i / arcSteps)} />
          </mesh>
        );
      })}

      {/* Lua esquemática percorrendo o arco aparente */}
      <MoonModel position={[moonX, moonY, -1.1]} radius={0.38} glowBoost={1.15} showHalo />
    </group>
  );
};
