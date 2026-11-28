import { useCurrentFrame } from "remotion";
import { Earth } from "./Earth";
import { Moon } from "./Moon";
import { Observatory } from "./Observatory";
import { OrbitRing, OrbitTicks } from "./OrbitRing";
import { RecessionArrow } from "./RecessionArrow";
import { Sun } from "./Sun";
import { TideBulge } from "./Tide";
import { EARTH, MOON, ORBIT_R, isVisible, track } from "../data/scenes";
import { PALETTE } from "../theme";
import { clamp, pulse } from "../utils/animation";

// Cenário persistente lido das trilhas no frame GLOBAL: mesma Terra, mesma Lua e mesmo anel
// em todos os cortes. Cada objeto anima por função pura do frame (sem useFrame).

/** Posição da Lua na órbita (plano XY, ângulo em rad, 0 = à direita). */
export const moonPosition = (angle: number, radius: number): [number, number, number] => [
  Math.cos(angle) * radius,
  EARTH.y + Math.sin(angle) * radius,
  0,
];

export const World: React.FC = () => {
  const frame = useCurrentFrame();

  const orbit = track("moon.orbitAngle", frame);
  const drift = track("moon.spinDrift", frame);
  const radius = track("moon.orbitRadius", frame, ORBIT_R);
  const earthSpin = track("earth.spinAngle", frame);
  const refOpacity = track("refLine.opacity", frame, 1);
  const tideAppear = track("tide.appear", frame);
  const tidePulse = track("tide.pulse", frame);
  const laser = track("laser.opacity", frame);
  const arrow = track("recession.scale", frame);

  const moonPos = moonPosition(orbit, radius);
  const moonVisible = isVisible("moon", frame);
  // Marca da face sempre em direção à Terra mantém o "relógio travado"; o drift (cena 1) mostra
  // o giro livre que a narrativa denuncia.
  const moonSpin = drift; // a face marcada encara o observador; o drift da cena 1 mostra o giro extra
  const earthVisible = isVisible("earth", frame);
  const tideVisible = isVisible("tide", frame);
  const obsVisible = isVisible("observatory", frame);
  const laserVisible = isVisible("laser", frame);
  const arrowVisible = isVisible("recession", frame);
  const ringVisible = isVisible("orbitRing", frame);
  const sunVisible = isVisible("sun", frame);

  // Posição do observatório: em cima da Terra, do lado que "olha" para a Lua.
  const obsAngle = orbit + Math.PI * 0.08;
  const obsPos: [number, number, number] = [
    Math.cos(obsAngle) * (EARTH.radius + 0.02),
    EARTH.y + Math.sin(obsAngle) * (EARTH.radius + 0.02),
    0,
  ];

  return (
    <group>
      {sunVisible ? <Sun position={[-0.9, 4.6, -2.2]} radius={0.62} /> : null}

      {/* anel de órbita + marcas */}
      {ringVisible ? (
        <group>
          <OrbitRing radius={radius} opacity={0.42} />
          <OrbitTicks radius={radius} appear={tideAppear > 0 ? 1 : 0} />
        </group>
      ) : null}

      {/* linha Terra–Lua tracejada: prova que a face marcada encara a Terra */}
      {refOpacity > 0.01 ? (
        <group>
          {Array.from({ length: 16 }).map((_, i) => {
            const t = (i + 0.5) / 16;
            const x = moonPos[0] * t;
            const y = EARTH.y + (moonPos[1] - EARTH.y) * t;
            return (
              <mesh key={i} position={[x, y, 0.02]} scale={0.028 * refOpacity}>
                <icosahedronGeometry args={[1, 0]} />
                <meshBasicMaterial color={PALETTE.atmosphere} transparent opacity={0.55 * refOpacity} />
              </mesh>
            );
          })}
        </group>
      ) : null}

      {earthVisible ? <Earth radius={EARTH.radius} spin={earthSpin} position={[0, EARTH.y, 0]} /> : null}

      {moonVisible ? (
        <Moon radius={MOON.radius} spin={moonSpin} position={moonPos} highlight={1 + 0.7 * pulse(frame, 40)} />
      ) : null}

      {/* maré: bojos apontados para a Lua + pulso no "travou" */}
      {tideVisible ? (
        <TideBulge earthRadius={EARTH.radius} axisAngle={orbit + Math.PI} appear={clamp(tideAppear, 0, 1)} pulse={clamp(tidePulse, 0, 1)} />
      ) : null}

      {obsVisible ? <Observatory position={obsPos} aim={obsAngle - Math.PI / 2} appear={clamp(track("observatory.appear", frame, 1), 0, 1)} /> : null}

      {/* laser do observatório até o refletor na Lua (cena 5) */}
      {laserVisible && laser > 0.01 ? (
        <LaserBeam from={obsPos} to={moonPos} opacity={clamp(laser, 0, 1)} frame={frame} />
      ) : null}

      {arrowVisible ? <RecessionArrow angle={orbit} radius={radius + MOON.radius + 0.1} scale={clamp(arrow, 0, 1)} /> : null}
    </group>
  );
};

import { Laser } from "./Laser";
const LaserBeam = Laser;
