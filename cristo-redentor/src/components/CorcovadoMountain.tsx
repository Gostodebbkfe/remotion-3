import { useMemo } from "react";
import { CatmullRomCurve3, DoubleSide, ExtrudeGeometry, Shape, Vector3 } from "three";
import { useCurrentFrame } from "remotion";
import { isVisible, track } from "../data/scenes";
import { MATTE, METAL, PALETTE } from "../theme";
import { clamp, lerp, rand } from "../utils/animation";
import { Arrow3D } from "./Arrow3D";

// Montanha do Corcovado low-poly com encosta de Mata Atlântica, corte transversal do granito,
// estrada de ferro de cremalheira e vagão de obra subindo até o platô.

const RAIL_POINTS = [
  new Vector3(-3.35, -3.15, 1.35),
  new Vector3(-2.65, -2.1, 1.15),
  new Vector3(-1.95, -1.05, 0.85),
  new Vector3(-1.35, -0.1, 0.55),
];

export const CorcovadoMountain: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = clamp(track("corcovado.scale", frame, 1), 0, 1.1);
  const cutaway = clamp(track("rock.cutaway", frame, 0), 0, 1);
  const slopeAlert = clamp(track("slope.alert", frame, 0), 0, 1);
  const railBuild = clamp(track("railway.build", frame, 0), 0, 1);
  const trainClimb = clamp(track("train.climb", frame, 0), 0, 1);
  const depotScale = clamp(track("depot.scale", frame, 0), 0, 1.15);
  const summaryPulse = track("summary.pulse", frame, 0);
  const rockGlow = summaryPulse > 0.05 && summaryPulse < 1.1 ? Math.sin(summaryPulse * Math.PI) * 0.35 : 0;

  // Perfil escarpado do Corcovado extrudado em Z (com metade frontal recuando quando cutaway > 0)
  const { backRockGeo, frontRockGeo, cutFaceGeo } = useMemo(() => {
    const sh = new Shape();
    sh.moveTo(-4.1, -3.5);
    sh.lineTo(-3.4, -2.1);
    sh.lineTo(-2.3, -0.75);
    sh.lineTo(-1.35, 0.0);
    sh.lineTo(1.35, 0.0);
    sh.lineTo(2.15, -0.85);
    sh.lineTo(2.85, -2.35);
    sh.lineTo(3.35, -3.5);
    sh.closePath();

    const back = new ExtrudeGeometry(sh, { depth: 2.3, bevelEnabled: false });
    back.translate(0, 0, -2.3);

    const front = new ExtrudeGeometry(sh, { depth: 2.1, bevelEnabled: false });
    const face = new ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: false });
    return { backRockGeo: back, frontRockGeo: front, cutFaceGeo: face };
  }, []);

  const railCurve = useMemo(() => new CatmullRomCurve3(RAIL_POINTS), []);

  // Dormentes ao longo do trilho
  const sleepers = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => {
      const u = i / 17;
      const pt = railCurve.getPointAt(u);
      const tan = railCurve.getTangentAt(u);
      const angleZ = Math.atan2(tan.y, tan.x);
      return { u, pos: [pt.x, pt.y, pt.z] as [number, number, number], angleZ };
    });
  }, [railCurve]);

  // Árvores low-poly da Mata Atlântica nas encostas inferiores
  const trees = useMemo(() => {
    const coords: Array<[number, number, number, number]> = [
      [-3.5, -2.8, 1.6, 0.55],
      [-2.9, -2.4, -0.9, 0.65],
      [-2.3, -1.7, -1.4, 0.52],
      [2.35, -1.6, 1.1, 0.58],
      [2.75, -2.4, 0.6, 0.68],
      [2.5, -2.1, -1.1, 0.6],
      [3.05, -2.9, -0.4, 0.62],
      [-3.1, -3.0, 0.2, 0.58],
      [1.85, -1.1, 1.35, 0.46],
      [-1.95, -1.35, 1.45, 0.45],
    ];
    return coords.map(([x, y, z, s], idx) => ({
      pos: [x, y, z] as [number, number, number],
      scale: s * (0.9 + 0.2 * rand(`tree-${idx}`)),
      dark: idx % 2 === 0,
    }));
  }, []);

  const trainU = clamp(trainClimb, 0.02, 0.96);
  const trainPos = railCurve.getPointAt(trainU);
  const trainTan = railCurve.getTangentAt(trainU);
  const trainRotZ = Math.atan2(trainTan.y, trainTan.x);

  return (
    <group scale={scale}>
      {/* Base de maquete escura */}
      <mesh position={[0, -3.72, -0.1]} receiveShadow>
        <boxGeometry args={[8.8, 0.44, 5.2]} />
        <meshStandardMaterial color={PALETTE.pedestalBase} {...MATTE} />
      </mesh>

      {/* Metade traseira do maciço de granito (sempre sólida) */}
      <mesh geometry={backRockGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={PALETTE.granite}
          emissive={PALETTE.accent}
          emissiveIntensity={rockGlow}
          {...MATTE}
        />
      </mesh>

      {/* Face interna cristalina do granito revelada pelo corte transversal */}
      {cutaway > 0.01 ? (
        <group position={[0, 0, -0.02]}>
          <mesh geometry={cutFaceGeo} receiveShadow>
            <meshStandardMaterial
              color={PALETTE.graniteCut}
              emissive="#4fdcff"
              emissiveIntensity={0.08 * cutaway + rockGlow}
              {...MATTE}
            />
          </mesh>
          {/* Veios geológicos do maciço de granito */}
          {[-0.9, -0.3, 0.35, 0.95].map((vx, i) => (
            <mesh key={i} position={[vx, -1.4 - i * 0.28, 0.05]} rotation={[0, 0, 0.22 * (i % 2 === 0 ? 1 : -1)]}>
              <boxGeometry args={[1.35, 0.06, 0.04]} />
              <meshStandardMaterial color={PALETTE.graniteDark} {...MATTE} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Metade frontal do granito (abre/desliza suavemente durante o corte da Cena 3) */}
      {cutaway < 0.99 ? (
        <mesh
          geometry={frontRockGeo}
          position={[0, 0, lerp(0, 0.35, cutaway)]}
          scale={[1, 1, Math.max(0.02, 1 - cutaway)]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={PALETTE.granite}
            transparent={cutaway > 0.02}
            opacity={1 - cutaway * 0.92}
            {...MATTE}
          />
        </mesh>
      ) : null}

      {/* Platô superior de rocha viva */}
      <mesh position={[0, 0.03, -0.15]} receiveShadow>
        <cylinderGeometry args={[1.42, 1.55, 0.12, 8]} />
        <meshStandardMaterial color={PALETTE.graniteCut} {...MATTE} />
      </mesh>

      {/* Mata Atlântica nas encostas */}
      {trees.map((t, i) => {
        if (cutaway > 0.5 && t.pos[2] > 0.2) return null;
        return (
          <group key={i} position={t.pos} scale={t.scale}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.12, 0.5, 6]} />
              <meshStandardMaterial color={PALETTE.railWood} {...MATTE} />
            </mesh>
            <mesh position={[0, 0.85, 0]} castShadow>
              <icosahedronGeometry args={[0.62, 0]} />
              <meshStandardMaterial color={t.dark ? PALETTE.forestDark : PALETTE.forest} {...MATTE} />
            </mesh>
          </group>
        );
      })}

      {/* Alerta de inclinação íngreme (Cena 2: caminhão não sobe) */}
      {isVisible("steepSlopeMarker", frame) && slopeAlert > 0.01 ? (
        <group>
          <Arrow3D
            from={[-2.95, -2.35, 1.55]}
            dir={[0.62, 0.78, -0.18]}
            length={2.35}
            radius={0.085}
            color={PALETTE.negative}
            scale={slopeAlert}
            emissive={0.45}
          />
        </group>
      ) : null}

      {/* Estrada de Ferro do Corcovado (trilho dentado de cremalheira) */}
      {isVisible("cogRailway", frame) && railBuild > 0.01 ? (
        <group>
          {sleepers.map((sl, i) => {
            if (sl.u > railBuild) return null;
            return (
              <group key={i} position={sl.pos} rotation={[0, 0, sl.angleZ]}>
                {/* Dormente */}
                <mesh castShadow>
                  <boxGeometry args={[0.12, 0.06, 0.44]} />
                  <meshStandardMaterial color={PALETTE.railWood} {...MATTE} />
                </mesh>
                {/* Trilhos laterais + cremalheira central */}
                <mesh position={[0, 0.05, 0.15]}>
                  <boxGeometry args={[0.24, 0.04, 0.04]} />
                  <meshStandardMaterial color={PALETTE.concrete} {...METAL} />
                </mesh>
                <mesh position={[0, 0.05, -0.15]}>
                  <boxGeometry args={[0.24, 0.04, 0.04]} />
                  <meshStandardMaterial color={PALETTE.concrete} {...METAL} />
                </mesh>
                <mesh position={[0, 0.055, 0]}>
                  <boxGeometry args={[0.16, 0.05, 0.06]} />
                  <meshStandardMaterial color={PALETTE.copper} {...METAL} />
                </mesh>
              </group>
            );
          })}
        </group>
      ) : null}

      {/* Trenzinho de cremalheira carregado com cimento e vergalhões */}
      {isVisible("cargoTrain", frame) && railBuild > 0.25 ? (
        <group position={[trainPos.x, trainPos.y + 0.2, trainPos.z]} rotation={[0, 0, trainRotZ]}>
          {/* Chassi e cabine */}
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[0.78, 0.3, 0.42]} />
            <meshStandardMaterial color={PALETTE.trainRed} {...MATTE} />
          </mesh>
          <mesh position={[0.2, 0.36, 0]} castShadow>
            <boxGeometry args={[0.32, 0.24, 0.38]} />
            <meshStandardMaterial color={PALETTE.soapstone} {...MATTE} />
          </mesh>
          {/* Carga: sacos de cimento + feixe de vergalhões de aço */}
          <mesh position={[-0.16, 0.34, 0.08]} castShadow>
            <boxGeometry args={[0.28, 0.14, 0.16]} />
            <meshStandardMaterial color={PALETTE.concrete} {...MATTE} />
          </mesh>
          <mesh position={[-0.16, 0.35, -0.1]} rotation={[0, 0, 0.08]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 0.42, 6]} />
            <meshStandardMaterial color={PALETTE.rebar} {...METAL} />
          </mesh>
          {/* Rodas dentadas */}
          {[-0.24, 0.24].map((wx, wi) => (
            <mesh key={wi} position={[wx, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.46, 10]} />
              <meshStandardMaterial color={PALETTE.graniteDark} {...METAL} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Pequeno canteiro / grua compacta instalada no topo (Cena 2 -> Cena 3) */}
      {isVisible("workDepot", frame) && depotScale > 0.01 ? (
        <group position={[-1.02, 0.08, -0.25]} scale={depotScale}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.48, 0.32, 0.42]} />
            <meshStandardMaterial color={PALETTE.railWood} {...MATTE} />
          </mesh>
          {/* Mini grua de içamento */}
          <mesh position={[0.12, 0.65, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.045, 1.1, 6]} />
            <meshStandardMaterial color={PALETTE.warning} {...METAL} />
          </mesh>
          <mesh position={[0.38, 1.12, 0]} rotation={[0, 0, -0.32]} castShadow>
            <boxGeometry args={[0.68, 0.05, 0.05]} />
            <meshStandardMaterial color={PALETTE.warning} {...METAL} />
          </mesh>
        </group>
      ) : null}

      {/* Nuvens baixas orbitando o pico de 710 m */}
      {isVisible("clouds", frame) ? (
        <CloudsRing frame={frame} />
      ) : null}
    </group>
  );
};

const CloudsRing: React.FC<{ frame: number }> = ({ frame }) => {
  const golden = clamp(track("sun.goldenHour", frame, 0), 0, 1);
  const storm = clamp(track("sky.storm", frame, 0), 0, 1);
  const color = storm > 0.3 ? "#4b5c73" : golden > 0.3 ? "#ffe4bd" : "#ffffff";

  const clouds = [
    { baseAngle: 0.3, r: 4.4, y: -1.15, s: 0.55 },
    { baseAngle: 1.9, r: 4.8, y: -1.65, s: 0.68 },
    { baseAngle: 3.5, r: 4.2, y: -0.95, s: 0.5 },
    { baseAngle: 5.0, r: 4.6, y: -1.45, s: 0.62 },
  ];

  return (
    <group>
      {clouds.map((c, i) => {
        const ang = c.baseAngle + frame * 0.0022 * (i % 2 === 0 ? 1 : -0.8);
        const x = Math.cos(ang) * c.r;
        const z = Math.sin(ang) * c.r * 0.65 - 0.5;
        return (
          <group key={i} position={[x, c.y, z]} scale={c.s}>
            <mesh position={[0, 0, 0]}>
              <icosahedronGeometry args={[0.75, 0]} />
              <meshStandardMaterial color={color} transparent opacity={0.86} {...MATTE} />
            </mesh>
            <mesh position={[0.58, -0.1, 0.1]}>
              <icosahedronGeometry args={[0.52, 0]} />
              <meshStandardMaterial color={color} transparent opacity={0.86} {...MATTE} />
            </mesh>
            <mesh position={[-0.55, -0.12, -0.08]}>
              <icosahedronGeometry args={[0.48, 0]} />
              <meshStandardMaterial color={color} transparent opacity={0.86} {...MATTE} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

void DoubleSide;
