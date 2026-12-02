import { useMemo } from "react";
import {
  BufferGeometry,
  CatmullRomCurve3,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Quaternion,
  Shape,
  TubeGeometry,
  Vector3,
} from "three";
import { useCurrentFrame } from "remotion";
import { isVisible, track } from "../data/scenes";
import { MATTE, METAL, PALETTE } from "../theme";
import { clamp, lerp, rand } from "../utils/animation";
import { Arrow3D } from "./Arrow3D";

// Altura exata da superfície superior da rocha de granito em função de x.
// Qualquer árvore, arbusto, mirante ou trilho usa slopeHeightAt(x) para nunca entrar na rocha!
export const slopeHeightAt = (x: number): number => {
  const pts: Array<[number, number]> = [
    [-4.1, -3.5],
    [-3.4, -2.1],
    [-2.3, -0.75],
    [-1.45, 0.0],
    [1.45, 0.0],
    [2.15, -0.85],
    [2.85, -2.35],
    [3.35, -3.5],
  ];
  if (x <= pts[0][0]) return pts[0][1];
  if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (x >= x0 && x <= x1) {
      const t = (x - x0) / (x1 - x0);
      return y0 + t * (y1 - y0);
    }
  }
  return 0;
};

// Inclinação da encosta (derivada dy/dx aproximada) para apoiar sapatas/vegetação
const slopeNormalAngle = (x: number): number => {
  const dx = 0.08;
  const dy = slopeHeightAt(x + dx) - slopeHeightAt(x - dx);
  return Math.atan2(dy, 2 * dx);
};

// Pontos da Estrada de Ferro do Corcovado subindo POR FORA da encosta rochosa:
// para cada x, o leito do trilho fica em slopeHeightAt(x) + folga positiva de lastro/viaduto,
// serpenteando da face frontal-esquerda até a estação de desembarque na lateral do platô.
const RAIL_CONTROL_XS = [-3.72, -3.15, -2.55, -1.98, -1.52, -1.16];
const RAIL_CONTROL_ZS = [1.58, 1.32, 1.02, 0.72, 0.46, 0.34];
const RAIL_CLEARANCES = [0.22, 0.25, 0.26, 0.25, 0.16, 0.12];

export const RAIL_POINTS = RAIL_CONTROL_XS.map(
  (rx, i) => new Vector3(rx, slopeHeightAt(rx) + RAIL_CLEARANCES[i], RAIL_CONTROL_ZS[i]),
);

const UP = new Vector3(0, 1, 0);

// Constrói uma malha facetada orgânica de penhasco a partir de anéis concêntricos empilhados
function buildFacetedCliffGeometry(frontHalf: boolean): BufferGeometry {
  // Níveis de altitude de baixo (-3.5) até o topo (0.0)
  const levels = [
    { y: -3.5, rxLeft: 4.12, rxRight: 3.38, rzFront: 2.08, rzBack: 2.28, jag: 0.24 },
    { y: -2.65, rxLeft: 3.68, rxRight: 3.02, rzFront: 1.92, rzBack: 2.1, jag: 0.22 },
    { y: -1.75, rxLeft: 3.08, rxRight: 2.58, rzFront: 1.68, rzBack: 1.84, jag: 0.18 },
    { y: -0.85, rxLeft: 2.38, rxRight: 2.18, rzFront: 1.42, rzBack: 1.56, jag: 0.12 },
    { y: 0.0, rxLeft: 1.48, rxRight: 1.48, rzFront: 1.18, rzBack: 1.26, jag: 0.04 },
  ];

  const segs = 16;
  // Ângulos de cada metade para permitir que a metade frontal (z >= 0) abra no cutaway da Cena 3:
  // frontHalf cobre theta de 0 .. PI (z >= 0), backHalf cobre PI .. 2*PI (z <= 0)
  const startAngle = frontHalf ? 0 : Math.PI;
  const endAngle = frontHalf ? Math.PI : Math.PI * 2;

  const ringVertices: Vector3[][] = levels.map((lv, li) => {
    const row: Vector3[] = [];
    for (let si = 0; si <= segs; si++) {
      const u = si / segs;
      const theta = startAngle + u * (endAngle - startAngle);
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      const rx = cosT < 0 ? lv.rxLeft : lv.rxRight;
      const rz = sinT >= 0 ? lv.rzFront : lv.rzBack;

      // Perturbação determinística nas faces intermediárias (preserva plano z=0 exato nas pontas si=0 e si=segs)
      const edgePin = si === 0 || si === segs || li === levels.length - 1 ? 0 : 1;
      const radialNoise = 1 + (rand(`cliff-${li}-${si}-${frontHalf ? "f" : "b"}`) - 0.45) * lv.jag * edgePin;

      const x = cosT * rx * radialNoise;
      const z = sinT * rz * radialNoise;
      // Garante que a altura respeite o perfil de referência nas bordas laterais
      const yJitter = li === 0 || li === levels.length - 1 ? 0 : (rand(`cliffy-${li}-${si}`) - 0.5) * 0.1 * edgePin;
      row.push(new Vector3(x, lv.y + yJitter, z));
    }
    return row;
  });

  const positions: number[] = [];
  const pushTri = (a: Vector3, b: Vector3, c: Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };

  // Faces laterais da escarpa
  for (let li = 0; li < levels.length - 1; li++) {
    for (let si = 0; si < segs; si++) {
      const p00 = ringVertices[li][si];
      const p10 = ringVertices[li][si + 1];
      const p01 = ringVertices[li + 1][si];
      const p11 = ringVertices[li + 1][si + 1];
      pushTri(p00, p01, p11);
      pushTri(p00, p11, p10);
    }
  }

  // Tampa superior no platô (y = 0)
  const topCenter = new Vector3(0, 0, 0);
  const topRow = ringVertices[levels.length - 1];
  for (let si = 0; si < segs; si++) {
    pushTri(topCenter, topRow[si], topRow[si + 1]);
  }

  // Tampa inferior na base (y = -3.5)
  const botCenter = new Vector3(0, -3.5, 0);
  const botRow = ringVertices[0];
  for (let si = 0; si < segs; si++) {
    pushTri(botCenter, botRow[si + 1], botRow[si]);
  }

  // Parede do corte transversal em z = 0
  for (let li = 0; li < levels.length - 1; li++) {
    const left0 = ringVertices[li][segs];
    const right0 = ringVertices[li][0];
    const left1 = ringVertices[li + 1][segs];
    const right1 = ringVertices[li + 1][0];
    if (frontHalf) {
      pushTri(right0, right1, left1);
      pushTri(right0, left1, left0);
    } else {
      pushTri(left0, left1, right1);
      pushTri(left0, right1, right0);
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

export const CorcovadoMountain: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = clamp(track("corcovado.scale", frame, 1), 0, 1.1);
  const cutaway = clamp(track("rock.cutaway", frame, 0), 0, 1);
  const slopeAlert = clamp(track("slope.alert", frame, 0), 0, 1);
  const railBuild = clamp(track("railway.build", frame, 0), 0, 1);
  const trainClimb = clamp(track("train.climb", frame, 0), 0, 1);
  const depotScale = clamp(track("depot.scale", frame, 0), 0, 1.15);
  const pedestalRise = clamp(track("pedestal.rise", frame, 0), 0, 1);
  const summaryPulse = track("summary.pulse", frame, 0);
  const rockGlow = summaryPulse > 0.05 && summaryPulse < 1.1 ? Math.sin(summaryPulse * Math.PI) * 0.35 : 0;

  // Geometrias facetadas orgânicas do Corcovado + face de corte geológico
  const { backRockGeo, frontRockGeo, cutFaceGeo } = useMemo(() => {
    const back = buildFacetedCliffGeometry(false);
    const front = buildFacetedCliffGeometry(true);

    const sh = new Shape();
    sh.moveTo(-4.08, -3.5);
    sh.lineTo(-3.65, -2.65);
    sh.lineTo(-3.05, -1.75);
    sh.lineTo(-2.35, -0.85);
    sh.lineTo(-1.46, 0.0);
    sh.lineTo(1.46, 0.0);
    sh.lineTo(2.16, -0.85);
    sh.lineTo(2.56, -1.75);
    sh.lineTo(3.0, -2.65);
    sh.lineTo(3.35, -3.5);
    sh.closePath();
    const face = new ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false });
    return { backRockGeo: back, frontRockGeo: front, cutFaceGeo: face };
  }, []);

  // Curva 3D do trilho de cremalheira + tubos contínuos dos trilhos e lastro elevado sobre pilares
  const { railCurve, leftRailGeo, rightRailGeo, rackRailGeo, ballastBedGeo, sleepers, piers } = useMemo(() => {
    const curve = new CatmullRomCurve3(RAIL_POINTS);

    // Gera curvas paralelas deslocadas lateralmente e acima dos dormentes
    const leftPts: Vector3[] = [];
    const rightPts: Vector3[] = [];
    const rackPts: Vector3[] = [];
    const bedPts: Vector3[] = [];

    for (let i = 0; i <= 40; i++) {
      const u = i / 40;
      const pt = curve.getPointAt(u);
      const tan = curve.getTangentAt(u).normalize();
      const side = new Vector3().crossVectors(tan, UP).normalize();
      const normal = new Vector3().crossVectors(side, tan).normalize();

      leftPts.push(pt.clone().addScaledVector(side, 0.14).addScaledVector(normal, 0.055));
      rightPts.push(pt.clone().addScaledVector(side, -0.14).addScaledVector(normal, 0.055));
      rackPts.push(pt.clone().addScaledVector(normal, 0.058));
      bedPts.push(pt.clone().addScaledVector(normal, -0.04));
    }

    const leftGeo = new TubeGeometry(new CatmullRomCurve3(leftPts), 48, 0.022, 6, false);
    const rightGeo = new TubeGeometry(new CatmullRomCurve3(rightPts), 48, 0.022, 6, false);
    const rackGeo = new TubeGeometry(new CatmullRomCurve3(rackPts), 48, 0.026, 6, false);
    const bedGeo = new TubeGeometry(new CatmullRomCurve3(bedPts), 48, 0.16, 6, false);

    // Dormentes orientados com a tangente 3D real da curva
    const slList = Array.from({ length: 24 }, (_, i) => {
      const u = i / 23;
      const pt = curve.getPointAt(u);
      const tan = curve.getTangentAt(u).normalize();
      const quat = new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), tan);
      return {
        u,
        pos: [pt.x, pt.y + 0.015, pt.z] as [number, number, number],
        quat: [quat.x, quat.y, quat.z, quat.w] as [number, number, number, number],
      };
    });

    // Pilares/arcos de alvenaria que apoiam o leito da ferrovia SOBRE a encosta de rocha
    const pierList = [0.06, 0.2, 0.34, 0.48, 0.62, 0.76, 0.9].map((u) => {
      const pt = curve.getPointAt(u);
      const groundY = slopeHeightAt(pt.x) - 0.32;
      const h = Math.max(0.28, pt.y - groundY);
      return {
        u,
        pos: [pt.x, pt.y - h / 2 - 0.04, pt.z] as [number, number, number],
        height: h,
      };
    });

    return {
      railCurve: curve,
      leftRailGeo: leftGeo,
      rightRailGeo: rightGeo,
      rackRailGeo: rackGeo,
      ballastBedGeo: bedGeo,
      sleepers: slList,
      piers: pierList,
    };
  }, []);

  // Afloramentos rochosos secundários (escarpas e matacões de granito nas laterais)
  const rockOutcrops = useMemo(
    () => [
      { pos: [-3.55, -2.95, 1.95] as [number, number, number], rot: [0.2, 0.4, -0.3] as [number, number, number], s: [0.62, 0.48, 0.52] as [number, number, number] },
      { pos: [2.85, -2.65, 1.55] as [number, number, number], rot: [-0.15, 0.6, 0.25] as [number, number, number], s: [0.68, 0.52, 0.56] as [number, number, number] },
      { pos: [2.35, -1.55, 1.38] as [number, number, number], rot: [0.1, -0.4, 0.32] as [number, number, number], s: [0.46, 0.38, 0.42] as [number, number, number] },
      { pos: [-2.85, -2.35, -1.72] as [number, number, number], rot: [-0.25, 0.3, -0.2] as [number, number, number], s: [0.58, 0.45, 0.5] as [number, number, number] },
      { pos: [2.65, -2.4, -1.55] as [number, number, number], rot: [0.2, -0.5, 0.18] as [number, number, number], s: [0.6, 0.46, 0.52] as [number, number, number] },
    ],
    [],
  );

  // Árvores e vegetação da Mata Atlântica posicionadas EXATAMENTE na superfície externa da rocha!
  // Para um ponto (x, z), calculamos o raio exato da encosta para que a base do tronco fique PARA FORA da rocha,
  // evitando totalmente árvores engolidas ou atravessando o granito.
  const trees = useMemo(() => {
    // Ângulos ao redor do morro (com bastante Mata Atlântica também na encosta frontal-esquerda e abaixo do viaduto!)
    const specs: Array<{ y: number; thetaDeg: number; scale: number; kind: "canopy" | "palm" | "shrub" }> = [
      // Encosta inferior frontal-esquerda (abaixo e ao lado do viaduto do trem!)
      { y: -3.22, thetaDeg: 142, scale: 0.56, kind: "canopy" },
      { y: -3.05, thetaDeg: 122, scale: 0.48, kind: "shrub" },
      { y: -3.28, thetaDeg: 102, scale: 0.58, kind: "canopy" },
      { y: -2.45, thetaDeg: 156, scale: 0.54, kind: "canopy" },
      { y: -1.82, thetaDeg: 164, scale: 0.48, kind: "palm" },
      { y: -2.25, thetaDeg: 124, scale: 0.5, kind: "canopy" },
      { y: -1.55, thetaDeg: 118, scale: 0.44, kind: "shrub" },
      { y: -1.12, thetaDeg: 168, scale: 0.4, kind: "shrub" },
      // Encosta frontal-direita (rica em Mata Atlântica visível de frente!)
      { y: -3.18, thetaDeg: 68, scale: 0.62, kind: "canopy" },
      { y: -2.75, thetaDeg: 52, scale: 0.55, kind: "canopy" },
      { y: -2.28, thetaDeg: 38, scale: 0.5, kind: "palm" },
      { y: -1.85, thetaDeg: 58, scale: 0.44, kind: "shrub" },
      { y: -2.95, thetaDeg: 26, scale: 0.6, kind: "canopy" },
      { y: -1.52, thetaDeg: 32, scale: 0.42, kind: "canopy" },
      { y: -1.08, thetaDeg: 45, scale: 0.38, kind: "shrub" },
      // Encosta traseira-esquerda (emoldurando a silhueta do penhasco)
      { y: -2.85, thetaDeg: 205, scale: 0.64, kind: "canopy" },
      { y: -2.15, thetaDeg: 196, scale: 0.56, kind: "canopy" },
      { y: -1.48, thetaDeg: 192, scale: 0.46, kind: "palm" },
      { y: -2.55, thetaDeg: 232, scale: 0.58, kind: "canopy" },
      // Encosta traseira-direita (emoldurando a silhueta direita)
      { y: -2.9, thetaDeg: 338, scale: 0.64, kind: "canopy" },
      { y: -2.1, thetaDeg: 345, scale: 0.54, kind: "canopy" },
      { y: -1.42, thetaDeg: 348, scale: 0.45, kind: "shrub" },
      { y: -2.5, thetaDeg: 312, scale: 0.58, kind: "canopy" },
    ];

    return specs.map((sp, idx) => {
      const theta = (sp.thetaDeg * Math.PI) / 180;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Calcula o raio exato da casca da rocha naquela altura y e ângulo theta, incluindo a mesma perturbação!
      const hNorm = clamp((sp.y + 3.5) / 3.5, 0, 1);
      const rxLeft = lerp(4.12, 1.48, hNorm);
      const rxRight = lerp(3.38, 1.48, hNorm);
      const rzFront = lerp(2.08, 1.18, hNorm);
      const rzBack = lerp(2.28, 1.26, hNorm);

      // Posiciona a base do tronco 5% PARA FORA do raio máximo perturbed para zero interseção com o granito!
      const rx = (cosT < 0 ? rxLeft : rxRight) * 1.07;
      const rz = (sinT >= 0 ? rzFront : rzBack) * 1.07;
      const x = cosT * rx;
      const z = sinT * rz;

      // Direção para dentro da encosta para assentar uma raiz/sapata de musgo encostando na rocha
      const inwardAngleY = Math.atan2(-z, -x);

      return {
        pos: [x, sp.y, z] as [number, number, number],
        scale: sp.scale * (0.92 + 0.16 * rand(`tree-s-${idx}`)),
        kind: sp.kind,
        dark: idx % 2 === 0,
        frontSide: z > 0.15,
        tiltZ: clamp(-cosT * 0.16, -0.18, 0.18),
        inwardAngleY,
      };
    });
  }, []);

  // Posição e orientação 3D reais do trenzinho de cremalheira sobre os trilhos
  const trainU = clamp(trainClimb, 0.04, 0.94);
  const trainPos = railCurve.getPointAt(trainU);
  const trainTan = railCurve.getTangentAt(trainU).normalize();
  const trainQuat = useMemo(() => {
    const q = new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), trainTan);
    return [q.x, q.y, q.z, q.w] as [number, number, number, number];
  }, [trainTan]);

  // Guarda-corpo e mirante ao redor do platô do Corcovado
  const terracePosts = useMemo(() => {
    const count = 18;
    return Array.from({ length: count }, (_, i) => {
      const ang = (i / count) * Math.PI * 2;
      const r = 1.46;
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r * 0.84 - 0.08;
      // Deixa abertura para a chegada da estação do trem na esquerda (-x, +z)
      const isStationGap = x < -1.05 && z > 0.05 && z < 0.65;
      return { x, z, ang, skip: isStationGap };
    });
  }, []);

  return (
    <group scale={scale}>
      {/* Base arquitetônica da maquete com borda chanfrada de floresta e rocha */}
      <mesh position={[0, -3.72, -0.05]} receiveShadow>
        <boxGeometry args={[9.1, 0.44, 5.4]} />
        <meshStandardMaterial color={PALETTE.pedestalBase} {...MATTE} />
      </mesh>
      <mesh position={[0, -3.49, -0.05]} receiveShadow>
        <boxGeometry args={[8.75, 0.06, 5.05]} />
        <meshStandardMaterial color={PALETTE.forestDark} {...MATTE} />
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

      {/* Face interna cristalina do granito revelada pelo corte transversal (Cena 3) */}
      {cutaway > 0.01 ? (
        <group position={[0, 0, -0.03]}>
          <mesh geometry={cutFaceGeo} receiveShadow>
            <meshStandardMaterial
              color={PALETTE.graniteCut}
              emissive="#4fdcff"
              emissiveIntensity={0.08 * cutaway + rockGlow}
              {...MATTE}
            />
          </mesh>
          {/* Estratos e veios de quartzo/gnaisse no interior do maciço */}
          {[-1.05, -0.42, 0.28, 0.88, -0.15].map((vx, i) => (
            <mesh
              key={i}
              position={[vx, -1.05 - i * 0.44, 0.055]}
              rotation={[0, 0, (i % 2 === 0 ? 1 : -1) * (0.18 + i * 0.03)]}
            >
              <boxGeometry args={[1.55 - i * 0.1, 0.065, 0.035]} />
              <meshStandardMaterial color={PALETTE.graniteDark} {...MATTE} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Metade frontal facetada do granito (abre durante o corte geológico da Cena 3) */}
      {cutaway < 0.99 ? (
        <mesh
          geometry={frontRockGeo}
          position={[0, 0, lerp(0, 0.38, cutaway)]}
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

      {/* Afloramentos e costões de rocha nas encostas */}
      {rockOutcrops.map((ro, i) => {
        if (cutaway > 0.45 && ro.pos[2] > 0) return null;
        return (
          <mesh key={i} position={ro.pos} rotation={ro.rot} scale={ro.s} castShadow receiveShadow>
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color={i % 2 === 0 ? PALETTE.graniteDark : PALETTE.graniteCut} {...MATTE} />
          </mesh>
        );
      })}

      {/* Platô superior de granito + Praça/Mirante de pedra com guarda-corpo e escadaria de acesso */}
      <group position={[0, 0.02, -0.08]}>
        {/* Laje de coroamento em rocha talhada */}
        <mesh position={[0, 0.02, 0]} scale={[1, 1, 0.84]} receiveShadow>
          <cylinderGeometry args={[1.52, 1.64, 0.12, 12]} />
          <meshStandardMaterial color={PALETTE.graniteCut} {...MATTE} />
        </mesh>

        {/* Piso pavimentado do mirante e mureta panorâmica (surge junto com o pedestal na Cena 3) */}
        {pedestalRise > 0.05 ? (
          <group scale={[1, Math.min(1, pedestalRise), 1]}>
            <mesh position={[0, 0.085, 0]} scale={[1, 1, 0.84]} receiveShadow>
              <cylinderGeometry args={[1.46, 1.5, 0.05, 12]} />
              <meshStandardMaterial color={PALETTE.concrete} {...MATTE} />
            </mesh>

            {/* Pilaretes do guarda-corpo panorâmico do mirante */}
            {terracePosts.map((tp, idx) =>
              tp.skip ? null : (
                <mesh key={idx} position={[tp.x, 0.18, tp.z + 0.08]} castShadow>
                  <boxGeometry args={[0.06, 0.16, 0.06]} />
                  <meshStandardMaterial color={PALETTE.soapstone} {...MATTE} />
                </mesh>
              ),
            )}

            {/* Anel do parapeito do mirante */}
            <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.84, 1]}>
              <torusGeometry args={[1.45, 0.024, 6, 24]} />
              <meshStandardMaterial color={PALETTE.soapstoneWarm} {...MATTE} />
            </mesh>

            {/* Escadaria frontal de acesso do mirante ao pedestal */}
            {[0, 1, 2].map((st) => (
              <mesh key={st} position={[0, 0.08 + st * 0.055, 1.06 - st * 0.1]} receiveShadow castShadow>
                <boxGeometry args={[0.56 - st * 0.05, 0.055, 0.14]} />
                <meshStandardMaterial color={PALETTE.soapstone} {...MATTE} />
              </mesh>
            ))}
          </group>
        ) : null}
      </group>

      {/* Mata Atlântica densa ancorada EXATAMENTE sobre a face externa da rocha */}
      {trees.map((t, i) => {
        if (cutaway > 0.35 && t.frontSide) return null;
        return (
          <group key={i} position={t.pos} rotation={[0, 0, t.tiltZ]} scale={t.scale}>
            {/* Saliência de terra/musgo que conecta a base da árvore à parede de granito */}
            <mesh position={[0, 0.02, 0]} rotation={[0, t.inwardAngleY, 0]} receiveShadow>
              <boxGeometry args={[0.48, 0.14, 0.32]} />
              <meshStandardMaterial color={PALETTE.forestDark} {...MATTE} />
            </mesh>
            {t.kind === "canopy" ? (
              <>
                {/* Tronco aparente apoiado sobre a rocha */}
                <mesh position={[0, 0.28, 0]} castShadow>
                  <cylinderGeometry args={[0.07, 0.12, 0.56, 6]} />
                  <meshStandardMaterial color={PALETTE.railWood} {...MATTE} />
                </mesh>
                {/* Copa tropical multi-camadas da Mata Atlântica */}
                <mesh position={[0, 0.82, 0]} castShadow>
                  <dodecahedronGeometry args={[0.56, 0]} />
                  <meshStandardMaterial color={t.dark ? PALETTE.forestDark : PALETTE.forest} {...MATTE} />
                </mesh>
                <mesh position={[0.28, 0.68, 0.16]} castShadow>
                  <icosahedronGeometry args={[0.38, 0]} />
                  <meshStandardMaterial color={t.dark ? PALETTE.forest : "#3a8454"} {...MATTE} />
                </mesh>
                <mesh position={[-0.24, 0.72, -0.14]} castShadow>
                  <icosahedronGeometry args={[0.35, 0]} />
                  <meshStandardMaterial color={PALETTE.forestDark} {...MATTE} />
                </mesh>
              </>
            ) : t.kind === "palm" ? (
              <>
                {/* Palmeira tropical esguia típica do Rio */}
                <mesh position={[0, 0.48, 0]} rotation={[0.08, 0, -0.1]} castShadow>
                  <cylinderGeometry args={[0.045, 0.075, 0.96, 6]} />
                  <meshStandardMaterial color="#8b6240" {...MATTE} />
                </mesh>
                {[0, 1, 2, 3, 4].map((fi) => {
                  const fang = (fi / 5) * Math.PI * 2;
                  return (
                    <mesh
                      key={fi}
                      position={[Math.cos(fang) * 0.22, 0.95, Math.sin(fang) * 0.22]}
                      rotation={[Math.sin(fang) * 0.5, 0, -Math.cos(fang) * 0.5]}
                      castShadow
                    >
                      <boxGeometry args={[0.42, 0.04, 0.14]} />
                      <meshStandardMaterial color="#3a8454" {...MATTE} />
                    </mesh>
                  );
                })}
              </>
            ) : (
              /* Vegetação rupestre / bromélias e arbustos costeando o granito */
              <>
                <mesh position={[0, 0.24, 0]} castShadow>
                  <icosahedronGeometry args={[0.42, 0]} />
                  <meshStandardMaterial color={t.dark ? PALETTE.forestDark : "#357a4c"} {...MATTE} />
                </mesh>
                <mesh position={[0.24, 0.18, 0.12]} castShadow>
                  <dodecahedronGeometry args={[0.28, 0]} />
                  <meshStandardMaterial color={PALETTE.forest} {...MATTE} />
                </mesh>
              </>
            )}
          </group>
        );
      })}

      {/* Alerta de inclinação íngreme (Cena 2: caminhão não sobe) */}
      {isVisible("steepSlopeMarker", frame) && slopeAlert > 0.01 ? (
        <group>
          <Arrow3D
            from={[-3.25, -2.15, 1.75]}
            dir={[0.62, 0.78, -0.18]}
            length={2.35}
            radius={0.085}
            color={PALETTE.negative}
            scale={slopeAlert}
            emissive={0.45}
          />
        </group>
      ) : null}

      {/* Estrada de Ferro do Corcovado sobre viaduto/lastro elevado ACIMA da rocha */}
      {isVisible("cogRailway", frame) && railBuild > 0.01 ? (
        <group>
          {/* Pilares de pedra/concreto apoiando o leito do trilho sobre a encosta (nunca atravessando por dentro!) */}
          {piers.map((pr, i) => {
            if (pr.u > railBuild) return null;
            return (
              <mesh key={i} position={pr.pos} castShadow receiveShadow>
                <boxGeometry args={[0.22, pr.height, 0.34]} />
                <meshStandardMaterial color={PALETTE.concreteDark} {...MATTE} />
              </mesh>
            );
          })}

          {/* Leito contínuo de lastro e trilhos tubulares quando construídos */}
          {railBuild > 0.12 ? (
            <group>
              <mesh geometry={ballastBedGeo} receiveShadow>
                <meshStandardMaterial color="#586270" {...MATTE} />
              </mesh>
              {railBuild > 0.65 ? (
                <>
                  <mesh geometry={leftRailGeo}>
                    <meshStandardMaterial color={PALETTE.concrete} {...METAL} />
                  </mesh>
                  <mesh geometry={rightRailGeo}>
                    <meshStandardMaterial color={PALETTE.concrete} {...METAL} />
                  </mesh>
                  <mesh geometry={rackRailGeo}>
                    <meshStandardMaterial color={PALETTE.copper} {...METAL} />
                  </mesh>
                </>
              ) : null}
            </group>
          ) : null}

          {/* Dormentes de madeira + segmentos de trilho durante a animação de construção */}
          {sleepers.map((sl, i) => {
            if (sl.u > railBuild) return null;
            return (
              <group key={i} position={sl.pos} quaternion={sl.quat}>
                <mesh castShadow>
                  <boxGeometry args={[0.09, 0.05, 0.44]} />
                  <meshStandardMaterial color={PALETTE.railWood} {...MATTE} />
                </mesh>
                <mesh position={[0, 0.04, 0.14]}>
                  <boxGeometry args={[0.18, 0.032, 0.035]} />
                  <meshStandardMaterial color={PALETTE.concrete} {...METAL} />
                </mesh>
                <mesh position={[0, 0.04, -0.14]}>
                  <boxGeometry args={[0.18, 0.032, 0.035]} />
                  <meshStandardMaterial color={PALETTE.concrete} {...METAL} />
                </mesh>
                {/* Cremalheira dentada central */}
                <mesh position={[0, 0.045, 0]}>
                  <boxGeometry args={[0.14, 0.042, 0.055]} />
                  <meshStandardMaterial color={PALETTE.copper} {...METAL} />
                </mesh>
              </group>
            );
          })}

          {/* Plataforma de chegada da Estação Paineiras/Corcovado na borda esquerda do platô */}
          {railBuild > 0.92 ? (
            <group position={[-1.18, 0.1, 0.42]} rotation={[0, slopeNormalAngle(-1.2) * 0.1, 0]}>
              <mesh position={[0, 0.03, 0]} receiveShadow castShadow>
                <boxGeometry args={[0.52, 0.1, 0.44]} />
                <meshStandardMaterial color={PALETTE.concrete} {...MATTE} />
              </mesh>
              <mesh position={[-0.04, 0.24, -0.16]} castShadow>
                <boxGeometry args={[0.44, 0.32, 0.05]} />
                <meshStandardMaterial color={PALETTE.railWood} {...MATTE} />
              </mesh>
              <mesh position={[0, 0.41, -0.04]} rotation={[0.18, 0, 0]} castShadow>
                <boxGeometry args={[0.5, 0.045, 0.34]} />
                <meshStandardMaterial color={PALETTE.trainRed} {...MATTE} />
              </mesh>
            </group>
          ) : null}
        </group>
      ) : null}

      {/* Trenzinho clássico do Corcovado + vagão de obra alinhado em 3D real sobre os trilhos */}
      {isVisible("cargoTrain", frame) && railBuild > 0.25 ? (
        <group position={[trainPos.x, trainPos.y + 0.035, trainPos.z]} quaternion={trainQuat}>
          {/* Locomotiva elétrica histórica vermelha com teto creme e janelas */}
          <mesh position={[0.16, 0.16, 0]} castShadow>
            <boxGeometry args={[0.52, 0.26, 0.36]} />
            <meshStandardMaterial color={PALETTE.trainRed} {...MATTE} />
          </mesh>
          <mesh position={[0.16, 0.31, 0]} castShadow>
            <boxGeometry args={[0.54, 0.06, 0.38]} />
            <meshStandardMaterial color={PALETTE.soapstoneWarm} {...MATTE} />
          </mesh>
          {/* Janelas panorâmicas da locomotiva */}
          <mesh position={[0.24, 0.2, 0]}>
            <boxGeometry args={[0.28, 0.11, 0.37]} />
            <meshStandardMaterial color="#1f2d3d" {...MATTE} />
          </mesh>
          {/* Pantógrafo superior */}
          <mesh position={[0.16, 0.38, 0]}>
            <boxGeometry args={[0.18, 0.08, 0.14]} />
            <meshStandardMaterial color={PALETTE.copper} {...METAL} />
          </mesh>

          {/* Vagão-prancha traseiro acoplado levando sacos de cimento e feixe de aço */}
          <mesh position={[-0.32, 0.09, 0]} castShadow>
            <boxGeometry args={[0.4, 0.08, 0.34]} />
            <meshStandardMaterial color={PALETTE.graniteDark} {...MATTE} />
          </mesh>
          <mesh position={[-0.3, 0.18, 0.07]} castShadow>
            <boxGeometry args={[0.26, 0.12, 0.14]} />
            <meshStandardMaterial color={PALETTE.concrete} {...MATTE} />
          </mesh>
          {/* Feixe horizontal de vergalhões de aço ao longo do vagão */}
          <mesh position={[-0.32, 0.18, -0.08]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.042, 0.042, 0.34, 6]} />
            <meshStandardMaterial color={PALETTE.rebar} {...METAL} />
          </mesh>

          {/* Rodas dentadas apoiadas direto sobre os trilhos */}
          {[-0.4, -0.22, 0.02, 0.3].map((wx, wi) => (
            <mesh key={wi} position={[wx, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.065, 0.065, 0.36, 10]} />
              <meshStandardMaterial color={PALETTE.pedestalBase} {...METAL} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Pequeno canteiro / grua compacta instalada no topo (Cena 2 -> Cena 3) */}
      {isVisible("workDepot", frame) && depotScale > 0.01 ? (
        <group position={[-0.78, 0.08, -0.22]} scale={depotScale}>
          <mesh position={[0, 0.16, 0]} castShadow>
            <boxGeometry args={[0.46, 0.32, 0.4]} />
            <meshStandardMaterial color={PALETTE.railWood} {...MATTE} />
          </mesh>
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
      {isVisible("clouds", frame) ? <CloudsRing frame={frame} /> : null}
    </group>
  );
};

const CloudsRing: React.FC<{ frame: number }> = ({ frame }) => {
  const golden = clamp(track("sun.goldenHour", frame, 0), 0, 1);
  const storm = clamp(track("sky.storm", frame, 0), 0, 1);
  const color = storm > 0.3 ? "#4b5c73" : golden > 0.3 ? "#ffe4bd" : "#ffffff";

  const clouds = [
    { baseAngle: 0.3, r: 4.55, y: -1.15, s: 0.55 },
    { baseAngle: 1.9, r: 4.9, y: -1.65, s: 0.68 },
    { baseAngle: 3.5, r: 4.35, y: -0.95, s: 0.5 },
    { baseAngle: 5.0, r: 4.75, y: -1.45, s: 0.62 },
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
