import { Instance, Instances } from "@react-three/drei";
import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { PALETTE } from "../theme";
import { isVisible, track } from "../data/scenes";
import { clamp, lerp, pulse, EASE } from "../utils/animation";
import { continentGeometry, curveAlong, globeGeometry, rng, scatter, tubeAlong } from "../utils/procedural";
import { brushedMetal, circuitMap, dotSprite, pagePrint, scrollTexture, waterRoughness } from "../utils/textures";
import {
  ANTENNA,
  BENCH,
  BOARD,
  BOOK,
  GLOBE,
  NODES,
  PAGES,
  PHONE,
  posOf,
  ROUTER,
  ROUTES,
  routePoint,
  SHIP,
  STACK,
  WIRES,
  type NodeSpec,
} from "../utils/world";
import { Surface } from "./Surface";

// O diorama inteiro em um canvas persistente. Cada peça é função pura do frame global.
//
// As 8 etapas do pedido, aplicadas aqui:
//  1. geometria procedural — continentes (plane deslocado por noise), tubos para fios/cabo,
//     globo icosaédrico deslocado, posições espalhadas por PRNG com semente;
//  2. PBR — `Surface` (MeshStandard/Physical) em todos os sólidos, com environment
//     procedural e tone mapping ACES;
//  3. GPU instancing — `Instances` do drei para grade, partículas, pacotes, fichas,
//     repetidores do cabo e ícones do recap;
//  4. texturas procedurais — placa de circuito, água, metal escovado, página impressa e
//     sprite de ponto, todas desenhadas em canvas;
//  5. shadow mapping — luz-chave com volume de sombra que segue o alvo da câmera;
//  6. DOF — vem do EffectComposer (Effects.tsx), que foca o alvo da câmera;
//  7. scroll animation — offsets das texturas de água/placa e deriva das partículas;
//  8. emissive materials — janelas, telas, pacotes, cabos e anéis com emissivo + bloom.

const useTrack = () => {
  const frame = useCurrentFrame();
  return (name: string, fallback = 0) => track(name, frame, fallback);
};

const flatRot = (dx: number, dz: number) => -Math.atan2(dz, dx);
const V = (x: number, y: number, z: number): [number, number, number] => [x, y, z];

/* ------------------------------------------------------------------ mesa ---- */

const Grid: React.FC = () => {
  const frame = useCurrentFrame();
  const lines: { pos: [number, number, number]; rot: number; len: number }[] = [];
  for (let i = -6; i <= 6; i++) lines.push({ pos: V(i * 1.1, 0.012, 0), rot: 0, len: BOARD.d - 0.4 });
  for (let j = -4; j <= 4; j++) lines.push({ pos: V(0, 0.012, j * 1.05), rot: Math.PI / 2, len: BOARD.w - 0.4 });
  const shimmer = 0.5 + 0.5 * Math.sin(frame / 40);
  return (
    <Instances limit={lines.length} castShadow={false} receiveShadow={false}>
      <boxGeometry args={[1, 0.006, 0.03]} />
      <meshStandardMaterial color={PALETTE.grid} emissive={PALETTE.grid} emissiveIntensity={0.35 + shimmer * 0.35} roughness={0.35} metalness={0.4} transparent opacity={0.55} />
      {lines.map((l, i) => (
        <Instance key={i} position={l.pos} rotation={[0, l.rot, 0]} scale={[l.len, 1, 1]} />
      ))}
    </Instances>
  );
};

const Board: React.FC = () => {
  const frame = useCurrentFrame();
  const circuit = circuitMap();
  const rough = waterRoughness();
  scrollTexture(circuit, frame, 0.000012, 0.000008);
  scrollTexture(rough, frame, 0.00003, 0.00002);

  const america = useMemo(() => continentGeometry({ seed: 7, width: 5.4, depth: 3.6, segments: 34, height: 0.95 }), []);
  const europe = useMemo(() => continentGeometry({ seed: 19, width: 2.8, depth: 4.2, segments: 26, height: 0.8 }), []);
  const americaBase = useMemo(() => continentGeometry({ seed: 7, width: 5.9, depth: 4.0, segments: 28, height: 0.22, coast: 0.34 }), []);

  return (
    <group>
      {/* mesa */}
      <Surface color={PALETTE.table} roughness={0.55} metalness={0.25} outline={0.015} outlineColor="#04101c" position={V(0, -0.42, 0)}>
        <boxGeometry args={[BOARD.w + 0.7, 0.34, BOARD.d + 0.7]} />
      </Surface>
      {/* oceano: PBR com verniz + placa de circuito procedural rolando devagar */}
      {/* oceano: cor própria + trilhas de circuito SÓ no emissivo (antes o mapa escuro
          multiplicava a cor e o mar virava asfalto) */}
      <Surface
        color="#1a5580"
        roughness={0.46}
        metalness={0.16}
        emissiveMap={circuit}
        emissive="#4fb0ff"
        emissiveIntensity={0.22}
        roughnessMap={rough}
        envMapIntensity={0.9}
        outline={0.015}
        outlineColor="#071b2e"
        position={V(0, -0.17, 0)}
      >
        <boxGeometry args={[BOARD.w, BOARD.thickness, BOARD.d]} />
      </Surface>
      <Grid />
      {/* AMÉRICA e EUROPA: malhas procedurais */}
      <group position={[-3.6, 0.02, 0.9]}>
        <Surface color={PALETTE.landDark} roughness={0.85} metalness={0} outline={0} position={V(0, 0.02, 0)}>
          <primitive object={americaBase} attach="geometry" />
        </Surface>
        <Surface color={PALETTE.land} roughness={0.68} metalness={0.04} outline={0.014} outlineColor="#1b3a28" position={V(0, 0.12, 0)}>
          <primitive object={america} attach="geometry" />
        </Surface>
      </group>
      <group position={[5.6, 0.02, -0.6]}>
        <Surface color={PALETTE.land} roughness={0.68} metalness={0.04} outline={0.014} outlineColor="#1b3a28" position={V(0, 0.12, 0)}>
          <primitive object={europe} attach="geometry" />
        </Surface>
      </group>
    </group>
  );
};

/* ------------------------------------------------------------- partículas ---- */

const Motes: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = 4242;
  const pts = useMemo(() => scatter(seed, 140, 13.5, 8.2, 0), []);
  const r = useMemo(() => rng(seed + 3), []);
  const dots = useMemo(() => pts.map((p) => ({ p, speed: 0.2 + r() * 0.6, amp: 0.5 + r() * 1.8, base: 0.3 + r() * 2.2 })), [pts, r]);
  return (
    <Instances limit={dots.length} castShadow={false} receiveShadow={false}>
      <sphereGeometry args={[0.026, 6, 5]} />
      <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.1} roughness={0.4} />
      {dots.map((d, i) => {
        const y = d.base + Math.sin(frame / 60 + i) * 0.12;
        const x = d.p[0] + Math.sin(frame / (140 / d.speed) + i) * d.amp * 0.12;
        const z = d.p[2] + Math.cos(frame / (160 / d.speed) + i) * d.amp * 0.1;
        return <Instance key={i} position={[x, y, z]} scale={0.7 + Math.sin(frame / 40 + i) * 0.15} />;
      })}
    </Instances>
  );
};

/* ------------------------------------------------------------------ nós ---- */

const NodeBuilding: React.FC<{ node: NodeSpec; lift: number; dead: number; alive: number; spread: number; index: number }> = ({ node, lift, dead, alive, spread, index }) => {
  const frame = useCurrentFrame();
  const dir = new THREE.Vector2(node.x, node.z).normalize();
  const x = node.x + dir.x * spread * 0.9;
  const z = node.z + dir.y * spread * 0.9;
  const s = node.scale;
  const dims = useMemo(() => {
    const r = rng(1000 + index * 37);
    return { w: 0.52 + r() * 0.18, h: 0.6 + r() * 0.34, d: 0.52 + r() * 0.18 };
  }, [index]);
  const blink = 0.35 + 0.65 * pulse(frame, 46, node.z * 14);
  const deadLight = dead > 0.4;
  return (
    <group position={[x, 0.2 + lift, z]}>
      <Surface color={deadLight ? PALETTE.nodeDark : PALETTE.node} roughness={0.42} metalness={0.18} outline={0.028} scale={[s, s, s]} position={V(0, (dims.h * s) / 2, 0)}>
        <boxGeometry args={[dims.w, dims.h, dims.d]} />
      </Surface>
      <Surface color={PALETTE.serverDark} roughness={0.35} metalness={0.55} roughnessMap={brushedMetal()} outline={0.026} scale={[s, s, s]} position={V(0, (dims.h + 0.08) * s, 0)}>
        <boxGeometry args={[dims.w * 0.68, 0.14, dims.d * 0.68]} />
      </Surface>
      <Surface env color={PALETTE.cable} roughness={0.3} metalness={0.85} outline={0.02} scale={[s, s, s]} position={V(0, (dims.h + 0.32) * s, 0)}>
        <cylinderGeometry args={[0.03, 0.03, 0.3, 6]} />
      </Surface>
      {/* janelas emissivas (passam pelo bloom) */}
      <Surface
        color="#0b1a2a"
        roughness={0.2}
        metalness={0.1}
        emissive={deadLight ? PALETTE.negative : PALETTE.nodeWindow}
        emissiveIntensity={deadLight ? 1.6 : 1.2 * blink * (0.5 + alive * 0.5)}
        outline={0}
        scale={[s, s, 1]}
        position={V(0, dims.h * 0.55 * s, (dims.d / 2 + 0.005) * s)}
      >
        <boxGeometry args={[dims.w * 0.52, 0.2, 0.02]} />
      </Surface>
      <Surface color="#0b1a2a" roughness={0.2} metalness={0.1} emissive={PALETTE.nodeWindow} emissiveIntensity={0.9 * blink} outline={0} scale={[s, s, 1]} rotation={[0, Math.PI / 2, 0]} position={V((dims.w / 2 + 0.005) * s, dims.h * 0.55 * s, 0)}>
        <boxGeometry args={[dims.d * 0.44, 0.17, 0.02]} />
      </Surface>
    </group>
  );
};

const Nodes: React.FC = () => {
  const t = useTrack();
  const count = Math.round(clamp(t("nodes.count", NODES.length), 0, NODES.length));
  const spread = t("islands.spread");
  const drop = t("node.drop");
  const alive = t("network.alive");
  const deadIdx = NODES.findIndex((n) => n.id === "n6");
  return (
    <>
      {NODES.slice(0, count).map((n, i) => {
        const isDead = i === deadIdx ? drop : 0;
        return <NodeBuilding key={n.id} index={i} node={n} lift={-isDead * 0.5} dead={isDead} alive={alive} spread={spread} />;
      })}
    </>
  );
};

/* ---------------------------------------------------------------- cabos ----- */

const Wire: React.FC<{ a: string; b: string; opacity: number; hot?: number; dead?: number }> = ({ a, b, opacity, hot = 0, dead = 0 }) => {
  const pa = posOf(a);
  const pb = posOf(b);
  const geo = useMemo(() => {
    const mid: [number, number, number] = [(pa[0] + pb[0]) / 2, 0.34, (pa[2] + pb[2]) / 2];
    return tubeAlong([V(pa[0], 0.62, pa[2]), mid, V(pb[0], 0.62, pb[2])], 0.045, 24, 6);
  }, [pa, pb]);
  const color = dead > 0.5 ? PALETTE.negative : hot > 0.05 ? PALETTE.packet : PALETTE.wire;
  return (
    <mesh geometry={geo} castShadow={false} receiveShadow={false}>
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7 + hot * 0.8} roughness={0.35} metalness={0.3} transparent opacity={opacity * (dead > 0.5 ? 0.45 : 1)} />
    </mesh>
  );
};

const Wires: React.FC = () => {
  const t = useTrack();
  const count = Math.round(clamp(t("wires.count", WIRES.length), 0, WIRES.length));
  const spread = t("islands.spread");
  const reroute = t("mesh.reroute");
  const drop = t("node.drop");
  const alive = t("network.alive");
  return (
    <group>
      {WIRES.slice(0, count).map(([a, b], i) => {
        const dead = drop * (a === "n6" || b === "n6" ? 1 : 0);
        const detourHot = reroute * (i === 11 || i === 6 ? 1 : 0);
        return <Wire key={`${a}-${b}`} a={a} b={b} opacity={1 - spread * 0.9} hot={Math.max(alive * 0.25, detourHot)} dead={dead} />;
      })}
    </group>
  );
};

/* ------------------------------------------------------------ pacotes ------- */

type PacketSpec = { route: readonly string[]; t: number; size: number; hot: number };

const PacketField: React.FC<{ packets: PacketSpec[] }> = ({ packets }) => {
  const frame = useCurrentFrame();
  const items = packets.map((p) => {
    const pos = routePoint(p.route, clamp(p.t, 0, 1), 0.62);
    return { pos, size: p.size, hot: p.hot };
  });
  return (
    <>
      <Instances limit={items.length} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.25} roughness={0.25} metalness={0.1} />
        {items.map((it, i) => (
          <Instance key={i} position={it.pos} scale={it.size} rotation={[frame * 0.02 + i, frame * 0.03 + i, 0]} />
        ))}
      </Instances>
      {/* halo aditivo: dá o "brilho de pacote" mesmo antes do bloom */}
      <Instances limit={items.length} castShadow={false} receiveShadow={false}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={dotSprite()} transparent opacity={0.45} color={PALETTE.packet} depthWrite={false} blending={THREE.AdditiveBlending} />
        {items.map((it, i) => (
          <Instance key={i} position={it.pos} scale={it.size * 6} />
        ))}
      </Instances>
    </>
  );
};

const Packets: React.FC = () => {
  const t = useTrack();
  const travel = t("packet.travel");
  const launch = t("packet.launch");
  const detour = t("packet.detour");
  const hop = t("packet.hop");
  const fail = t("link.fail");
  const frame = useCurrentFrame();

  if (hop > 0.001) {
    const packets = [0, 1, 2].map((i) => {
      const k = clamp(hop * 1.25 - i * 0.22, 0, 1);
      const x = lerp(PHONE[0], ANTENNA[0] + 0.1, k);
      const z = lerp(PHONE[2], ANTENNA[2], k);
      const y = PHONE[1] + 0.7 + Math.sin(k * Math.PI) * 1.4;
      const size = 0.3 - i * 0.04;
      return { route: ROUTES.direct, t: 0, size, hot: 1, pos: V(x, y, z) };
    });
    return (
      <Instances limit={3} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.3} roughness={0.25} />
        {packets.map((p, i) => (
          <Instance key={i} position={p.pos} scale={p.size} rotation={[frame * 0.04, frame * 0.05 + i, 0]} />
        ))}
      </Instances>
    );
  }
  if (detour > 0.001) {
    return (
      <PacketField
        packets={[
          { route: ROUTES.detour, t: detour, size: 0.26, hot: 1 },
          { route: ROUTES.south, t: detour * 0.8, size: 0.2, hot: 0.3 },
          { route: ROUTES.north, t: detour * 0.9, size: 0.2, hot: 0.3 },
        ]}
      />
    );
  }
  if (launch > 0.001) {
    return (
      <PacketField
        packets={[0, 1, 2, 3].map((i) => ({ route: ROUTES.north, t: clamp(launch * 1.1 - i * 0.18, 0, 1), size: 0.22, hot: 0.6 }))}
      />
    );
  }
  if (travel > 0.001) {
    const arrived = travel >= 0.855;
    return (
      <>
        <PacketField packets={[{ route: ROUTES.direct, t: travel, size: 0.26, hot: 1 }]} />
        {arrived && fail > 0.3 ? (
          <Surface color={PALETTE.negative} roughness={0.3} metalness={0.2} emissive={PALETTE.negative} emissiveIntensity={1.3} outline={0.03} position={V(posOf("sri")[0], 1.5, posOf("sri")[2])} scale={1 + pulse(frame, 22) * 0.16}>
            <boxGeometry args={[0.3, 0.3, 0.3]} />
          </Surface>
        ) : null}
      </>
    );
  }
  return null;
};

/* ------------------------------------------------------------- roteador ----- */

const Router: React.FC = () => {
  const t = useTrack();
  const on = t("router.on");
  const frame = useCurrentFrame();
  if (on <= 0.01) return null;
  const blink = 0.5 + 0.5 * pulse(frame, 30);
  return (
    <group position={V(ROUTER[0], 0.2, ROUTER[2])}>
      <Surface env color={PALETTE.router} roughness={0.3} metalness={0.25} outline={0.028}>
        <boxGeometry args={[1.1, 0.62, 0.78]} />
      </Surface>
      <Surface color="#0b1a2a" roughness={0.15} metalness={0.2} emissive={PALETTE.routerAccent} emissiveIntensity={0.9 + on * 1.1} outline={0} position={V(0, 0.06, 0.4)}>
        <boxGeometry args={[0.62, 0.28, 0.02]} />
      </Surface>
      <Surface color={PALETTE.packet} roughness={0.2} metalness={0.1} emissive={PALETTE.packet} emissiveIntensity={1.3 * blink * on} outline={0} position={V(-0.32, 0.32, 0)}>
        <sphereGeometry args={[0.075, 10, 8]} />
      </Surface>
      <Surface color={PALETTE.negative} roughness={0.2} metalness={0.1} emissive={PALETTE.negative} emissiveIntensity={1.3 * blink * on} outline={0} position={V(0.32, 0.32, 0)}>
        <sphereGeometry args={[0.075, 10, 8]} />
      </Surface>
      {[0, 1].map((i) => (
        <Surface key={i} color={PALETTE.cable} roughness={0.28} metalness={0.85} roughnessMap={brushedMetal()} outline={0.02} position={V(-0.24 + i * 0.48, 0.55, 0)}>
          <cylinderGeometry args={[0.028, 0.028, 0.42, 6]} />
        </Surface>
      ))}
    </group>
  );
};

/* ------------------------------------------------------------- ilhas -------- */

const Islands: React.FC = () => {
  const t = useTrack();
  const walls = t("islands.walls");
  const frame = useCurrentFrame();
  if (walls <= 0.01) return null;
  const grow = clamp(walls, 0, 1);
  const sides = [0, 1, 2, 3].flatMap((n) =>
    NODES.slice(0, 4).map((node) => {
      const s = node.scale;
      const half = 0.98 * s;
      const isX = n < 2;
      const sign = n % 2 === 0 ? 1 : -1;
      return {
        key: `${node.id}-${n}`,
        pos: V(node.x + (isX ? 0 : sign * half), 0.24, node.z + (isX ? sign * half : 0)),
        rot: isX ? 0 : Math.PI / 2,
        len: 1.96 * s,
        node,
      };
    }),
  );
  return (
    <Instances limit={sides.length} castShadow={false} receiveShadow={false}>
      <boxGeometry args={[1, 0.62, 0.05]} />
      <meshStandardMaterial color={PALETTE.negative} emissive={PALETTE.negative} emissiveIntensity={0.9 + 0.5 * pulse(frame, 40)} roughness={0.35} metalness={0.1} transparent opacity={0.85} />
      {sides.map((sd) => (
        <Instance key={sd.key} position={[sd.pos[0], 0.24 + 0.31 * grow, sd.pos[2]]} rotation={[0, sd.rot, 0]} scale={[sd.len, Math.max(0.02, grow), 1]} />
      ))}
    </Instances>
  );
};

/* ------------------------------------------------- temporal (mensagem) ------ */

const MessageSplit: React.FC = () => {
  const t = useTrack();
  const split = t("message.split");
  const label = t("packet.label");
  const frame = useCurrentFrame();
  const origin = V(posOf("sri")[0] - 0.5, 1.85, posOf("sri")[2] + 0.7);
  const bits = 8;
  return (
    <group position={origin}>
      <Surface
        color={PALETTE.page}
        roughness={0.35}
        metalness={0.1}
        clearcoat={0.4}
        emissive={PALETTE.nodeWindow}
        emissiveIntensity={0.12}
        outline={0.03}
        scale={Math.max(0.001, 1 - split * 0.92)}
        rotation={[0, frame * 0.012, 0]}
      >
        <boxGeometry args={[0.6, 0.6, 0.6]} />
      </Surface>
      <Instances limit={bits} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.2} roughness={0.25} />
        {Array.from({ length: bits }, (_, i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const k = clamp(split * 1.5 - i * 0.04, 0, 1);
          const x = lerp(0, -1.05 + col * 0.7, k);
          const y = lerp(0, 0.05 + row * 0.45, k);
          const z = lerp(0, 0.2 + row * 0.3, k);
          const s = (0.24 + label * 0.02) * Math.max(0.001, k);
          return <Instance key={i} position={[x, y, z]} scale={s} rotation={[frame * 0.03, frame * 0.04 + i, 0]} />;
        })}
      </Instances>
      {/* etiqueta de endereço que aparece em cada pacote */}
      <Instances limit={bits} castShadow={false} receiveShadow={false}>
        <boxGeometry args={[0.2, 0.02, 0.02]} />
        <meshStandardMaterial color={PALETTE.gold} emissive={PALETTE.gold} emissiveIntensity={1.6} roughness={0.3} transparent opacity={0.95} />
        {Array.from({ length: bits }, (_, i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const k = clamp(split * 1.5 - i * 0.04, 0, 1);
          const x = lerp(0, -1.05 + col * 0.7, k);
          const y = lerp(0, 0.05 + row * 0.45, k) + 0.16;
          const z = lerp(0, 0.2 + row * 0.3, k);
          return <Instance key={i} position={[x, y, z]} scale={Math.max(0.001, label)} />;
        })}
      </Instances>
    </group>
  );
};

/* ------------------------------------------------------------- camadas ------ */

const StackTower: React.FC = () => {
  const t = useTrack();
  const build = t("stack.build");
  const stamp = t("stack.stamp");
  const echo = t("stack.echo");
  if (build <= 0.001 && echo <= 0.001) return null;
  const plates = [
    { color: PALETTE.stackCable, w: 3.4, metalness: 0.7, roughness: 0.35 },
    { color: PALETTE.stackIP, w: 3.0, metalness: 0.35, roughness: 0.3 },
    { color: PALETTE.stackTCP, w: 2.6, metalness: 0.3, roughness: 0.3 },
    { color: PALETTE.stackApp, w: 2.2, metalness: 0.45, roughness: 0.28 },
  ];
  return (
    <group position={[STACK.x, 0.22, STACK.z]}>
      {plates.map((p, i) => {
        const k = clamp(build * 4 - i, 0, 1);
        const settle = EASE.out(k);
        const y = 0.14 + i * 0.4 - (1 - settle) * 2.6;
        return (
          <group key={i} position={[0, y, 0]} scale={[0.75 + 0.25 * settle, settle * (1 + stamp * 0.04), 0.75 + 0.25 * settle]}>
            <Surface color={p.color} roughness={p.roughness} metalness={p.metalness} outline={0.03} emissive={p.color} emissiveIntensity={0.05 + echo * 0.45}>
              <boxGeometry args={[p.w, 0.32, p.w * 0.7]} />
            </Surface>
            <Surface color="#05121f" roughness={0.2} metalness={0.3} outline={0} position={V(0, 0, p.w * 0.35)} opacity={0.85}>
              <boxGeometry args={[p.w * 0.5, 0.11, 0.02]} />
            </Surface>
          </group>
        );
      })}
      <Surface color={PALETTE.gold} roughness={0.3} metalness={0.2} emissive={PALETTE.gold} emissiveIntensity={0.9} outline={0} position={V(0, 1.85, 0)} scale={[0.5 + stamp * 1.5, 0.02, 0.5 + stamp * 1.5]} opacity={0.55 * stamp}>
        <cylinderGeometry args={[1, 1, 1, 18]} />
      </Surface>
    </group>
  );
};

const Bench: React.FC = () => {
  const t = useTrack();
  const reorder = t("packet.reorder");
  const frame = useCurrentFrame();
  if (reorder <= 0.001) return null;
  const order = [3, 1, 0, 2];
  return (
    <group position={[BENCH[0], 0.22, BENCH[2]]}>
      <Surface env color={PALETTE.serverDark} roughness={0.3} metalness={0.75} roughnessMap={brushedMetal()} outline={0.03}>
        <boxGeometry args={[2.4, 0.2, 1.4]} />
      </Surface>
      <Instances limit={4} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={PALETTE.page} emissive={PALETTE.nodeWindow} emissiveIntensity={0.9} roughness={0.25} metalness={0.15} />
        {order.map((target, i) => {
          const k = clamp(reorder * 3.2 - i * 0.5, 0, 1);
          const x = lerp(-0.9 + i * 0.6, -0.9 + target * 0.6, EASE.inOut(k));
          const hop = Math.sin(k * Math.PI) * 0.45;
          return <Instance key={i} position={[x, 0.22 + hop, 0]} scale={0.36} rotation={[0, k * 1.2 + frame * 0.004, 0]} />;
        })}
      </Instances>
    </group>
  );
};

/* --------------------------------------------------------------- agenda ----- */

const Book: React.FC = () => {
  const t = useTrack();
  const flip = t("book.flip");
  const explode = t("book.explode");
  const lookup = t("dns.lookup");
  const frame = useCurrentFrame();
  if (flip <= 0.001 && explode <= 0.001) return null;
  const cards = Array.from({ length: 7 }, (_, i) => {
    const k = clamp(explode * 1.6 - i * 0.1, 0, 1);
    const ang = (i / 7) * Math.PI * 2 + 0.4;
    const rad = 1.0 + k * (2.0 + i * 0.14);
    return {
      pos: V(Math.cos(ang) * rad, 0.5 + k * (0.9 + Math.sin(i * 1.7) * 0.45) + Math.sin(frame / 22 + i) * 0.04 * k, Math.sin(ang) * rad * 0.7),
      rot: [-0.1, -ang + 0.3, 0.06] as [number, number, number],
      scale: Math.max(0.001, k),
      lit: lookup > 0.5 && i === 3,
    };
  });
  return (
    <group position={[BOOK[0], 0.22, BOOK[2]]}>
      <Surface color={PALETTE.bookDark} roughness={0.8} metalness={0} outline={0.03} position={V(0, 0.12, 0)}>
        <boxGeometry args={[2.3, 0.24, 1.7]} />
      </Surface>
      <Surface color={PALETTE.book} roughness={0.7} metalness={0} map={pagePrint()} outline={0.025} position={V(0, 0.27, 0)}>
        <boxGeometry args={[2.16, 0.14, 1.56]} />
      </Surface>
      <group position={[0.62, 0.36, 0]} rotation={[0, 0, -flip * 0.5]}>
        <Surface color={PALETTE.card} roughness={0.65} metalness={0} map={pagePrint()} outline={0.025} opacity={1 - explode * 0.6}>
          <boxGeometry args={[0.86, 0.03, 1.4]} />
        </Surface>
      </group>
      <Instances limit={cards.length} castShadow>
        <boxGeometry args={[0.56, 0.03, 0.38]} />
        <meshStandardMaterial color={PALETTE.card} map={pagePrint()} emissive={PALETTE.dns} emissiveIntensity={0.15} roughness={0.55} metalness={0.05} />
        {cards.map((c, i) => (
          <Instance key={i} position={c.pos} rotation={c.rot} scale={c.scale} />
        ))}
      </Instances>
      {lookup > 0.3 ? (
        <Surface color={PALETTE.dns} roughness={0.25} metalness={0.1} emissive={PALETTE.dns} emissiveIntensity={0.8} outline={0} position={V(0, 1.2 + lookup * 0.5, 0)} scale={[0.8 * lookup, 0.03, 0.8 * lookup]} opacity={0.75 * lookup}>
          <torusGeometry args={[1, 0.06, 8, 26]} />
        </Surface>
      ) : null}
    </group>
  );
};

/* ---------------------------------------------------------------- páginas --- */

const WebPages: React.FC = () => {
  const t = useTrack();
  const rise = t("web.rise");
  const highlight = t("link.highlight");
  const click = t("web.click");
  if (rise <= 0.001) return null;
  const panels = [
    { x: -2.1, z: 0.9, rot: 0.3 },
    { x: 0, z: -0.6, rot: 0 },
    { x: 2.1, z: 0.9, rot: -0.3 },
  ];
  return (
    <group position={[PAGES.x, 0.22, PAGES.z]}>
      {panels.map((p, i) => {
        const k = clamp(rise * 1.6 - i * 0.2, 0, 1);
        const y = 1.3 * k - 0.15;
        return (
          <group key={i} position={[p.x, y, p.z]} rotation={[0, p.rot, 0]}>
            <Surface color={PALETTE.page} roughness={0.4} metalness={0.05} map={pagePrint()} outline={0.03}>
              <boxGeometry args={[1.8, 2.4, 0.09]} />
            </Surface>
            <Surface
              color="#0d2740"
              roughness={0.2}
              metalness={0.2}
              emissive={PALETTE.link}
              emissiveIntensity={0.6 + highlight * (i === 1 ? 1.6 : 0.5)}
              outline={0}
              position={V(0, -0.72, 0.06)}
              scale={[1 + (i === 1 ? click * 0.08 : 0), 1, 1]}
            >
              <boxGeometry args={[0.85, 0.12, 0.02]} />
            </Surface>
          </group>
        );
      })}
      {panels.slice(0, 2).map((a, i) => {
        const b = panels[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        return (
          <mesh key={`l${i}`} position={[(a.x + b.x) / 2, 1.05, (a.z + b.z) / 2]} rotation={[0, flatRot(dx, dz), 0]} castShadow={false}>
            <boxGeometry args={[len, 0.06, 0.06]} />
            <meshStandardMaterial color={PALETTE.link} emissive={PALETTE.link} emissiveIntensity={0.7 + highlight * 1.0} roughness={0.3} transparent opacity={0.55 + highlight * 0.45} />
          </mesh>
        );
      })}
    </group>
  );
};

const Cursor: React.FC = () => {
  const t = useTrack();
  const click = t("web.click");
  if (click <= 0.001) return null;
  const k = EASE.out(clamp(click * 1.4, 0, 1));
  return (
    <group position={[PAGES.x + lerp(1.5, 0.25, k), 0.22 + lerp(1.9, 0.75, k), PAGES.z + 1.05]}>
      <Surface color={PALETTE.text} roughness={0.3} metalness={0.1} emissive={PALETTE.text} emissiveIntensity={0.6} outline={0.03} rotation={[Math.PI / 2, 0.4, 0]} scale={[0.26, 0.42, 0.26]}>
        <coneGeometry args={[1, 1, 4]} />
      </Surface>
      {click > 0.9 ? (
        <Surface color={PALETTE.gold} roughness={0.3} metalness={0.1} emissive={PALETTE.gold} emissiveIntensity={2} outline={0} position={V(0, -0.12, 0)} scale={[0.9 * (click - 0.9) * 10, 0.02, 0.9 * (click - 0.9) * 10]} opacity={0.8 * (1 - (click - 0.9) * 6)}>
          <torusGeometry args={[1, 0.05, 8, 20]} />
        </Surface>
      ) : null}
    </group>
  );
};

/* ------------------------------------------------------------------ cabo ---- */

const CABLE_POINTS: [number, number, number][] = (() => {
  const pts: [number, number, number][] = [];
  for (let i = 0; i <= 12; i++) {
    const f = i / 12;
    pts.push([lerp(-6.4, 6.2, f), 0.06, -1.6 + Math.sin(f * 7.5) * 0.7]);
  }
  return pts;
})();

const Cable: React.FC = () => {
  const t = useTrack();
  const grow = t("cable.grow");
  const glow = t("cable.glow");
  const frame = useCurrentFrame();
  const geo = useMemo(() => tubeAlong(CABLE_POINTS, 0.085, 180, 8), []);
  const curve = useMemo(() => curveAlong(CABLE_POINTS), []);
  const total = geo.index ? geo.index.count : 0;
  // crescimento do cabo pelo drawRange (os índices do tube seguem a curva)
  if (geo.index) geo.setDrawRange(0, Math.floor(total * clamp(grow, 0.001, 1)));
  const repeating = 1 + Math.floor(grow * 5);
  const dot =
    grow > 0.02
      ? curve.getPointAt(clamp(((frame / 90) % 1) * grow, 0, 1))
      : null;
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          color={PALETTE.cable}
          metalness={0.75}
          roughness={0.32}
          emissive={PALETTE.cable}
          emissiveIntensity={0.35 + glow * 1.5}
          roughnessMap={brushedMetal()}
        />
      </mesh>
      {/* repetidores: um único draw call para todos */}
      <Instances limit={CABLE_POINTS.length} castShadow>
        <boxGeometry args={[0.3, 0.2, 0.3]} />
        <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.2 + glow * 1.6} roughness={0.3} metalness={0.2} />
        {CABLE_POINTS.slice(0, repeating).map((p, i) => (
          <Instance key={i} position={[p[0], p[1] + 0.16, p[2]]} rotation={[0, i * 0.4, 0]} />
        ))}
      </Instances>
      {dot ? (
        <Surface color={PALETTE.packet} roughness={0.2} metalness={0.1} emissive={PALETTE.packet} emissiveIntensity={2.2} outline={0.02} position={[dot.x, dot.y + 0.1, dot.z]}>
          <boxGeometry args={[0.24, 0.24, 0.24]} />
        </Surface>
      ) : null}
    </group>
  );
};

const Ship: React.FC = () => {
  const t = useTrack();
  const move = t("ship.track");
  const frame = useCurrentFrame();
  return (
    <group position={[lerp(-4.2, 4.6, clamp(move, 0, 1)), SHIP[1] + Math.sin(frame / 18) * 0.06, SHIP[2]]}>
      <Surface env color={PALETTE.ship} roughness={0.45} metalness={0.15} outline={0.03}>
        <boxGeometry args={[1.5, 0.34, 0.68]} />
      </Surface>
      <Surface env color={PALETTE.shipDark} roughness={0.35} metalness={0.4} outline={0.025} position={V(0.3, 0.28, 0)}>
        <boxGeometry args={[0.55, 0.34, 0.55]} />
      </Surface>
      <Surface color={PALETTE.text} roughness={0.3} metalness={0.8} roughnessMap={brushedMetal()} outline={0.02} position={V(-0.35, 0.3, 0)}>
        <cylinderGeometry args={[0.07, 0.07, 0.44, 6]} />
      </Surface>
      <mesh position={[-1.2, -0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow={false}>
        <planeGeometry args={[1.1, 0.7]} />
        <meshBasicMaterial color={PALETTE.foam} transparent opacity={0.35} depthWrite={false} />
      </mesh>
    </group>
  );
};

/* ----------------------------------------------------------------- wi-fi ---- */

const Wifi: React.FC = () => {
  const t = useTrack();
  const waves = t("radio.waves");
  const frame = useCurrentFrame();
  if (waves <= 0.001) return null;
  return (
    <group position={V(ANTENNA[0], 0.22, ANTENNA[2])}>
      <Surface env color={PALETTE.serverDark} roughness={0.3} metalness={0.8} roughnessMap={brushedMetal()} outline={0.03} position={V(0, 0.8, 0)}>
        <cylinderGeometry args={[0.12, 0.2, 1.6, 8]} />
      </Surface>
      <Surface color={PALETTE.router} roughness={0.25} metalness={0.3} outline={0.028} position={V(0, 1.68, 0)}>
        <boxGeometry args={[0.34, 0.34, 0.18]} />
      </Surface>
      {[0, 1, 2].map((i) => {
        const k = (((waves * 1.6 + i * 0.33) % 1) + 1) % 1;
        const r = 0.7 + k * 2.9;
        const op = (1 - k) * 0.8 * waves;
        return (
          <group key={i} position={[0, 1.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <mesh>
              <torusGeometry args={[r, 0.028, 6, 28, Math.PI * 1.3]} />
              <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.2} transparent opacity={op} depthWrite={false} />
            </mesh>
            <mesh rotation={[0, Math.PI, 0]}>
              <torusGeometry args={[r, 0.028, 6, 28, Math.PI * 1.3]} />
              <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.2} transparent opacity={op * 0.8} depthWrite={false} />
            </mesh>
          </group>
        );
      })}
      <Surface color={PALETTE.teal} roughness={0.25} metalness={0.1} emissive={PALETTE.teal} emissiveIntensity={1.4} outline={0} position={V(0, 1.86, 0)} scale={0.9 + pulse(frame, 26) * 0.3}>
        <sphereGeometry args={[0.09, 10, 8]} />
      </Surface>
    </group>
  );
};

const Phone: React.FC = () => {
  const frame = useCurrentFrame();
  const float = Math.sin(frame / 24) * 0.04;
  return (
    <group position={[PHONE[0], PHONE[1] + float, PHONE[2]]} rotation={[0, 0.5, 0]}>
      <Surface env color={PALETTE.nodeDark} roughness={0.28} metalness={0.65} outline={0.03}>
        <boxGeometry args={[0.78, 1.36, 0.1]} />
      </Surface>
      <Surface color="#0a1a2b" roughness={0.08} metalness={0.2} clearcoat={1} clearcoatRoughness={0.05} emissive={PALETTE.nodeWindow} emissiveIntensity={0.65} outline={0} position={V(0, 0.02, 0.07)}>
        <boxGeometry args={[0.66, 1.2, 0.02]} />
      </Surface>
      <Surface color={PALETTE.packet} roughness={0.25} metalness={0.1} emissive={PALETTE.packet} emissiveIntensity={1.2} outline={0} position={V(0, 0.26, 0.09)}>
        <boxGeometry args={[0.24, 0.24, 0.01]} />
      </Surface>
      {[0, 1, 2].map((i) => (
        <Surface key={i} color={PALETTE.pageEdge} roughness={0.4} metalness={0.1} emissive={PALETTE.pageEdge} emissiveIntensity={0.2} outline={0} position={V(0, -0.05 - i * 0.2, 0.09)}>
          <boxGeometry args={[0.48, 0.08, 0.01]} />
        </Surface>
      ))}
    </group>
  );
};

/* ---------------------------------------------- centro (que não existe) ----- */

const Center: React.FC = () => {
  const t = useTrack();
  const k = clamp(t("center.appear") - t("center.vanish"), 0, 1);
  const vanish = t("center.vanish");
  const frame = useCurrentFrame();
  if (k <= 0.001) return null;
  const shake = vanish * Math.sin(frame * 2.4) * 0.04;
  return (
    <group position={[0, 0.22, 0]}>
      <Surface color={PALETTE.negative} roughness={0.3} metalness={0.2} emissive={PALETTE.negative} emissiveIntensity={0.6 + pulse(frame, 20) * 0.6} outline={0.03} position={V(shake, 0.4 + vanish * 0.25, 0)} scale={[k, k * 0.9, k]}>
        <cylinderGeometry args={[0.8, 0.9, 0.44, 14]} />
      </Surface>
      <Surface color={PALETTE.warning} roughness={0.25} metalness={0.1} emissive={PALETTE.warning} emissiveIntensity={1.4} outline={0} position={V(shake, 0.68 + vanish * 0.25, 0)} scale={[k * 0.85, k * 0.06, k * 0.85]} opacity={0.95 * k}>
        <cylinderGeometry args={[1, 1, 1, 16]} />
      </Surface>
      {vanish > 0.01 ? (
        <Surface color={PALETTE.warning} roughness={0.3} metalness={0.1} emissive={PALETTE.warning} emissiveIntensity={1.3} outline={0} position={V(0, 0.08, 0)} scale={[0.6 + vanish * 4, 0.02, 0.6 + vanish * 4]} opacity={Math.max(0, 0.7 - vanish * 0.7)}>
          <torusGeometry args={[1, 0.04, 6, 28]} />
        </Surface>
      ) : null}
    </group>
  );
};

/* ----------------------------------------------------------------- globo ---- */

const Globe: React.FC = () => {
  const t = useTrack();
  const glow = t("final.glow");
  const frame = useCurrentFrame();
  const geo = useMemo(() => globeGeometry(GLOBE.radius, 3, 3), []);
  return (
    <group position={[0, GLOBE.y, 0]} rotation={[0, frame / 260, 0]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial
          vertexColors
          color="#ffffff"
          roughness={0.75}
          metalness={0}
          envMapIntensity={0.5}
          flatShading
          emissive={PALETTE.teal}
          emissiveIntensity={0.12 + glow * 0.5}
        />
      </mesh>
      <mesh geometry={geo} scale={1.02} castShadow={false} receiveShadow={false}>
        <meshBasicMaterial color={PALETTE.outline} side={THREE.BackSide} />
      </mesh>
      {[0.5, 1.1].map((tilt, i) => (
        <mesh key={i} rotation={[Math.PI / 2 + tilt, 0, tilt * 0.6]} castShadow={false}>
          <torusGeometry args={[GLOBE.radius * 1.3, 0.022, 6, 48]} />
          <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.4 + glow * 1.6} transparent opacity={0.45 + glow * 0.45} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/* --------------------------------------------------------------- recap ------ */

const Recap: React.FC = () => {
  const t = useTrack();
  const items = [
    { key: "recap.packet", color: PALETTE.packet, x: -3.3, y: 0.9, z: 2.0 },
    { key: "recap.route", color: PALETTE.cable, x: -1.7, y: 0.6, z: 2.9 },
    { key: "recap.stack", color: PALETTE.stackTCP, x: 0, y: 0.7, z: 3.3 },
    { key: "recap.dns", color: PALETTE.dns, x: 1.7, y: 0.6, z: 2.9 },
    { key: "recap.web", color: PALETTE.link, x: 3.3, y: 0.9, z: 2.0 },
  ];
  const frame = useCurrentFrame();
  const shown = items.map((it) => ({ ...it, k: t(it.key) })).filter((it) => it.k > 0.001);
  if (shown.length === 0) return null;
  return (
    <Instances limit={items.length} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={PALETTE.packet} emissive={PALETTE.packet} emissiveIntensity={1.0} roughness={0.25} metalness={0.15} />
      {shown.map((it) => (
        <Instance
          key={it.key}
          color={it.color}
          position={[it.x, it.y + Math.sin(frame / 18 + it.x) * 0.05, it.z]}
          scale={it.k * 0.7}
          rotation={[0, frame * 0.01, 0]}
        />
      ))}
    </Instances>
  );
};

/* ---------------------------------------------------------------- mundo ----- */

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const has = (name: string) => isVisible(name, frame);
  return (
    <group>
      <Board />
      <Motes />
      {has("nodes") ? <Nodes /> : null}
      {has("wires") ? <Wires /> : null}
      {has("islands") ? <Islands /> : null}
      {has("message") ? <MessageSplit /> : null}
      {has("packets") ? <Packets /> : null}
      {has("router") ? <Router /> : null}
      {has("stack") ? <StackTower /> : null}
      {has("bench") ? <Bench /> : null}
      {has("book") || has("cards") ? <Book /> : null}
      {has("pages") || has("link") ? <WebPages /> : null}
      {has("cursor") ? <Cursor /> : null}
      {has("cable") ? <Cable /> : null}
      {has("ship") ? <Ship /> : null}
      {has("phone") ? <Phone /> : null}
      {has("wifi") ? <Wifi /> : null}
      {has("center") ? <Center /> : null}
      {has("globe") ? <Globe /> : null}
      {has("recap") ? <Recap /> : null}
    </group>
  );
};
