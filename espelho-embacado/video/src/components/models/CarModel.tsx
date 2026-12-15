import type React from "react";
import { PALETTE } from "../../theme";

// Carro 3D low-poly estilizado (orientação local: frente = +x, cima = +y, esquerda = -z).
// yaw = 0° => avança em +x; yaw = +90° => avança em -z (curva à esquerda no diorama!).

export type CarModelProps = {
  position?: [number, number, number];
  /** Ângulo Y em graus (0 = +x, 90 = -z). */
  yawDeg?: number;
  scale?: number;
  color?: string;
  darkColor?: string;
  opacity?: number;
  /** Rotação acumulada das rodas em radianos. */
  wheelSpin?: number;
  /** Mostra cones volumétricos de faróis na estrada. */
  headlights?: boolean;
};

export const CarModel: React.FC<CarModelProps> = ({
  position = [0, 0.04, 3.2],
  yawDeg = 0,
  scale = 1,
  color = PALETTE.carMain,
  darkColor = PALETTE.carMainDark,
  opacity = 1,
  wheelSpin = 0,
  headlights = true,
}) => {
  if (scale <= 0.002 || opacity <= 0.01) return null;

  const transparent = opacity < 0.99;
  const matProps = { transparent, opacity, flatShading: true as const };

  return (
    <group position={position} rotation={[0, (yawDeg * Math.PI) / 180, 0]} scale={scale}>
      {/* Sombra de contato sob o chassi */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.55, 1.32]} />
        <meshBasicMaterial color="#040812" transparent opacity={0.44 * opacity} depthWrite={false} />
      </mesh>

      {/* ==================== CARROCERIA INFERIOR ==================== */}
      {/* Saia / assoalho escuro */}
      <mesh position={[0, 0.25, 0]} castShadow={!transparent}>
        <boxGeometry args={[2.16, 0.12, 1.06]} />
        <meshStandardMaterial color="#1f2736" roughness={0.9} {...matProps} />
      </mesh>
      {/* Bloco principal da carroceria */}
      <mesh position={[0, 0.44, 0]} castShadow={!transparent} receiveShadow>
        <boxGeometry args={[2.18, 0.34, 1.08]} />
        <meshStandardMaterial color={color} roughness={0.62} {...matProps} />
      </mesh>
      {/* Capô frontal levemente inclinado */}
      <mesh position={[0.72, 0.56, 0]} rotation={[0, 0, -0.14]} castShadow={!transparent}>
        <boxGeometry args={[0.76, 0.16, 1.04]} />
        <meshStandardMaterial color={color} roughness={0.62} {...matProps} />
      </mesh>
      {/* Friso lateral esportivo */}
      {[-0.548, 0.548].map((sz, i) => (
        <mesh key={`fr-${i}`} position={[0, 0.4, sz]}>
          <boxGeometry args={[1.65, 0.055, 0.02]} />
          <meshStandardMaterial color={darkColor} roughness={0.7} {...matProps} />
        </mesh>
      ))}
      {/* Maçanetas */}
      {[-0.556, 0.556].map((sz, i) => (
        <group key={`hd-${i}`}>
          <mesh position={[0.04, 0.52, sz]}>
            <boxGeometry args={[0.13, 0.028, 0.022]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.45} {...matProps} />
          </mesh>
          <mesh position={[-0.42, 0.52, sz]}>
            <boxGeometry args={[0.12, 0.028, 0.022]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.45} {...matProps} />
          </mesh>
        </group>
      ))}

      {/* Para-choque dianteiro + grade + placa */}
      <mesh position={[1.11, 0.32, 0]} castShadow={!transparent}>
        <boxGeometry args={[0.14, 0.2, 1.1]} />
        <meshStandardMaterial color="#252e3f" roughness={0.82} {...matProps} />
      </mesh>
      <mesh position={[1.1, 0.44, 0]}>
        <boxGeometry args={[0.04, 0.13, 0.56]} />
        <meshStandardMaterial color="#171e2b" roughness={0.75} {...matProps} />
      </mesh>
      <mesh position={[1.125, 0.44, 0]}>
        <boxGeometry args={[0.02, 0.028, 0.5]} />
        <meshStandardMaterial color="#d8e0ec" roughness={0.4} {...matProps} />
      </mesh>
      <mesh position={[1.185, 0.31, 0]}>
        <boxGeometry args={[0.016, 0.075, 0.28]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} {...matProps} />
      </mesh>

      {/* Para-choque traseiro + escapamento + placa */}
      <mesh position={[-1.11, 0.32, 0]} castShadow={!transparent}>
        <boxGeometry args={[0.14, 0.2, 1.1]} />
        <meshStandardMaterial color="#252e3f" roughness={0.82} {...matProps} />
      </mesh>
      <mesh position={[-1.185, 0.34, 0]}>
        <boxGeometry args={[0.016, 0.075, 0.28]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.6} {...matProps} />
      </mesh>
      <mesh position={[-1.17, 0.22, -0.32]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.032, 0.032, 0.1, 6]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.45} {...matProps} />
      </mesh>

      {/* ==================== CABINE + VIDROS + TETO ==================== */}
      {/* Núcleo interno escuro da cabine */}
      <mesh position={[-0.14, 0.77, 0]} castShadow={!transparent}>
        <boxGeometry args={[1.16, 0.34, 0.9]} />
        <meshStandardMaterial color={PALETTE.carGlassDark} roughness={0.55} {...matProps} />
      </mesh>
      {/* Teto pintado + leve chanfro */}
      <mesh position={[-0.16, 0.965, 0]} castShadow={!transparent} receiveShadow>
        <boxGeometry args={[1.08, 0.085, 0.92]} />
        <meshStandardMaterial color={color} roughness={0.6} {...matProps} />
      </mesh>
      {/* Rack discreto de teto + antena */}
      {[-0.36, 0.36].map((rz, i) => (
        <mesh key={`rk-${i}`} position={[-0.16, 1.03, rz]}>
          <boxGeometry args={[0.78, 0.032, 0.04]} />
          <meshStandardMaterial color="#2c374b" roughness={0.7} {...matProps} />
        </mesh>
      ))}
      <mesh position={[-0.56, 1.07, 0]} rotation={[0, 0, 0.38]}>
        <cylinderGeometry args={[0.01, 0.018, 0.16, 5]} />
        <meshStandardMaterial color="#1f2736" roughness={0.7} {...matProps} />
      </mesh>

      {/* Para-brisa inclinado com brilho */}
      <mesh position={[0.45, 0.76, 0]} rotation={[0, 0, 0.56]}>
        <boxGeometry args={[0.04, 0.42, 0.84]} />
        <meshStandardMaterial
          color={PALETTE.carGlass}
          emissive="#4da6e8"
          emissiveIntensity={0.2}
          roughness={0.22}
          {...matProps}
        />
      </mesh>
      {/* Vidro traseiro inclinado */}
      <mesh position={[-0.74, 0.77, 0]} rotation={[0, 0, -0.46]}>
        <boxGeometry args={[0.04, 0.39, 0.82]} />
        <meshStandardMaterial color="#488ab8" roughness={0.28} {...matProps} />
      </mesh>
      {/* Vidros laterais + coluna B */}
      {[-0.458, 0.458].map((wz, i) => (
        <group key={`win-${i}`}>
          <mesh position={[0.06, 0.77, wz]}>
            <boxGeometry args={[0.46, 0.27, 0.025]} />
            <meshStandardMaterial
              color={PALETTE.carGlass}
              emissive="#3b82c4"
              emissiveIntensity={0.18}
              roughness={0.22}
              {...matProps}
            />
          </mesh>
          <mesh position={[-0.42, 0.77, wz]}>
            <boxGeometry args={[0.38, 0.27, 0.025]} />
            <meshStandardMaterial color="#5ea9dc" roughness={0.24} {...matProps} />
          </mesh>
          {/* Coluna B pintada */}
          <mesh position={[-0.19, 0.78, wz * 1.01]}>
            <boxGeometry args={[0.08, 0.34, 0.04]} />
            <meshStandardMaterial color={darkColor} roughness={0.65} {...matProps} />
          </mesh>
          {/* Retrovisor lateral */}
          <mesh position={[0.36, 0.64, wz * 1.32]} castShadow={!transparent}>
            <boxGeometry args={[0.09, 0.075, 0.14]} />
            <meshStandardMaterial color={color} roughness={0.65} {...matProps} />
          </mesh>
        </group>
      ))}
      {/* Colunas A dianteiras */}
      {[-0.44, 0.44].map((pz, i) => (
        <mesh key={`pa-${i}`} position={[0.42, 0.78, pz]} rotation={[0, 0, 0.56]}>
          <boxGeometry args={[0.055, 0.42, 0.06]} />
          <meshStandardMaterial color={color} roughness={0.62} {...matProps} />
        </mesh>
      ))}

      {/* ==================== FARÓIS & LANTERNAS ==================== */}
      {[-0.37, 0.37].map((lz, i) => (
        <group key={`hl-${i}`}>
          {/* Farol dianteiro */}
          <mesh position={[1.1, 0.47, lz]}>
            <boxGeometry args={[0.05, 0.11, 0.2]} />
            <meshStandardMaterial
              color="#fff8d6"
              emissive="#ffe28a"
              emissiveIntensity={headlights ? 1.5 : 0.2}
              roughness={0.2}
              {...matProps}
            />
          </mesh>
          {/* Cone volumétrico de luz na estrada */}
          {headlights && !transparent ? (
            <mesh position={[2.35, 0.32, lz * 1.05]} rotation={[0, 0, Math.PI / 2 + 0.09]}>
              <coneGeometry args={[0.48, 2.55, 10, 1, true]} />
              <meshBasicMaterial color="#ffeaa0" transparent opacity={0.14} depthWrite={false} side={2} />
            </mesh>
          ) : null}
          {/* Lanterna traseira */}
          <mesh position={[-1.1, 0.48, lz]}>
            <boxGeometry args={[0.048, 0.11, 0.22]} />
            <meshStandardMaterial
              color="#ff4d4f"
              emissive="#ff2a2e"
              emissiveIntensity={0.95}
              roughness={0.3}
              {...matProps}
            />
          </mesh>
        </group>
      ))}

      {/* ==================== 4 RODAS COM CALOTAS GIRATÓRIAS ==================== */}
      {[
        [0.66, 0.22, 0.53],
        [0.66, 0.22, -0.53],
        [-0.66, 0.22, 0.53],
        [-0.66, 0.22, -0.53],
      ].map(([wx, wy, wz], i) => (
        <group key={`wh-${i}`} position={[wx, wy, wz]}>
          {/* Arco de para-lama */}
          <mesh position={[0, 0.14, wz > 0 ? -0.02 : 0.02]}>
            <boxGeometry args={[0.52, 0.14, 0.14]} />
            <meshStandardMaterial color="#18202c" roughness={0.9} {...matProps} />
          </mesh>
          {/* Conjunto giratório */}
          <group rotation={[0, 0, -wheelSpin]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow={!transparent}>
              <cylinderGeometry args={[0.22, 0.22, 0.17, 10]} />
              <meshStandardMaterial color={PALETTE.tire} roughness={0.92} {...matProps} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.125, 0.125, 0.184, 8]} />
              <meshStandardMaterial color={PALETTE.rim} roughness={0.42} metalness={0.3} {...matProps} />
            </mesh>
            {/* Raio da calota (torna o giro visível!) */}
            <mesh position={[0, 0, wz > 0 ? 0.095 : -0.095]}>
              <boxGeometry args={[0.19, 0.036, 0.015]} />
              <meshStandardMaterial color="#475569" roughness={0.5} {...matProps} />
            </mesh>
            <mesh position={[0, 0, wz > 0 ? 0.095 : -0.095]} rotation={[0, 0, Math.PI / 2]}>
              <boxGeometry args={[0.19, 0.036, 0.015]} />
              <meshStandardMaterial color="#475569" roughness={0.5} {...matProps} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};
