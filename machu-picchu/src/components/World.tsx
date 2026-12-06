import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { BufferAttribute, BufferGeometry, Color, Quaternion, Vector3 } from "three";
import { isVisible, sceneAt, scenes, track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { clamp, lerp, pulse, rand, randRange, type Vec3 } from "../utils/animation";

// O cenário persistente: o MESMO diorama do começo ao fim (crista de Machu Picchu,
// Huayna Picchu, terraços, Caminho Inca, cidade de granito, pedreira, vale).
// Cada objeto lê seu estado das trilhas (track) no frame GLOBAL — nada pula entre
// cortes; só a câmera se move. Infraestrutura construída (caminho, terraços)
// permanece visível depois de pronta, mesmo fora da lista da cena.

const RIDGE_TOP = 2.2;
const ROCK = "#8b8f7a";
const ROCK_DARK = "#757a68";
const GRANITE = "#d9c9a8";
const GRANITE_DARK = "#c3b08a";
const THATCH = "#a67c52";
const GREEN_DARK = "#4e7a3a";

// ------------------------------------------------------------------ caminho inca
const TRAIL_POINTS: Vec3[] = [
  [-5.4, 0.12, 4.4],
  [-4.4, 0.4, 3.4],
  [-5.0, 0.72, 2.6],
  [-3.9, 1.08, 2.0],
  [-4.4, 1.42, 1.4],
  [-3.2, 1.78, 1.1],
  [-2.9, 2.06, 0.8],
  [-2.45, 2.32, 0.55],
];
const TRAIL_SEGS = TRAIL_POINTS.slice(1).map((p, i) => {
  const a = TRAIL_POINTS[i];
  const len = Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]);
  return { a, b: p, len };
});
const TRAIL_TOTAL = TRAIL_SEGS.reduce((acc, sg) => acc + sg.len, 0);
const trailPoint = (t: number): { pos: Vec3; yaw: number } => {
  let d = clamp(t, 0, 1) * TRAIL_TOTAL;
  for (const sg of TRAIL_SEGS) {
    if (d <= sg.len) {
      const k = sg.len > 0 ? d / sg.len : 0;
      return {
        pos: [lerp(sg.a[0], sg.b[0], k), lerp(sg.a[1], sg.b[1], k), lerp(sg.a[2], sg.b[2], k)],
        yaw: Math.atan2(sg.b[0] - sg.a[0], sg.b[2] - sg.a[2]),
      };
    }
    d -= sg.len;
  }
  const last = TRAIL_SEGS[TRAIL_SEGS.length - 1];
  return { pos: last.b, yaw: Math.atan2(last.b[0] - last.a[0], last.b[2] - last.a[2]) };
};

// ------------------------------------------------------------------ figuras simples
const Figure: React.FC<{ pos: Vec3; yaw?: number; tunic: string; scale?: number; lean?: number; hat?: boolean; bob?: number }> = ({ pos, yaw = 0, tunic, scale = 1, lean = 0, hat = false, bob = 0 }) => (
  <group position={[pos[0], pos[1] + bob, pos[2]]} rotation={[lean, yaw, 0]} scale={scale}>
    <mesh position={[0, 0.42, 0]} castShadow>
      <cylinderGeometry args={[0.15, 0.23, 0.58, 7]} />
      <meshStandardMaterial {...MATTE} color={tunic} />
    </mesh>
    <mesh position={[0, 0.82, 0]} castShadow>
      <sphereGeometry args={[0.16, 10, 8]} />
      <meshStandardMaterial {...MATTE} color="#c98d64" />
    </mesh>
    {hat ? (
      <group position={[0, 0.95, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.27, 0.27, 0.05, 10]} />
          <meshStandardMaterial {...MATTE} color="#8a6f4d" />
        </mesh>
        <mesh position={[0, 0.09, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.17, 0.16, 8]} />
          <meshStandardMaterial {...MATTE} color="#8a6f4d" />
        </mesh>
      </group>
    ) : (
      <mesh position={[0, 0.93, 0]} rotation={[Math.PI / 2.4, 0, 0]} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.09, 8]} />
        <meshStandardMaterial {...MATTE} color="#a33b32" />
      </mesh>
    )}
  </group>
);

const Beam: React.FC<{ from: Vec3; to: Vec3; radius?: number; color: string; emissiveIntensity?: number }> = ({ from, to, radius = 0.035, color, emissiveIntensity = 0 }) => {
  const mid: Vec3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  const dir = new Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const len = dir.length() || 0.001;
  const quat = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), dir.normalize());
  return (
    <mesh position={mid} quaternion={quat}>
      <cylinderGeometry args={[radius, radius, len, 6]} />
      <meshStandardMaterial {...MATTE} color={color} emissive={color} emissiveIntensity={emissiveIntensity} />
    </mesh>
  );
};

const Llama: React.FC<{ pos: Vec3; yaw: number; color: string; scale: number; frame: number; seed: number }> = ({ pos, yaw, color, scale, frame, seed }) => (
  <group position={pos} rotation={[0, yaw, 0]} scale={scale}>
    <mesh position={[0, 0.48, 0]} castShadow>
      <boxGeometry args={[0.62, 0.44, 0.34]} />
      <meshStandardMaterial {...MATTE} color={color} />
    </mesh>
    {([[-0.22, -0.1], [0.22, -0.1], [-0.22, 0.1], [0.22, 0.1]] as const).map(([x, z], i) => (
      <mesh key={i} position={[x, 0.14, z]} castShadow>
        <cylinderGeometry args={[0.045, 0.05, 0.3, 6]} />
        <meshStandardMaterial {...MATTE} color={color} />
      </mesh>
    ))}
    <group position={[0.36, 0.62, 0]} rotation={[0, 0, -0.5 + Math.sin(frame / 26 + seed) * 0.16]}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[0.17, 0.5, 0.19]} />
        <meshStandardMaterial {...MATTE} color={color} />
      </mesh>
      <mesh position={[0.08, 0.5, 0]} castShadow>
        <boxGeometry args={[0.32, 0.19, 0.19]} />
        <meshStandardMaterial {...MATTE} color={color} />
      </mesh>
      {([-0.07, 0.07] as const).map((z, i) => (
        <mesh key={i} position={[0.02, 0.66, z]} castShadow>
          <coneGeometry args={[0.045, 0.16, 6]} />
          <meshStandardMaterial {...MATTE} color={color} />
        </mesh>
      ))}
    </group>
  </group>
);

// ------------------------------------------------------------------ mundo
export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = sceneAt(frame);

  const cityBuild = Math.max(track("city.build", frame), 0.001);
  const mountainReveal = Math.max(track("mountain.reveal", frame), 0.001);
  const cloudsOpacity = track("clouds.opacity", frame);
  const cloudsDark = track("clouds.dark", frame);
  const trailBuild = track("trail.build", frame);
  const trailGlow = track("trail.glow", frame);
  const stonesAppear = track("stones.appear", frame);
  const stonesMove = track("stones.move", frame);
  const stonesFit = track("stones.fit", frame);
  const wallGlow = track("wall.glow", frame);
  const wallFlex = track("wall.flex", frame);
  const rainIntensity = track("rain.intensity", frame);
  const erosionSlide = track("erosion.slide", frame);
  const terracesBuild = track("terraces.build", frame);
  const drainageGlow = track("drainage.glow", frame);
  const cityHighlight = track("city.highlight", frame);
  const templeGlow = track("temple.glow", frame);
  const fogOpacity = track("fog.opacity", frame, 1);
  const vegClear = track("vegetation.clear", frame);
  const ropesHighlight = track("ropes.highlight", frame);
  const visitorsGlow = track("visitors.glow", frame);
  const llamasAppear = Math.max(track("llamas.appear", frame), 0.001);

  // nuvens escurecem só na chuva (cenas 7–8) e voltam ao branco depois
  const s8end = scenes[7].startFrame + scenes[7].durationInFrames;
  const darkFade = frame < scenes[6].startFrame ? 0 : 0.15 + 0.85 * clamp(1 - Math.max(0, frame - s8end) / 90, 0, 1);
  const cloudColor = new Color("#ffffff").lerp(new Color("#a7b4bf"), cloudsDark * darkFade);

  // bloco em transporte: pedreira -> base da cidade (arco suave sobre a encosta)
  const blockFrom: Vec3 = [-3.7, 0.95, 2.1];
  const blockTo: Vec3 = [-0.9, RIDGE_TOP + 0.35, 0.9];
  const blockPos: Vec3 = [
    lerp(blockFrom[0], blockTo[0], stonesMove),
    lerp(blockFrom[1], blockTo[1], stonesMove) + Math.sin(stonesMove * Math.PI) * 0.3,
    lerp(blockFrom[2], blockTo[2], stonesMove),
  ];
  const travelDir: Vec3 = [blockTo[0] - blockFrom[0], 0, blockTo[2] - blockFrom[2]];
  const travelLen = Math.hypot(travelDir[0], travelDir[2]) || 1;
  const dirN: Vec3 = [travelDir[0] / travelLen, 0, travelDir[2] / travelLen];
  const perpN: Vec3 = [-dirN[2], 0, dirN[0]];
  const at = (along: number, side: number, y: number): Vec3 => [
    blockPos[0] + dirN[0] * along + perpN[0] * side,
    y,
    blockPos[2] + dirN[2] * along + perpN[2] * side,
  ];
  const workerYaw = Math.atan2(dirN[0], dirN[2]);

  // casas deterministicas (dois setores + praça central)
  const houses = useMemo(
    () => [
      { pos: [-2.5, -1.75], s: 1.05 }, { pos: [-1.55, -1.8], s: 0.9 }, { pos: [-2.45, -0.35], s: 0.95 },
      { pos: [-1.5, -0.3], s: 1.1 }, { pos: [-2.55, -1.05], s: 0.8 }, { pos: [1.15, -1.85], s: 0.95 },
      { pos: [2.5, -1.8], s: 1.05 }, { pos: [1.2, -0.45], s: 0.9 }, { pos: [2.55, -0.4], s: 1.0 },
      { pos: [0.85, -1.15], s: 0.8 },
    ] as const,
    []
  );

  // árvores: posições semeadas fora da cidade/terraços/pedreira/rio
  const trees = useMemo(() => {
    const out: { pos: Vec3; s: number; nearCity: boolean }[] = [];
    let i = 0;
    while (out.length < 17 && i < 300) {
      const x = randRange(`tree-x${i}`, -7.6, 7.6);
      const z = randRange(`tree-z${i}`, -4.9, 4.9);
      i++;
      if (x > -3.9 && x < 3.9 && z > -2.8 && z < 1.0) continue; // crista/cidade
      if (x > -3.7 && x < 3.7 && z >= 0.8 && z < 5.1) continue; // terraços
      if (x > -6.1 && x < -2.5 && z > 0.9 && z < 3.7) continue; // pedreira
      if (z > 4.35) continue; // rio
      if (x < -4.2 && z < -1.4) continue; // pico huayna
      out.push({ pos: [x, 0.08, z], s: randRange(`tree-s${i}`, 0.85, 1.45), nearCity: Math.hypot(x, z + 0.9) < 4.6 });
    }
    return out;
  }, []);

  // chuva: segmentos puros do frame (cada gota = função da idade)
  const rainGeo = useMemo(() => {
    const N = 130;
    const pos = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) {
      const x = randRange(`rain-x${i}`, -7.5, 7.5);
      const z = randRange(`rain-z${i}`, -4.5, 5.2);
      const phase = rand(`rain-p${i}`) * 13;
      const y = 6.8 - ((frame * 0.55 + phase) % 6.8);
      pos.set([x, y, z, x + 0.06, y - 0.55, z], i * 6);
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
    return g;
  }, [frame]);

  const terraceLevel = (i: number) => clamp(terracesBuild * 4 - i, 0, 1);
  const flexOsc = wallFlex * Math.sin(frame / 3.2) * 0.022 * (1 - wallFlex * 0.65);

  return (
    <group>
      {/* ---------------- base do diorama ---------------- */}
      <mesh position={[0, -1.05, 0]} receiveShadow>
        <boxGeometry args={[17, 1.0, 11.5]} />
        <meshStandardMaterial {...MATTE} color={PALETTE.pedestal} />
      </mesh>
      <mesh position={[0, -0.45, 0]} receiveShadow castShadow>
        <boxGeometry args={[16.4, 0.9, 10.8]} />
        <meshStandardMaterial {...MATTE} color={PALETTE.groundSide} />
      </mesh>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[16.4, 0.12, 10.8]} />
        <meshStandardMaterial {...MATTE} color={PALETTE.ground} />
      </mesh>

      {/* ---------------- picos (revelados na abertura) ---------------- */}
      <group scale={[1, mountainReveal, 1]}>
        <mesh position={[-4.6, 3.4, -3.0]} rotation={[0, 0.4, 0]} castShadow>
          <coneGeometry args={[3.4, 6.8, 7]} />
          <meshStandardMaterial {...MATTE} color="#77806f" />
        </mesh>
        <mesh position={[4.2, 2.6, -3.4]} rotation={[0, 1.1, 0]} castShadow>
          <coneGeometry args={[4.2, 5.2, 7]} />
          <meshStandardMaterial {...MATTE} color="#7d8a72" />
        </mesh>
        <mesh position={[0.4, 1.7, -3.9]} rotation={[0, 0.2, 0]} castShadow>
          <coneGeometry args={[2.7, 3.4, 7]} />
          <meshStandardMaterial {...MATTE} color="#6f7f66" />
        </mesh>
      </group>

      {/* ---------------- crista (platô da cidade) + encosta ---------------- */}
      <mesh position={[0, 1.1, -0.9]} castShadow receiveShadow>
        <boxGeometry args={[7.6, 2.2, 3.6]} />
        <meshStandardMaterial {...MATTE} color={ROCK} />
      </mesh>
      <mesh position={[0, RIDGE_TOP + 0.04, -0.9]} receiveShadow>
        <boxGeometry args={[7.6, 0.14, 3.6]} />
        <meshStandardMaterial {...MATTE} color="#79a856" />
      </mesh>
      {/* encosta frontal em degraus de rocha sob os terraços (visível antes deles, cena da chuva) */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, RIDGE_TOP - i * 0.55 - 0.28, 1.35 + i * 1.02]} castShadow receiveShadow>
          <boxGeometry args={[7.0, 0.55, 0.98]} />
          <meshStandardMaterial {...MATTE} color={ROCK_DARK} />
        </mesh>
      ))}

      {/* ---------------- cidade ---------------- */}
      <group position={[0, RIDGE_TOP + 0.1, -0.9]} scale={[1, cityBuild, 1]}>
        <mesh position={[0, 0.03, 0]} receiveShadow>
          <boxGeometry args={[1.25, 0.07, 2.7]} />
          <meshStandardMaterial {...MATTE} color="#cbbc97" />
        </mesh>
        {houses.map((h, i) => (
          <group key={i} position={[h.pos[0], 0, h.pos[1]]} rotation={[0, (i % 3) * 0.06 - 0.06, 0]}>
            <mesh position={[0, 0.28 * h.s, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.88 * h.s, 0.56 * h.s, 0.72 * h.s]} />
              <meshStandardMaterial {...MATTE} color={i % 2 ? GRANITE : GRANITE_DARK} emissive="#ffdf9e" emissiveIntensity={cityHighlight * 0.22} />
            </mesh>
            <mesh position={[0, 0.56 * h.s + 0.2 * h.s, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.85]} castShadow>
              <coneGeometry args={[0.64 * h.s, 0.42 * h.s, 4]} />
              <meshStandardMaterial {...MATTE} color={THATCH} />
            </mesh>
            <mesh position={[0, 0.26 * h.s, 0.37 * h.s]} castShadow>
              <boxGeometry args={[0.22 * h.s, 0.4 * h.s, 0.04]} />
              <meshStandardMaterial {...MATTE} color="#4a3a28" />
            </mesh>
          </group>
        ))}
        {/* depósitos compridos do setor oeste */}
        {([-1.95, -0.55] as const).map((z, i) => (
          <group key={i} position={[-2.95, 0, z]}>
            <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.75, 0.6, 1.25]} />
              <meshStandardMaterial {...MATTE} color={GRANITE_DARK} emissive="#ffdf9e" emissiveIntensity={cityHighlight * 0.22} />
            </mesh>
            <mesh position={[0, 0.78, 0]} rotation={[0, Math.PI / 4, 0]} scale={[0.82, 1, 1.25]} castShadow>
              <coneGeometry args={[0.68, 0.4, 4]} />
              <meshStandardMaterial {...MATTE} color={THATCH} />
            </mesh>
          </group>
        ))}
        {/* templo */}
        <group position={[2.0, 0, -0.55]} rotation={[0, 0, flexOsc]}>
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 1.04, 1.15]} />
            <meshStandardMaterial {...MATTE} color={GRANITE} emissive="#ffdf9e" emissiveIntensity={templeGlow * (0.45 + 0.2 * pulse(frame, 24)) + wallGlow * 0.3} />
          </mesh>
          <mesh position={[0, 1.12, 0]} castShadow>
            <boxGeometry args={[1.85, 0.16, 1.35]} />
            <meshStandardMaterial {...MATTE} color={GRANITE_DARK} />
          </mesh>
          <mesh position={[0, 0.42, 0.59]} castShadow>
            <boxGeometry args={[0.34, 0.72, 0.05]} />
            <meshStandardMaterial {...MATTE} color="#3d2f20" />
          </mesh>
          {([-0.55, 0.55] as const).map((x, i) => (
            <mesh key={i} position={[x, 0.62, 0.59]} castShadow>
              <boxGeometry args={[0.2, 0.34, 0.05]} />
              <meshStandardMaterial {...MATTE} color="#3d2f20" />
            </mesh>
          ))}
        </group>
      </group>

      {/* blocos do encaixe (cena 6): deslizam para a parede do templo */}
      {scene.id === "scene-06-encaixe" &&
        [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const row = i < 5 ? 0 : 1;
          const col = i < 5 ? i : i - 5;
          const targetX = 1.45 + col * 0.42 + row * 0.21;
          const targetY = RIDGE_TOP + 0.28 + row * 0.34;
          const targetZ = 0.35;
          const p = clamp(stonesFit * 1.7 - i * 0.1, 0, 1);
          return (
            <mesh key={i} position={[targetX, targetY + Math.sin(p * Math.PI) * 0.18, lerp(2.3, targetZ, p)]} rotation={[0, 0.08 * (i % 3) - 0.08, 0]} castShadow>
              <boxGeometry args={[0.4, 0.32, 0.28]} />
              <meshStandardMaterial {...MATTE} color={i % 2 ? GRANITE : GRANITE_DARK} emissive="#ffdf9e" emissiveIntensity={wallGlow * 0.4} />
            </mesh>
          );
        })}

      {/* ---------------- caminho inca (persistente depois de construído) ---------------- */}
      {trailBuild > 0.005 &&
        Array.from({ length: 16 }, (_, i) => {
          const t = i / 15;
          const { pos, yaw } = trailPoint(t);
          const p = clamp((trailBuild - t * 0.82) / 0.18, 0.001, 1);
          return (
            <mesh key={i} position={pos} rotation={[0, yaw, 0]} scale={[1, p, 1]} castShadow receiveShadow>
              <boxGeometry args={[0.9, 0.17, 0.58]} />
              <meshStandardMaterial {...MATTE} color="#cfc3a5" emissive="#ffe9a8" emissiveIntensity={trailGlow * 0.55} />
            </mesh>
          );
        })}

      {/* ---------------- terraços + drenagem ---------------- */}
      {[0, 1, 2, 3].map((i) => {
        const p = terraceLevel(i);
        if (p <= 0.001) return null;
        const topY = RIDGE_TOP - i * 0.55;
        const z = 1.35 + i * 1.02;
        const bottomY = topY - 0.55;
        return (
          <group key={i}>
            <mesh position={[0, bottomY + (0.55 * p) / 2, z]} scale={[1, p, 1]} castShadow receiveShadow>
              <boxGeometry args={[6.8, 0.55, 1.05]} />
              <meshStandardMaterial {...MATTE} color={ROCK_DARK} />
            </mesh>
            <mesh position={[0, topY + 0.07, z]} scale={[1, Math.max(p, 0.001), 1]} receiveShadow>
              <boxGeometry args={[6.8, 0.16, 1.05]} />
              <meshStandardMaterial {...MATTE} color={PALETTE.ground} />
            </mesh>
            {terracesBuild > 0.5 ? (
              <mesh position={[0, topY + 0.16, z + 0.42]}>
                <boxGeometry args={[6.8, 0.09, 0.16]} />
                <meshStandardMaterial {...MATTE} color="#2b9fd8" emissive="#2b9fd8" emissiveIntensity={0.2 + drainageGlow * 0.55} />
              </mesh>
            ) : null}
          </group>
        );
      })}

      {/* ---------------- pedreira + blocos + transporte ---------------- */}
      {isVisible("quarry", frame) ? (
        <group>
          <mesh position={[-4.3, 0.25, 2.3]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 0.5, 2.4]} />
            <meshStandardMaterial {...MATTE} color={ROCK} />
          </mesh>
          <group position={[-4.3, 0.5, 2.3]} scale={[stonesAppear, stonesAppear, stonesAppear]}>
            {(
              [
                [-0.9, 0.35, -0.5, 1.2, 0.7, 0.9, 0.2],
                [0.5, 0.3, 0.4, 0.95, 0.6, 0.8, -0.3],
                [-0.2, 0.85, 0.1, 0.8, 0.55, 0.7, 0.5],
                [1.0, 0.25, -0.6, 0.7, 0.5, 0.65, 0.9],
              ] as const
            ).map(([x, y, z, w, h, d, r], i) => (
              <mesh key={i} position={[x, y, z]} rotation={[0, r, 0]} castShadow>
                <boxGeometry args={[w, h, d]} />
                <meshStandardMaterial {...MATTE} color={i % 2 ? GRANITE_DARK : "#b8a888"} />
              </mesh>
            ))}
          </group>
        </group>
      ) : null}

      {scene.id === "scene-05-corte-transporte" ? (
        <group>
          <mesh position={blockPos} rotation={[0, workerYaw, 0]} castShadow>
            <boxGeometry args={[1.35, 0.82, 0.98]} />
            <meshStandardMaterial {...MATTE} color={GRANITE_DARK} />
          </mesh>
          <Beam from={at(1.3, 0.5, Math.max(0.1, lerp(0.5, RIDGE_TOP + 0.12, stonesMove) - 0.35) + 0.72)} to={[blockPos[0] + dirN[0] * 0.6, blockPos[1] + 0.2, blockPos[2] + dirN[2] * 0.6]} color="#b08d57" emissiveIntensity={ropesHighlight * 0.8} />
          <Beam from={at(1.3, -0.5, Math.max(0.1, lerp(0.5, RIDGE_TOP + 0.12, stonesMove) - 0.35) + 0.72)} to={[blockPos[0] + dirN[0] * 0.6, blockPos[1] + 0.2, blockPos[2] + dirN[2] * 0.6]} color="#b08d57" emissiveIntensity={ropesHighlight * 0.8} />
          <Beam from={at(-1.1, 0.3, Math.max(0.1, lerp(0.5, RIDGE_TOP + 0.12, stonesMove) - 0.35) + 0.72)} to={[blockPos[0] - dirN[0] * 0.65, blockPos[1] + 0.2, blockPos[2] - dirN[2] * 0.65]} color="#9a7a4e" emissiveIntensity={ropesHighlight * 0.5} />
        </group>
      ) : null}

      {/* trabalhadores */}
      {scene.id === "scene-04-sem-ferro" &&
        ([[-4.9, 0.5, 1.6], [-3.4, 0.5, 2.9], [-4.2, 0.5, 3.3]] as const).map(([x, y, z], i) => (
          <Figure key={i} pos={[x, y, z]} yaw={i * 1.2} tunic={["#a33b32", "#3f6d8e", "#7a5aa0"][i]} scale={0.85} bob={Math.sin(frame / 18 + i * 2) * 0.02} />
        ))}
      {scene.id === "scene-05-corte-transporte" &&
        ([[1.35, 0.5], [1.35, -0.5], [0.1, 0.95], [0.1, -0.95], [-1.15, 0]] as const).map(([along, side], i) => {
          const groundY = Math.max(0.1, lerp(0.5, RIDGE_TOP + 0.12, stonesMove) - 0.35);
          const p = at(along, side, groundY);
          return <Figure key={i} pos={p} yaw={workerYaw} tunic={["#a33b32", "#3f6d8e", "#c9862b", "#7a5aa0", "#4e7a3a"][i]} lean={0.22} bob={Math.abs(Math.sin(frame / 7 + i)) * 0.045} />;
        })}
      {scene.id === "scene-06-encaixe" &&
        ([[1.05, 1.75], [2.65, 1.65]] as const).map(([x, z], i) => (
          <Figure key={i} pos={[x, RIDGE_TOP + 0.1, z]} yaw={Math.PI + (i ? 0.4 : -0.4)} tunic={i ? "#3f6d8e" : "#a33b32"} lean={0.15 + stonesFit * 0.15} />
        ))}

      {/* ---------------- erosão (cena 7) ---------------- */}
      {isVisible("erosion", frame) ? (
        <group>
          <mesh position={[1.1, lerp(1.75, 0.55, erosionSlide), lerp(1.35, 3.3, erosionSlide)]} rotation={[-0.85, 0.15, 0]} castShadow>
            <boxGeometry args={[3.0, 0.18, 1.7]} />
            <meshStandardMaterial {...MATTE} color="#8a6642" />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} position={[-0.6 + i * 0.45, lerp(1.95, 0.5, erosionSlide) + (i % 2) * 0.12, lerp(1.15, 3.6, erosionSlide)]} castShadow>
              <icosahedronGeometry args={[0.2 + (i % 3) * 0.06, 0]} />
              <meshStandardMaterial {...MATTE} color="#7a5a3a" />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* ---------------- chuva ---------------- */}
      {rainIntensity > 0.01 ? (
        <lineSegments geometry={rainGeo}>
          <lineBasicMaterial color="#bfe3ff" transparent opacity={0.72 * rainIntensity} />
        </lineSegments>
      ) : null}

      {/* ---------------- nuvens ---------------- */}
      {cloudsOpacity > 0.01 &&
        ([[-4.6, 4.7, -2.5], [4.2, 4.1, -2.9], [0, 3.8, -2.4], [-6.2, 3.1, -0.8], [6.3, 3.4, -1.8]] as const).map(([x, y, z], i) => (
          <group key={i} position={[x + Math.sin(frame / 95 + i * 1.7) * 0.35, y, z]}>
            {([[-0.9, 0, 0, 1.0], [0, 0.15, 0.2, 1.35], [0.95, -0.05, -0.1, 0.9]] as const).map(([ox, oy, oz, r], j) => (
              <mesh key={j} position={[ox, oy, oz]} scale={[1, 0.55, 1]}>
                <sphereGeometry args={[r, 18, 12]} />
                <meshStandardMaterial {...MATTE} flatShading={false} color={cloudColor} transparent opacity={cloudsOpacity * 0.95} depthWrite={false} />
              </mesh>
            ))}
          </group>
        ))}

      {/* ---------------- névoa da descoberta (cena 10) ---------------- */}
      {isVisible("fog", frame) && fogOpacity > 0.01 ? (
        <group>
          {([[-1.6, 3.2, -0.6, 1.7], [1.4, 3.4, -1.2, 2.0], [0, 2.8, 0.6, 1.5]] as const).map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} scale={[1, 0.42, 1]}>
              <icosahedronGeometry args={[r, 1]} />
              <meshStandardMaterial {...MATTE} color="#eef4f2" transparent opacity={fogOpacity * 0.3} depthWrite={false} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* ---------------- vegetação ---------------- */}
      {trees.map((t, i) => {
        const clearScale = t.nearCity ? 1 - vegClear * 0.82 : 1;
        const s = t.s * Math.max(clearScale, 0.001);
        return (
          <group key={i} position={t.pos} scale={s} rotation={[0, rand(`tree-r${i}`) * Math.PI, 0]}>
            <mesh position={[0, 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.14, 0.55, 6]} />
              <meshStandardMaterial {...MATTE} color="#6e5136" />
            </mesh>
            <mesh position={[0, 0.95, 0]} castShadow>
              <coneGeometry args={[0.58, 1.15, 7]} />
              <meshStandardMaterial {...MATTE} color={i % 3 ? GREEN_DARK : "#5d8a44"} />
            </mesh>
            <mesh position={[0, 1.45, 0]} castShadow>
              <coneGeometry args={[0.4, 0.85, 7]} />
              <meshStandardMaterial {...MATTE} color={i % 3 ? "#5d8a44" : GREEN_DARK} />
            </mesh>
          </group>
        );
      })}

      {/* ---------------- rio no vale ---------------- */}
      <group>
        <mesh position={[0, 0.12, 5.0]} receiveShadow>
          <boxGeometry args={[11.5, 0.06, 0.95]} />
          <meshStandardMaterial {...MATTE} color="#2f7fc4" emissive="#2b6ea8" emissiveIntensity={0.15} />
        </mesh>
      </group>

      {/* ---------------- 1911: explorador + morador local (cena 10) ---------------- */}
      {scene.id === "scene-10-1911" &&
        (() => {
          const p1 = trailPoint(lerp(0.8, 0.96, vegClear));
          const p2 = trailPoint(lerp(0.74, 0.9, vegClear));
          return (
            <group>
              <Figure pos={[p2.pos[0] + 0.25, p2.pos[1] + 0.1, p2.pos[2] + 0.2]} yaw={p2.yaw} tunic="#7a4a2b" scale={0.95} />
              <Figure pos={p1.pos} yaw={p1.yaw} tunic="#9a8a62" scale={0.95} hat bob={Math.abs(Math.sin(frame / 8)) * 0.03} />
            </group>
          );
        })()}

      {/* ---------------- visitantes (cena 11) ---------------- */}
      {isVisible("visitors", frame) && visitorsGlow > 0.01 &&
        [0, 1, 2, 3, 4, 5].map((i) => (
          <Figure key={i} pos={[-2.35 + i * 0.38, RIDGE_TOP + 0.12, 0.62 - (i % 2) * 0.22]} yaw={Math.PI / 2} tunic={["#e05252", "#3f8fd2", "#f2c14e", "#7ac74f", "#b07fe0", "#f28c4b"][i]} scale={0.82 * visitorsGlow} />
        ))}

      {/* ---------------- lhamas ---------------- */}
      {isVisible("llamas", frame) ? (
        <group>
          <Llama pos={[-3.15, RIDGE_TOP + 0.1, 0.35]} yaw={0.7} color="#f2ede4" scale={llamasAppear} frame={frame} seed={1} />
          <Llama pos={[-2.1, 1.65, 2.37]} yaw={-0.5} color="#b08968" scale={llamasAppear} frame={frame} seed={3} />
          <Llama pos={[2.45, 1.1, 3.39]} yaw={2.4} color="#e8dcc8" scale={llamasAppear} frame={frame} seed={5} />
        </group>
      ) : null}
    </group>
  );
};
