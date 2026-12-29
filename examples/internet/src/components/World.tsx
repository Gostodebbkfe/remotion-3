import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { PALETTE } from "../theme";
import { isVisible, track } from "../data/scenes";
import { clamp, lerp, pulse, EASE } from "../utils/animation";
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
import { Toon } from "./Toon";

// O diorama inteiro em um único canvas persistente. Cada peça é uma função pura do frame
// global: aparece só quando a cena a declara em visibleObjects e se move pelas trilhas de
// data/scenes.ts. Nada de estado, nada de Math.random — o frame 1437 pode ser renderizado
// sozinho com a mesma cara que teria no meio do vídeo.
//
// DIREÇÃO: os objetos-herói (torre, agenda, páginas, celular, botão, globo) ficam todos
// centrados na origem e são GRANDES: a câmera fecha neles e o tabuleiro do mapa vira só
// cenário de fundo. Na primeira passada eles eram pequenos e a câmera, longe demais,
// mostrava a borda da mesa e o litoral claro em vez do assunto.

const useTrack = () => {
  const frame = useCurrentFrame();
  return (name: string, fallback = 0) => track(name, frame, fallback);
};

const flatRot = (dx: number, dz: number) => -Math.atan2(dz, dx);

/* ------------------------------------------------------------------ mesa ---- */

const Grid: React.FC = () => {
  const lines: React.ReactNode[] = [];
  for (let i = -6; i <= 6; i++) {
    lines.push(
      <Toon key={`x${i}`} color={PALETTE.grid} outline={0} opacity={0.5} position={[i * 1.1, 0.004, 0]} emissive={PALETTE.grid} emissiveIntensity={0.25}>
        <boxGeometry args={[0.018, 0.004, BOARD.d - 0.4]} />
      </Toon>,
    );
  }
  for (let j = -4; j <= 4; j++) {
    lines.push(
      <Toon key={`z${j}`} color={PALETTE.grid} outline={0} opacity={0.5} position={[0, 0.004, j * 1.05]} emissive={PALETTE.grid} emissiveIntensity={0.25}>
        <boxGeometry args={[BOARD.w - 0.4, 0.004, 0.018]} />
      </Toon>,
    );
  }
  return <>{lines}</>;
};

const Board: React.FC = () => (
  <group>
    <Toon color={PALETTE.table} outline={0.02} outlineColor="#04101c" position={[0, -0.42, 0]}>
      <boxGeometry args={[BOARD.w + 0.7, 0.34, BOARD.d + 0.7]} />
    </Toon>
    <Toon color={PALETTE.ocean} outline={0.02} outlineColor="#071b2e" position={[0, -0.17, 0]} emissive={PALETTE.oceanLight} emissiveIntensity={0.12}>
      <boxGeometry args={[BOARD.w, BOARD.thickness, BOARD.d]} />
    </Toon>
    <Grid />
    {/* AMÉRICA */}
    <group position={[-3.6, 0, 0.9]}>
      <Toon color={PALETTE.landDark} outline={0} position={[0, 0.085, 0]} scale={[1.04, 1, 1.06]}>
        <boxGeometry args={[5.4, 0.05, 3.5]} />
      </Toon>
      <Toon color={PALETTE.land} outline={0.035} outlineColor="#20402f" position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 0.14, 3.3]} />
      </Toon>
      <Toon color={PALETTE.landDark} outline={0} position={[-1.2, 0.225, 0.9]} rotation={[0, 0.28, 0]}>
        <boxGeometry args={[1.8, 0.02, 1.1]} />
      </Toon>
      <Toon color={PALETTE.landDark} outline={0} position={[1.4, 0.225, -1.1]} rotation={[0, -0.18, 0]}>
        <boxGeometry args={[1.6, 0.02, 0.9]} />
      </Toon>
    </group>
    {/* EUROPA/ÁFRICA */}
    <group position={[5.6, 0, -0.6]}>
      <Toon color={PALETTE.landDark} outline={0} position={[0, 0.085, 0]} scale={[1.05, 1, 1.03]}>
        <boxGeometry args={[2.7, 0.05, 4.2]} />
      </Toon>
      <Toon color={PALETTE.land} outline={0.035} outlineColor="#20402f" position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.14, 4.0]} />
      </Toon>
      <Toon color={PALETTE.landDark} outline={0} position={[-0.2, 0.225, 1.2]} rotation={[0, 0.22, 0]}>
        <boxGeometry args={[1.4, 0.02, 1.2]} />
      </Toon>
    </group>
  </group>
);

/* ------------------------------------------------------------------ nós ---- */

const NodeBuilding: React.FC<{ node: NodeSpec; lift: number; dead: number; alive: number; spread: number }> = ({ node, lift, dead, alive, spread }) => {
  const frame = useCurrentFrame();
  const dir = new THREE.Vector2(node.x, node.z).normalize();
  const x = node.x + dir.x * spread * 0.9;
  const z = node.z + dir.y * spread * 0.9;
  const s = node.scale;
  const blink = 0.4 + 0.6 * pulse(frame, 46, node.z * 14);
  const bodyColor = dead > 0.4 ? PALETTE.nodeDark : PALETTE.node;
  return (
    <group position={[x, 0.22 + lift, z]}>
      <Toon color={bodyColor} outline={0.03} position={[0, 0.34 * s, 0]} scale={[s, s, s]} castShadow receiveShadow>
        <boxGeometry args={[0.62, 0.68, 0.62]} />
      </Toon>
      <Toon color={PALETTE.serverDark} outline={0.03} position={[0, 0.78 * s, 0]} scale={[s, s, s]}>
        <boxGeometry args={[0.42, 0.16, 0.42]} />
      </Toon>
      <Toon color={PALETTE.cable} outline={0.02} position={[0, 1.02 * s, 0]} scale={[s, s, s]}>
        <cylinderGeometry args={[0.035, 0.035, 0.34, 6]} />
      </Toon>
      <Toon
        color={PALETTE.nodeWindow}
        outline={0}
        position={[0, 0.44 * s, 0.315 * s]}
        scale={[s, s, 1]}
        emissive={dead > 0.4 ? PALETTE.negative : PALETTE.nodeWindow}
        emissiveIntensity={dead > 0.4 ? 0.7 : 0.8 * blink * (0.5 + alive * 0.5)}
      >
        <boxGeometry args={[0.34, 0.22, 0.02]} />
      </Toon>
      <Toon color={PALETTE.nodeWindow} outline={0} position={[0.315 * s, 0.44 * s, 0]} rotation={[0, Math.PI / 2, 0]} scale={[s, s, 1]} emissive={PALETTE.nodeWindow} emissiveIntensity={0.5 * blink}>
        <boxGeometry args={[0.28, 0.18, 0.02]} />
      </Toon>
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
        return <NodeBuilding key={n.id} node={n} lift={-isDead * 0.5} dead={isDead} alive={alive} spread={spread} />;
      })}
    </>
  );
};

/* ---------------------------------------------------------------- cabos ----- */

const Wire: React.FC<{ a: string; b: string; opacity: number; hot?: number; dead?: number }> = ({ a, b, opacity, hot = 0, dead = 0 }) => {
  const pa = posOf(a);
  const pb = posOf(b);
  const dx = pb[0] - pa[0];
  const dz = pb[2] - pa[2];
  const len = Math.hypot(dx, dz);
  const color = dead > 0.5 ? PALETTE.negative : hot > 0.05 ? PALETTE.packet : PALETTE.wire;
  return (
    <Toon
      color={color}
      outline={0}
      opacity={opacity * (dead > 0.5 ? 0.45 : 1)}
      position={[(pa[0] + pb[0]) / 2, 0.55, (pa[2] + pb[2]) / 2]}
      rotation={[0, flatRot(dx, dz), 0]}
      emissive={color}
      emissiveIntensity={0.5 + hot * 0.5}
    >
      <boxGeometry args={[len, 0.09, 0.09]} />
    </Toon>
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

/* -------------------------------------------------------------- pacotes ----- */

const Packet: React.FC<{ route: readonly string[]; t: number; size?: number; hot?: number; offset?: number }> = ({ route, t, size = 0.26, hot = 0, offset = 0 }) => {
  const p = routePoint(route, clamp(t + offset, 0, 1), 0.62);
  return (
    <Toon color={PALETTE.packet} outline={0.03} position={[p[0], p[1], p[2]]} emissive={PALETTE.packet} emissiveIntensity={0.5 + hot * 0.5}>
      <boxGeometry args={[size, size, size]} />
    </Toon>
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
    return (
      <>
        {[0, 1, 2].map((i) => {
          const k = clamp(hop * 1.25 - i * 0.22, 0, 1);
          const x = lerp(PHONE[0], ANTENNA[0] + 0.1, k);
          const z = lerp(PHONE[2], ANTENNA[2], k);
          const y = PHONE[1] + 0.7 + Math.sin(k * Math.PI) * 1.4;
          const size = 0.3 - i * 0.04;
          return (
            <Toon key={i} color={PALETTE.packet} outline={0.03} position={[x, y, z]} emissive={PALETTE.packet} emissiveIntensity={0.9}>
              <boxGeometry args={[size, size, size]} />
            </Toon>
          );
        })}
      </>
    );
  }
  if (detour > 0.001) {
    return (
      <>
        <Packet route={ROUTES.detour} t={detour} hot={1} size={0.26} />
        <Packet route={ROUTES.south} t={detour * 0.8} hot={0.3} size={0.2} />
        <Packet route={ROUTES.north} t={detour * 0.9} hot={0.3} size={0.2} />
      </>
    );
  }
  if (launch > 0.001) {
    return (
      <>
        {[0, 1, 2, 3].map((i) => (
          <Packet key={i} route={ROUTES.north} t={clamp(launch * 1.1 - i * 0.18, 0, 1)} size={0.22} hot={0.6} />
        ))}
      </>
    );
  }
  if (travel > 0.001) {
    const arrived = travel >= 0.855;
    return (
      <>
        <Packet route={ROUTES.direct} t={travel} hot={1} />
        {arrived && fail > 0.3 ? (
          <Toon color={PALETTE.negative} outline={0.03} position={[posOf("sri")[0], 1.5, posOf("sri")[2]]} scale={1 + pulse(frame, 22) * 0.16} emissive={PALETTE.negative} emissiveIntensity={1}>
            <boxGeometry args={[0.3, 0.3, 0.3]} />
          </Toon>
        ) : null}
      </>
    );
  }
  return null;
};

/* ------------------------------------------------------------- router ------- */

const Router: React.FC = () => {
  const t = useTrack();
  const on = t("router.on");
  const frame = useCurrentFrame();
  if (on <= 0.01) return null;
  const blink = 0.5 + 0.5 * pulse(frame, 30);
  return (
    <group position={[ROUTER[0], 0.2, ROUTER[2]]}>
      <Toon color={PALETTE.router} outline={0.03} castShadow>
        <boxGeometry args={[1.1, 0.62, 0.78]} />
      </Toon>
      <Toon color={PALETTE.routerAccent} outline={0} position={[0, 0.06, 0.4]} emissive={PALETTE.routerAccent} emissiveIntensity={0.5 + on * 0.5}>
        <boxGeometry args={[0.62, 0.3, 0.02]} />
      </Toon>
      <Toon color={PALETTE.packet} outline={0} position={[-0.32, 0.32, 0]} emissive={PALETTE.packet} emissiveIntensity={blink * on}>
        <sphereGeometry args={[0.08, 8, 6]} />
      </Toon>
      <Toon color={PALETTE.negative} outline={0} position={[0.32, 0.32, 0]} emissive={PALETTE.negative} emissiveIntensity={blink * on}>
        <sphereGeometry args={[0.08, 8, 6]} />
      </Toon>
      {[0, 1].map((i) => (
        <Toon key={i} color={PALETTE.routerAccent} outline={0.02} position={[-0.24 + i * 0.48, 0.55, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.42, 6]} />
        </Toon>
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
  return (
    <>
      {NODES.slice(0, 4).map((n) => {
        const grow = clamp(walls, 0, 1);
        const s = n.scale;
        const blink = 0.45 + 0.55 * pulse(frame, 40, n.x * 7);
        const ring: [number, number, number][] = [
          [0, 0, 1.28],
          [0, 0, 1.28],
          [1.28, 0, 0],
          [1.28, 0, 0],
        ];
        return (
          <group key={`w-${n.id}`} position={[n.x, 0.22, n.z]}>
            {ring.map(([, , half], i) => {
              const isX = i < 2;
              return (
                <Toon
                  key={i}
                  color={PALETTE.negative}
                  outline={0}
                  opacity={0.8}
                  position={[isX ? 0 : (i === 2 ? half : -half), 0.34 * grow, isX ? (i === 0 ? half : -half) : 0]}
                  rotation={[0, isX ? 0 : Math.PI / 2, 0]}
                  scale={[1, Math.max(0.02, grow), 1]}
                  emissive={PALETTE.negative}
                  emissiveIntensity={0.4 + blink * 0.35}
                >
                  <boxGeometry args={[1.5 * s, 0.68, 0.06]} />
                </Toon>
              );
            })}
          </group>
        );
      })}
    </>
  );
};

/* -------------------------------------------------------- mensagem/pacotes -- */

const MessageSplit: React.FC = () => {
  const t = useTrack();
  const split = t("message.split");
  const label = t("packet.label");
  const origin: [number, number, number] = [posOf("sri")[0] - 0.5, 1.85, posOf("sri")[2] + 0.7];
  const bits = 8;
  return (
    <group position={origin}>
      <Toon color={PALETTE.page} outline={0.03} scale={[1 - split * 0.92, 1 - split * 0.92, 1 - split * 0.92]} emissive={PALETTE.nodeWindow} emissiveIntensity={0.3} castShadow>
        <boxGeometry args={[0.6, 0.6, 0.6]} />
      </Toon>
      {Array.from({ length: bits }, (_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const k = clamp(split * 1.5 - i * 0.04, 0, 1);
        const x = lerp(0, -1.05 + col * 0.7, k);
        const y = lerp(0, 0.05 + row * 0.45, k);
        const z = lerp(0, 0.2 + row * 0.3, k);
        const s = 0.24 + label * 0.02;
        return (
          <group key={i} position={[x, y, z]}>
            <Toon color={PALETTE.packet} outline={0.03} scale={Math.max(0.001, k)} emissive={PALETTE.packet} emissiveIntensity={0.55}>
              <boxGeometry args={[s, s, s]} />
            </Toon>
            {label > 0.2 ? (
              <Toon color={PALETTE.gold} outline={0} position={[0, s * 0.8, 0]} emissive={PALETTE.gold} emissiveIntensity={0.9 * label}>
                <boxGeometry args={[s * 0.85, 0.02, 0.02]} />
              </Toon>
            ) : null}
          </group>
        );
      })}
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
    { color: PALETTE.stackCable, w: 3.4 },
    { color: PALETTE.stackIP, w: 3.0 },
    { color: PALETTE.stackTCP, w: 2.6 },
    { color: PALETTE.stackApp, w: 2.2 },
  ];
  return (
    <group position={[STACK.x, 0.22, STACK.z]}>
      {plates.map((p, i) => {
        const k = clamp(build * 4 - i, 0, 1);
        const settle = EASE.out(k);
        const y = 0.14 + i * 0.4 - (1 - settle) * 2.6;
        return (
          <group key={i} position={[0, y, 0]} scale={[0.75 + 0.25 * settle, settle * (1 + stamp * 0.04), 0.75 + 0.25 * settle]}>
            <Toon color={p.color} outline={0.035} castShadow receiveShadow emissive={p.color} emissiveIntensity={0.1 + echo * 0.4}>
              <boxGeometry args={[p.w, 0.32, p.w * 0.7]} />
            </Toon>
            <Toon color={PALETTE.table} outline={0} position={[0, 0, p.w * 0.35]} opacity={0.7}>
              <boxGeometry args={[p.w * 0.5, 0.12, 0.02]} />
            </Toon>
          </group>
        );
      })}
      <Toon color={PALETTE.gold} outline={0} position={[0, 1.85, 0]} scale={[0.5 + stamp * 1.5, 0.02, 0.5 + stamp * 1.5]} opacity={0.55 * stamp} emissive={PALETTE.gold} emissiveIntensity={0.9}>
        <cylinderGeometry args={[1, 1, 1, 18]} />
      </Toon>
    </group>
  );
};

const Bench: React.FC = () => {
  const t = useTrack();
  const reorder = t("packet.reorder");
  if (reorder <= 0.001) return null;
  const order = [3, 1, 0, 2];
  return (
    <group position={[BENCH[0], 0.22, BENCH[2]]}>
      <Toon color={PALETTE.serverDark} outline={0.035} castShadow receiveShadow>
        <boxGeometry args={[2.4, 0.2, 1.4]} />
      </Toon>
      {order.map((target, i) => {
        const k = clamp(reorder * 3.2 - i * 0.5, 0, 1);
        const from = -0.9 + i * 0.6;
        const to = -0.9 + target * 0.6;
        const x = lerp(from, to, EASE.inOut(k));
        const hop = Math.sin(k * Math.PI) * 0.45;
        return (
          <group key={i} position={[x, 0.22 + hop, 0]}>
            <Toon color={k > 0.95 ? PALETTE.packet : PALETTE.page} outline={0.03} emissive={k > 0.95 ? PALETTE.packet : PALETTE.nodeWindow} emissiveIntensity={0.35}>
              <boxGeometry args={[0.36, 0.36, 0.36]} />
            </Toon>
          </group>
        );
      })}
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
  return (
    <group position={[BOOK[0], 0.22, BOOK[2]]}>
      <Toon color={PALETTE.bookDark} outline={0.035} castShadow receiveShadow position={[0, 0.12, 0]}>
        <boxGeometry args={[2.3, 0.24, 1.7]} />
      </Toon>
      <Toon color={PALETTE.book} outline={0.03} position={[0, 0.27, 0]}>
        <boxGeometry args={[2.16, 0.14, 1.56]} />
      </Toon>
      <group position={[0.62, 0.36, 0]} rotation={[0, 0, -flip * 0.5]}>
        <Toon color={PALETTE.card} outline={0.03} opacity={1 - explode * 0.6}>
          <boxGeometry args={[0.86, 0.03, 1.4]} />
        </Toon>
      </group>
      {Array.from({ length: 7 }, (_, i) => {
        const k = clamp(explode * 1.6 - i * 0.1, 0, 1);
        const ang = (i / 7) * Math.PI * 2 + 0.4;
        const rad = 1.0 + k * (2.0 + i * 0.14);
        const x = Math.cos(ang) * rad;
        const z = Math.sin(ang) * rad * 0.7;
        const y = 0.5 + k * (0.9 + Math.sin(i * 1.7) * 0.45) + Math.sin(frame / 22 + i) * 0.04 * k;
        const lit = lookup > 0.5 && i === 3;
        return (
          <group key={i} position={[x, y, z]} rotation={[0, -ang + 0.3, 0.06]}>
            <Toon color={lit ? PALETTE.dns : PALETTE.card} outline={0.03} scale={Math.max(0.001, k)} emissive={lit ? PALETTE.dns : PALETTE.page} emissiveIntensity={lit ? 0.9 : 0.15}>
              <boxGeometry args={[0.56, 0.03, 0.38]} />
            </Toon>
          </group>
        );
      })}
      {lookup > 0.3 ? (
        <Toon color={PALETTE.dns} outline={0} position={[0, 1.2 + lookup * 0.5, 0]} scale={[0.8 * lookup, 0.03, 0.8 * lookup]} opacity={0.7 * lookup} emissive={PALETTE.dns} emissiveIntensity={1}>
          <torusGeometry args={[1, 0.06, 8, 26]} />
        </Toon>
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
            <Toon color={PALETTE.page} outline={0.035} castShadow receiveShadow>
              <boxGeometry args={[1.8, 2.4, 0.09]} />
            </Toon>
            <Toon color={PALETTE.pageEdge} outline={0} position={[0, 0.82, 0.06]}>
              <boxGeometry args={[1.3, 0.16, 0.02]} />
            </Toon>
            {[0.4, 0.15, -0.1, -0.35].map((yy, j) => (
              <Toon key={j} color={PALETTE.pageEdge} outline={0} position={[-0.12, yy, 0.06]}>
                <boxGeometry args={[1.0 - j * 0.1, 0.08, 0.02]} />
              </Toon>
            ))}
            <Toon
              color={PALETTE.info}
              outline={0}
              position={[0, -0.72, 0.06]}
              emissive={PALETTE.link}
              emissiveIntensity={0.3 + highlight * (i === 1 ? 0.9 : 0.3)}
              scale={[1 + (i === 1 ? click * 0.08 : 0), 1, 1]}
            >
              <boxGeometry args={[0.85, 0.12, 0.02]} />
            </Toon>
          </group>
        );
      })}
      {panels.slice(0, 2).map((a, i) => {
        const b = panels[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        return (
          <Toon
            key={`l${i}`}
            color={PALETTE.link}
            outline={0}
            opacity={0.4 + highlight * 0.6}
            position={[(a.x + b.x) / 2, 1.05, (a.z + b.z) / 2]}
            rotation={[0, flatRot(dx, dz), 0]}
            emissive={PALETTE.link}
            emissiveIntensity={0.45 + highlight * 0.5}
          >
            <boxGeometry args={[len, 0.07, 0.07]} />
          </Toon>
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
      <Toon color={PALETTE.text} outline={0.03} rotation={[Math.PI / 2, 0.4, 0]} scale={[0.26, 0.42, 0.26]}>
        <coneGeometry args={[1, 1, 4]} />
      </Toon>
      {click > 0.9 ? (
        <Toon
          color={PALETTE.gold}
          outline={0}
          position={[0, -0.12, 0]}
          scale={[0.9 * (click - 0.9) * 10, 0.02, 0.9 * (click - 0.9) * 10]}
          opacity={0.8 * (1 - (click - 0.9) * 6)}
          emissive={PALETTE.gold}
          emissiveIntensity={1}
        >
          <torusGeometry args={[1, 0.05, 8, 20]} />
        </Toon>
      ) : null}
    </group>
  );
};

/* ------------------------------------------------------------------ cabo ---- */

const Cable: React.FC = () => {
  const t = useTrack();
  const grow = t("cable.grow");
  const glow = t("cable.glow");
  const frame = useCurrentFrame();
  const segs = 30;
  const from = -6.4;
  const to = 6.2;
  const zAt = (f: number) => -1.6 + Math.sin(f * 2.4) * 0.7;
  return (
    <group>
      {Array.from({ length: segs }, (_, i) => {
        const shown = clamp(grow * segs - i, 0, 1);
        if (shown <= 0.001) return null;
        const x0 = lerp(from, to, i / segs);
        const x1 = lerp(from, to, (i + 1) / segs);
        const z0 = zAt(i / segs);
        const z1 = zAt((i + 1) / segs);
        const dx = x1 - x0;
        const dz = z1 - z0;
        const len = Math.hypot(dx, dz) * shown;
        const pulseHere = 0.5 + 0.5 * pulse(frame, 34, i * 6);
        return (
          <group key={i} position={[(x0 + x1) / 2, 0.06, (z0 + z1) / 2]} rotation={[0, flatRot(dx, dz), 0]}>
            <Toon color={PALETTE.cable} outline={0.02} scale={[shown, 1, 1]} emissive={PALETTE.cableDark} emissiveIntensity={0.2 + glow * (0.4 + pulseHere * 0.6)}>
              <boxGeometry args={[len, 0.17, 0.17]} />
            </Toon>
            {i % 6 === 2 ? (
              <Toon color={PALETTE.packet} outline={0.02} position={[0, 0.2, 0]} emissive={PALETTE.packet} emissiveIntensity={0.35 + glow * pulseHere}>
                <boxGeometry args={[0.3, 0.2, 0.3]} />
              </Toon>
            ) : null}
          </group>
        );
      })}
      {grow > 0.6 ? <Packet route={ROUTES.toGize} t={clamp((grow - 0.6) / 0.4, 0, 1)} size={0.26} hot={1} /> : null}
    </group>
  );
};

const Ship: React.FC = () => {
  const t = useTrack();
  const move = t("ship.track");
  const frame = useCurrentFrame();
  return (
    <group position={[lerp(-4.2, 4.6, clamp(move, 0, 1)), SHIP[1] + Math.sin(frame / 18) * 0.06, SHIP[2]]}>
      <Toon color={PALETTE.ship} outline={0.035} castShadow>
        <boxGeometry args={[1.5, 0.34, 0.68]} />
      </Toon>
      <Toon color={PALETTE.shipDark} outline={0.03} position={[0.3, 0.28, 0]}>
        <boxGeometry args={[0.55, 0.34, 0.55]} />
      </Toon>
      <Toon color={PALETTE.text} outline={0.03} position={[-0.35, 0.3, 0]}>
        <cylinderGeometry args={[0.08, 0.08, 0.44, 6]} />
      </Toon>
      <Toon color={PALETTE.foam} outline={0} position={[-1.2, -0.12, 0]} scale={[1.4, 0.02, 0.7]} opacity={0.5}>
        <boxGeometry args={[0.9, 0.06, 0.7]} />
      </Toon>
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
    <group position={[ANTENNA[0], 0.22, ANTENNA[2]]}>
      <Toon color={PALETTE.serverDark} outline={0.035} position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.13, 0.2, 1.6, 8]} />
      </Toon>
      <Toon color={PALETTE.router} outline={0.03} position={[0, 1.68, 0]}>
        <boxGeometry args={[0.34, 0.34, 0.18]} />
      </Toon>
      {[0, 1, 2].map((i) => {
        const k = (((waves * 1.6 + i * 0.33) % 1) + 1) % 1;
        const r = 0.7 + k * 2.9;
        const op = (1 - k) * 0.85 * waves;
        return (
          <group key={i} position={[0, 1.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <Toon color={PALETTE.packet} outline={0} opacity={op} emissive={PALETTE.packet} emissiveIntensity={0.9}>
              <torusGeometry args={[r, 0.03, 6, 26, Math.PI * 1.3]} />
            </Toon>
            <Toon color={PALETTE.packet} outline={0} opacity={op * 0.8} rotation={[0, Math.PI, 0]} emissive={PALETTE.packet} emissiveIntensity={0.9}>
              <torusGeometry args={[r, 0.03, 6, 26, Math.PI * 1.3]} />
            </Toon>
          </group>
        );
      })}
      <Toon color={PALETTE.teal} outline={0} position={[0, 1.86, 0]} scale={0.9 + pulse(frame, 26) * 0.3} emissive={PALETTE.teal} emissiveIntensity={1}>
        <sphereGeometry args={[0.09, 8, 6]} />
      </Toon>
    </group>
  );
};

const Phone: React.FC = () => {
  const frame = useCurrentFrame();
  const float = Math.sin(frame / 24) * 0.04;
  return (
    <group position={[PHONE[0], PHONE[1] + float, PHONE[2]]} rotation={[0, 0.5, 0]}>
      <Toon color={PALETTE.nodeDark} outline={0.035} castShadow>
        <boxGeometry args={[0.78, 1.36, 0.1]} />
      </Toon>
      <Toon color={PALETTE.nodeWindow} outline={0} position={[0, 0.02, 0.07]} emissive={PALETTE.nodeWindow} emissiveIntensity={0.55}>
        <boxGeometry args={[0.66, 1.2, 0.02]} />
      </Toon>
      <Toon color={PALETTE.packet} outline={0} position={[0, 0.26, 0.09]} emissive={PALETTE.packet} emissiveIntensity={0.85}>
        <boxGeometry args={[0.24, 0.24, 0.01]} />
      </Toon>
      {[0, 1, 2].map((i) => (
        <Toon key={i} color={PALETTE.pageEdge} outline={0} position={[0, -0.05 - i * 0.2, 0.09]}>
          <boxGeometry args={[0.48, 0.08, 0.01]} />
        </Toon>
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
      <Toon color={PALETTE.negative} outline={0.035} position={[shake, 0.4 + vanish * 0.25, 0]} scale={[k, k * 0.9, k]} emissive={PALETTE.negative} emissiveIntensity={0.55 + pulse(frame, 20) * 0.4} castShadow>
        <cylinderGeometry args={[0.8, 0.9, 0.44, 12]} />
      </Toon>
      <Toon color={PALETTE.warning} outline={0} position={[shake, 0.68 + vanish * 0.25, 0]} scale={[k * 0.85, k * 0.06, k * 0.85]} opacity={0.9 * k} emissive={PALETTE.warning} emissiveIntensity={1}>
        <cylinderGeometry args={[1, 1, 1, 16]} />
      </Toon>
      {vanish > 0.01 ? (
        <Toon color={PALETTE.warning} outline={0} position={[0, 0.08, 0]} scale={[0.6 + vanish * 4, 0.02, 0.6 + vanish * 4]} opacity={Math.max(0, 0.7 - vanish * 0.7)} emissive={PALETTE.warning} emissiveIntensity={0.9}>
          <torusGeometry args={[1, 0.04, 6, 28]} />
        </Toon>
      ) : null}
    </group>
  );
};

/* ----------------------------------------------------------------- globo ---- */

const Globe: React.FC = () => {
  const t = useTrack();
  const glow = t("final.glow");
  const frame = useCurrentFrame();
  const spin = frame / 260;
  const patches = [
    { lat: 0.4, lon: 0.2, size: 1.15 },
    { lat: 0.15, lon: 2.1, size: 0.8 },
    { lat: -0.35, lon: 3.6, size: 1.0 },
    { lat: 0.6, lon: 4.7, size: 0.72 },
    { lat: -0.05, lon: 5.4, size: 0.95 },
  ];
  return (
    <group position={[0, GLOBE.y, 0]} rotation={[0, spin, 0]}>
      <Toon color={PALETTE.globe} outline={0.02} emissive={PALETTE.globe} emissiveIntensity={0.15 + glow * 0.35} castShadow>
        <icosahedronGeometry args={[GLOBE.radius, 1]} />
      </Toon>
      {patches.map((p, i) => {
        const r = GLOBE.radius + 0.04;
        const x = Math.cos(p.lat) * Math.cos(p.lon) * r;
        const y = Math.sin(p.lat) * r;
        const z = Math.cos(p.lat) * Math.sin(p.lon) * r;
        return (
          <group key={i} position={[x, y, z]} rotation={[0, -p.lon + Math.PI / 2, 0]}>
            <Toon color={PALETTE.globeLand} outline={0.02} scale={[1, 1, 0.32]} emissive={PALETTE.teal} emissiveIntensity={0.12 + glow * 0.3}>
              <icosahedronGeometry args={[p.size, 0]} />
            </Toon>
          </group>
        );
      })}
      {[0.5, 1.1].map((tilt, i) => (
        <Toon key={i} color={PALETTE.packet} outline={0} rotation={[Math.PI / 2 + tilt, 0, tilt * 0.6]} opacity={0.35 + glow * 0.45} emissive={PALETTE.packet} emissiveIntensity={0.6 + glow * 0.4}>
          <torusGeometry args={[GLOBE.radius * 1.3, 0.025, 6, 48]} />
        </Toon>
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
  return (
    <>
      {items.map((it) => {
        const k = t(it.key);
        if (k <= 0.001) return null;
        const bob = Math.sin(frame / 18 + it.x) * 0.05;
        return (
          <group key={it.key} position={[it.x, it.y + bob, it.z]}>
            <Toon color={it.color} outline={0.035} scale={k * 0.7} emissive={it.color} emissiveIntensity={0.4 + k * 0.4} castShadow>
              <boxGeometry args={[1, 1, 1]} />
            </Toon>
            <Toon color={it.color} outline={0} position={[0, 0.55, 0]} scale={[k * 0.6, k * 0.025, k * 0.6]} opacity={0.5 * k} emissive={it.color} emissiveIntensity={0.8}>
              <torusGeometry args={[1, 0.06, 6, 20]} />
            </Toon>
          </group>
        );
      })}
    </>
  );
};

/* ---------------------------------------------------------------- mundo ----- */

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const has = (name: string) => isVisible(name, frame);
  return (
    <group>
      <Board />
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
