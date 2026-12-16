import { useMemo } from "react";
import { BufferAttribute, CanvasTexture, Color, IcosahedronGeometry, Quaternion, SRGBColorSpace, Vector3 } from "three";
import { PALETTE } from "../../theme";

// Lua cheia 3D low-poly de alta qualidade:
// - Mares lunares (maria) pintados por face/vértice na esfera (zero placas hexagonais saltadas!)
// - 14 crateras 3D esculpidas rentes à superfície (anel levantado suave + interior sombreado)
// - Halo radial suave via CanvasTexture (zero anéis concêntricos duros!)

type CraterSpec = { dir: [number, number, number]; r: number; deep?: boolean };

const CRATERS: CraterSpec[] = [
  { dir: [0.22, -0.44, 0.87], r: 0.16, deep: true }, // estilo Tycho
  { dir: [-0.38, 0.24, 0.89], r: 0.19, deep: true }, // estilo Copernicus
  { dir: [0.44, 0.32, 0.84], r: 0.145 },
  { dir: [-0.12, -0.1, 0.99], r: 0.105 },
  { dir: [0.08, 0.54, 0.84], r: 0.125 },
  { dir: [-0.52, -0.32, 0.79], r: 0.135 },
  { dir: [0.62, -0.14, 0.77], r: 0.115 },
  { dir: [-0.24, 0.6, 0.76], r: 0.095 },
  { dir: [0.34, 0.03, 0.94], r: 0.08 },
  { dir: [-0.08, -0.64, 0.76], r: 0.1 },
  { dir: [0.84, 0.24, 0.48], r: 0.14 },
  { dir: [-0.82, 0.12, 0.56], r: 0.15 },
  { dir: [0.76, -0.4, 0.5], r: 0.12 },
  { dir: [-0.7, 0.5, 0.5], r: 0.11 },
];

const MARIA_CENTERS = [
  { dir: new Vector3(-0.34, 0.34, 0.88).normalize(), rad: 0.52, dark: 0.78 },
  { dir: new Vector3(0.32, 0.18, 0.93).normalize(), rad: 0.44, dark: 0.82 },
  { dir: new Vector3(0.56, -0.06, 0.82).normalize(), rad: 0.34, dark: 0.84 },
  { dir: new Vector3(-0.56, -0.08, 0.82).normalize(), rad: 0.38, dark: 0.82 },
  { dir: new Vector3(0.02, 0.48, 0.87).normalize(), rad: 0.32, dark: 0.86 },
  { dir: new Vector3(-0.18, -0.42, 0.89).normalize(), rad: 0.26, dark: 0.88 },
];

const UP = new Vector3(0, 0, 1);

let cachedHaloTex: CanvasTexture | null = null;
function getSoftHaloTexture(): CanvasTexture | null {
  if (typeof document === "undefined") return null;
  if (cachedHaloTex) return cachedHaloTex;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.14, size / 2, size / 2, size * 0.5);
  g.addColorStop(0.0, "rgba(255, 250, 224, 0.85)");
  g.addColorStop(0.28, "rgba(255, 244, 198, 0.42)");
  g.addColorStop(0.56, "rgba(170, 208, 255, 0.16)");
  g.addColorStop(0.82, "rgba(130, 180, 255, 0.05)");
  g.addColorStop(1.0, "rgba(100, 150, 255, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  cachedHaloTex = tex;
  return tex;
}

export type MoonModelProps = {
  position?: [number, number, number];
  radius?: number;
  glowBoost?: number;
  showHalo?: boolean;
  withLight?: boolean;
};

export const MoonModel: React.FC<MoonModelProps> = ({
  position = [0.3, 7.3, -14],
  radius = 2.05,
  glowBoost = 1,
  showHalo = true,
  withLight = false,
}) => {
  // Geometria não-indexada com cor por triângulo (estilo low-poly limpo + mares lunares suaves!)
  const moonGeo = useMemo(() => {
    const g = new IcosahedronGeometry(1, 3);
    const nonIdx = g.index ? g.toNonIndexed() : g;
    const pos = nonIdx.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const base = new Color(PALETTE.moonBase);
    const maria = new Color("#bfb89c");
    const bright = new Color("#fcfaf0");
    const tmp = new Color();
    const vA = new Vector3();
    const vB = new Vector3();
    const vC = new Vector3();
    const centroid = new Vector3();

    for (let i = 0; i < pos.count; i += 3) {
      vA.fromBufferAttribute(pos, i);
      vB.fromBufferAttribute(pos, i + 1);
      vC.fromBufferAttribute(pos, i + 2);
      centroid.copy(vA).add(vB).add(vC).multiplyScalar(1 / 3).normalize();

      let mariaWeight = 0;
      for (const m of MARIA_CENTERS) {
        const ang = centroid.angleTo(m.dir);
        if (ang < m.rad) {
          const w = (1 - ang / m.rad) * (1 - m.dark) * 3.8;
          mariaWeight = Math.max(mariaWeight, Math.min(1, w));
        }
      }
      // Pequena variação facetada determinística por face
      const hash = Math.sin(centroid.x * 19.7 + centroid.y * 31.3 + centroid.z * 47.1) * 0.5 + 0.5;
      tmp.copy(base).lerp(bright, (hash - 0.5) * 0.25);
      if (mariaWeight > 0.05) {
        tmp.lerp(maria, mariaWeight * 0.72);
      }
      for (let k = 0; k < 3; k++) {
        colors[(i + k) * 3] = tmp.r;
        colors[(i + k) * 3 + 1] = tmp.g;
        colors[(i + k) * 3 + 2] = tmp.b;
      }
    }
    nonIdx.setAttribute("color", new BufferAttribute(colors, 3));
    nonIdx.computeVertexNormals();
    if (nonIdx !== g) g.dispose();
    return nonIdx;
  }, []);

  const craterTransforms = useMemo(
    () =>
      CRATERS.map((c) => {
        const n = new Vector3(...c.dir).normalize();
        const q = new Quaternion().setFromUnitVectors(UP, n);
        return { n: [n.x, n.y, n.z] as [number, number, number], q, r: c.r, deep: !!c.deep };
      }),
    [],
  );

  const haloTex = useMemo(() => getSoftHaloTexture(), []);

  return (
    <group position={position}>
      {/* Halo radial suave (CanvasTexture sem anéis concêntricos duros) */}
      {showHalo && haloTex ? (
        <mesh position={[0, 0, -radius * 0.35]}>
          <planeGeometry args={[radius * 6.8, radius * 6.8]} />
          <meshBasicMaterial
            map={haloTex}
            transparent
            opacity={Math.min(1, 0.78 * glowBoost)}
            depthWrite={false}
          />
        </mesh>
      ) : null}

      {/* Esfera lunar principal low-poly com mares lunares via vertexColors */}
      <mesh geometry={moonGeo} scale={radius}>
        <meshStandardMaterial
          vertexColors
          emissive="#fff2bf"
          emissiveIntensity={0.32 * glowBoost}
          roughness={0.92}
          flatShading
        />
      </mesh>

      {/* Crateras 3D esculpidas rentes à curvatura da esfera */}
      {craterTransforms.map((c, i) => {
        // Senta a cratera na corda da esfera (sqrt(1 - r^2)) para nunca flutuar na borda!
        const chord = Math.sqrt(Math.max(0.5, 1 - c.r * c.r * 0.78));
        return (
          <group
            key={`cr-${i}`}
            position={[c.n[0] * radius * chord, c.n[1] * radius * chord, c.n[2] * radius * chord]}
            quaternion={c.q}
          >
            {/* Fundo sombreado da cratera */}
            <mesh position={[0, 0, radius * 0.014]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[radius * c.r * 0.82, radius * c.r * 0.58, radius * 0.02, 8]} />
              <meshStandardMaterial
                color={c.deep ? "#cdc6ad" : "#dad4be"}
                emissive="#ddd4b0"
                emissiveIntensity={0.22 * glowBoost}
                roughness={0.96}
                flatShading
              />
            </mesh>
            {/* Borda fina elevada */}
            <mesh position={[0, 0, radius * 0.02]} scale={[1, 1, 0.42]}>
              <torusGeometry args={[radius * c.r * 0.84, radius * c.r * 0.14, 5, 8]} />
              <meshStandardMaterial
                color="#f7f4e4"
                emissive="#fff6d1"
                emissiveIntensity={0.3 * glowBoost}
                roughness={0.88}
                flatShading
              />
            </mesh>
          </group>
        );
      })}

      {withLight ? <pointLight color="#d9ecff" intensity={1.9 * glowBoost} distance={50} decay={1.15} /> : null}
    </group>
  );
};
