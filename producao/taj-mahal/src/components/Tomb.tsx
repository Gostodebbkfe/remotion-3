import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { rand, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, type Instance } from "./Instanced";
import { CHHATRIS, DOME, MINARETS, MINARET_H, PLINTH, RAMP, TERRACE, TOMB } from "./siteConstants";

/** 0–1. */
const c01 = (v: number) => Math.min(1, Math.max(0, v));

// O mausoléu: núcleo de tijolo (core.build) revestido de mármore (veneer.build, por fiadas), portal em arco nas quatro
// faces, tambor e domo duplo (dome.build; dome.xray deixa a casca externa translúcida e mostra a interna), chhatris,
// pináculo dourado, os quatro minaretes (minarets.build; minarets.tilt inclina para fora; minarets.fall acentua no
// terremoto), a decoração (flores de pietra dura e caligrafia), os andaimes durante a obra e a rampa de terra (cena 4).
// A poluição (pollution.tint) amarela o mármore; a lama de argila (mudpack.on) cobre domo e minaretes na cena 8.

const T = PLINTH.top; // 11 m: topo do pedestal
const H = TOMB.roof - T; // 29 m: altura do corpo até a linha do telhado

/** Planta do túmulo (quadrado com cantos chanfrados) como forma 2D centrada, com meio-lado `half`. */
const planShape = (half: number) => {
  const c = TOMB.chamfer * (half / TOMB.half);
  const pts: [number, number][] = [[-half + c, -half], [half - c, -half], [half, -half + c], [half, half - c], [half - c, half], [-half + c, half], [-half, half - c], [-half, -half + c]];
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  return s;
};

/** Planta extrudada em y (altura `height`), com meio-lado `half`. */
const planGeometry = (half: number, height: number) => {
  const s = planShape(half);
  const g = new THREE.ExtrudeGeometry(s, { depth: height, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  return g;
};

/** Arco pontiagudo do pishtaq como forma 2D: base em y = 0, largura `w`, retângulo até `hRect`, ponta em `apex`. */
const archShape = (w: number, hRect: number, apex: number) => {
  const s = new THREE.Shape();
  const cy = hRect + (apex - hRect) * 0.55; // ponto de controle: tangente vertical na imposta, ângulo na ponta
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, hRect);
  s.quadraticCurveTo(-w / 2, cy, 0, apex);
  s.quadraticCurveTo(w / 2, cy, w / 2, hRect);
  s.lineTo(w / 2, 0);
  s.closePath();
  return s;
};

/** Moldura do portal: anel em arco (externo `w`×`apex`, vão interno `iw`×`iapex`), extrudado 0,6 m. */
const archFrameGeometry = (w: number, hRect: number, apex: number, iw: number, ihRect: number, iapex: number) => {
  const outer = archShape(w, hRect, apex);
  outer.holes.push(archShape(iw, ihRect, iapex));
  return new THREE.ExtrudeGeometry(outer, { depth: 0.6, bevelEnabled: false });
};

/** Blocos de mármore espalhados no nível dos andaimes que está sendo revestido (veneer 0–1 → níveis 0–5). */
const liftBlocks = (veneer: number): Instance[] => {
  const lvl = Math.min(5, Math.floor(veneer * 6));
  const y = T + 4 + lvl * 5 + 0.65;
  const R = TOMB.half + 4.5;
  const out: Instance[] = [];
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2 + lvl * 0.4;
    out.push({ p: [TOMB.x + Math.cos(a) * R, y, TOMB.z + Math.sin(a) * R], r: [0, a + 0.6, 0], s: [1.3, 1.1, 0.9], c: PALETTE.marble });
  }
  return out;
};

/** Perfil do domo externo (cebola): raio por altura, do tambor ao topo. */
const onionProfile: [number, number][] = [[13.5, 0], [14.6, 3], [14.2, 7], [12, 11], [8.4, 14.5], [4.4, 17], [1.4, 18.2], [0.25, 18.6]];
const lathe = (profile: [number, number][], segments = 24) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments);

const MARBLE = new THREE.Color(PALETTE.marble);
const YELLOW = new THREE.Color(PALETTE.marbleYellow);

export const Tomb: React.FC = () => {
  const frame = useCurrentFrame();
  const core = c01(track("core.build", frame, 1));
  const veneer = c01(track("veneer.build", frame, 1));
  const domeB = c01(track("dome.build", frame, 1));
  const xray = c01(track("dome.xray", frame, 0));
  const minB = c01(track("minarets.build", frame, 1));
  const tilt = c01(track("minarets.tilt", frame, 0));
  const fall = c01(track("minarets.fall", frame, 0));
  const flowers = c01(track("decor.flowers", frame, 1));
  const calligraphy = c01(track("decor.calligraphy", frame, 1));
  const pollution = c01(track("pollution.tint", frame, 0));
  const mud = c01(track("mudpack.on", frame, 0));
  const ramp = c01(track("ramp.on", frame, 0));

  const geos = useMemo(() => ({
    // topo do núcleo 12 cm ABAIXO do topo do revestimento: com os dois coplanares em
    // TOMB.roof o telhado ficava em z-fighting ("teto piscando") nos movimentos de câmera
    core: planGeometry(TOMB.half, H - 0.12),
    veneer: planGeometry(TOMB.half + 0.6, H),
    drum: new THREE.CylinderGeometry(13.5, 13.5, DOME.drumTop - TOMB.roof, 24),
    outer: lathe(onionProfile),
    inner: lathe([[DOME.innerRadius, 0], [8.4, 3.5], [7, 6.5], [4.6, 8], [1.5, 8.7], [0.2, 8.8]]),
    shaft: new THREE.CylinderGeometry(1.9, 2.5, MINARET_H, 10).translate(0, MINARET_H / 2, 0),
    balcony: new THREE.CylinderGeometry(3.6, 3.6, 0.7, 12),
    ring: new THREE.TorusGeometry(2.1, 0.14, 6, 24).rotateX(Math.PI / 2),
    capCore: new THREE.ShapeGeometry(planShape(TOMB.half)),
    // o revestimento em corte é um ANEL (a pele de mármore em volta do núcleo), não um quadrado cheio
    capVeneer: (() => {
      const ring = planShape(TOMB.half + 0.8);
      ring.holes.push(planShape(TOMB.half - 1.2));
      return new THREE.ShapeGeometry(ring);
    })(),
    pishtaq: archFrameGeometry(20, 20, 28, 10, 17, 24),
    pishtaqEdge: archFrameGeometry(20.9, 20.45, 28.9, 19.9, 19.95, 27.9),
    iwan: new THREE.ShapeGeometry(archShape(10.2, 17.1, 24.2)),
  }), []);
  const mats = useMemo(() => ({
    marble: new THREE.MeshStandardMaterial({ color: PALETTE.marble, ...MATTE }),
    shade: new THREE.MeshStandardMaterial({ color: PALETTE.marbleShade, ...MATTE }),
    brick: new THREE.MeshStandardMaterial({ color: "#c47a5e", ...MATTE }),
    recess: new THREE.MeshStandardMaterial({ color: "#6e5d55", ...MATTE }),
    inner: new THREE.MeshStandardMaterial({ color: PALETTE.marbleShade, ...MATTE }),
    gold: new THREE.MeshStandardMaterial({ color: PALETTE.gold, roughness: 0.4, metalness: 0.6, flatShading: true }),
    wood: new THREE.MeshStandardMaterial({ color: PALETTE.wood, ...MATTE }),
    earth: new THREE.MeshStandardMaterial({ color: PALETTE.soil, ...MATTE }),
    mud: new THREE.MeshStandardMaterial({ color: "#9c7b52", ...MATTE, transparent: true, opacity: 0 }),
    white: new THREE.MeshStandardMaterial({ ...MATTE }),
    // peças que recebem o corte (raio-x da cena 7): a metade norte (z < TOMB.z) some e mostra a seção do domo duplo
    shell: new THREE.MeshStandardMaterial({ color: PALETTE.marble, ...MATTE, clipShadows: true }),
    body: new THREE.MeshStandardMaterial({ color: PALETTE.marble, ...MATTE, clipShadows: true }),
    frameCut: new THREE.MeshStandardMaterial({ color: PALETTE.marbleShade, ...MATTE, clipShadows: true }),
    brickCut: new THREE.MeshStandardMaterial({ color: "#c47a5e", ...MATTE, clipShadows: true }),
    recessCut: new THREE.MeshStandardMaterial({ color: "#6e5d55", ...MATTE, clipShadows: true }),
    mudShell: new THREE.MeshStandardMaterial({ color: "#9c7b52", ...MATTE, transparent: true, opacity: 0, clipShadows: true }),
    capCore: new THREE.MeshStandardMaterial({ color: "#c98a6a", ...MATTE }), // tijolo em corte (seção)
    capVeneer: new THREE.MeshStandardMaterial({ color: PALETTE.marble, ...MATTE }), // mármore do revestimento em corte
  }), []);
  // o plano de corte avança do norte para o centro conforme dome.xray (0 → 1): a fatia norte some e a seção aparece
  const cutPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), -TOMB.z + 90), []);
  cutPlane.constant = -(TOMB.z - (1 - xray) * 90);
  const cut = xray > 0.002 ? [cutPlane] : [];
  for (const m of [mats.shell, mats.mudShell, mats.body, mats.frameCut, mats.brickCut, mats.recessCut]) m.clippingPlanes = cut;
  // o corte não tem tampa: a casca do domo mostra a face interna da outra metade; o corpo recebe uma seção explícita abaixo
  mats.shell.side = THREE.DoubleSide;
  // poluição: o mármore amarela; raio-x: as cascas ficam translúcidas
  mats.marble.color.copy(MARBLE).lerp(YELLOW, pollution);
  mats.shade.color.copy(new THREE.Color(PALETTE.marbleShade)).lerp(YELLOW, pollution);
  for (const m of [mats.shell, mats.body, mats.frameCut]) m.color.copy(MARBLE).lerp(YELLOW, pollution * 0.9);
  mats.frameCut.color.copy(new THREE.Color(PALETTE.marbleShade)).lerp(YELLOW, pollution);
  mats.mudShell.opacity = mud * 0.92;
  mats.mud.opacity = mud * 0.92;
  mats.inner.color.copy(new THREE.Color(PALETTE.marbleShade)).lerp(new THREE.Color("#7fd0e8"), xray * domeB);
  mats.mud.depthWrite = false;

  // andaimes: visíveis enquanto algo está sendo erguido
  const building = [core, veneer, domeB, minB].some((v) => v > 0.01 && v < 0.99);
  const scaffold = useMemo(() => {
    const posts: Instance[] = [];
    const planks: Instance[] = [];
    const R = TOMB.half + 4.5;
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const x = TOMB.x + Math.cos(a) * R;
      const z = TOMB.z + Math.sin(a) * R;
      posts.push({ p: [x, T + H / 2, z], s: [0.22, H + 4, 0.22], c: PALETTE.wood });
    }
    for (let lvl = 0; lvl < 6; lvl++) {
      const y = T + 4 + lvl * 5;
      for (let i = 0; i < 28; i++) {
        const a0 = (i / 28) * Math.PI * 2;
        const a1 = ((i + 1) / 28) * Math.PI * 2;
        const x0 = TOMB.x + Math.cos(a0) * R, z0 = TOMB.z + Math.sin(a0) * R;
        const x1 = TOMB.x + Math.cos(a1) * R, z1 = TOMB.z + Math.sin(a1) * R;
        planks.push({ p: [(x0 + x1) / 2, y, (z0 + z1) / 2], r: [0, -Math.atan2(z1 - z0, x1 - x0), 0], s: [Math.hypot(x1 - x0, z1 - z0) + 0.4, 0.14, 0.7], c: "#a58659" });
      }
    }
    return { posts, planks };
  }, []);

  // decoração: caligrafia (mármore negro) ao redor do portal sul e flores de pietra dura nos painéis laterais
  const decor = useMemo(() => {
    const letters: Instance[] = [];
    const gems: Instance[] = [];
    const zf = TOMB.z + TOMB.half + 0.75;
    const GEMS = ["#2b4fb8", "#2e9a5a", "#3fb8c8", "#c0392b", "#3a8a5c", "#f1e8d6", "#8a4a9a"];
    for (let i = 0; i < 26; i++) {
      const x = -11.5 + i * 0.92;
      letters.push({ p: [x, T + 26.5, zf], s: [0.7, 1.6, 0.2], c: PALETTE.basalt }); // faixa superior do portal
      letters.push({ p: [x, T + 1.5, zf], s: [0.7, 1.1, 0.2], c: PALETTE.basalt }); // rodapé (dado)
    }
    for (let j = 0; j < 15; j++) {
      const y = T + 3.5 + j * 1.5;
      letters.push({ p: [-11.8, y, zf], s: [0.7, 1.2, 0.2], c: PALETTE.basalt }, { p: [11.8, y, zf], s: [0.7, 1.2, 0.2], c: PALETTE.basalt });
    }
    for (const sx of [-1, 1]) {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 2; c++) {
          const k = `g${sx}${r}${c}`;
          const cx = sx * (17.5 + c * 4.2);
          const cy = T + 3 + r * 4.2;
          const col = GEMS[Math.floor(rand(k) * 5)];
          gems.push({ p: [cx, cy, zf], s: [0.5, 0.5, 0.2], c: "#f1e8d6" }); // miolo claro
          for (const [dx, dy] of [[0, 0.9], [0, -0.9], [0.9, 0], [-0.9, 0]]) gems.push({ p: [cx + dx, cy + dy, zf], s: [0.55, 0.55, 0.2], c: col });
          for (const [dx, dy] of [[0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]]) gems.push({ p: [cx + dx, cy + dy, zf], s: [0.4, 0.4, 0.2], c: PALETTE.garden });
        }
      }
    }
    return { letters, gems };
  }, []);

  // inclinação dos minaretes para fora do túmulo (eixo de rotação perpendicular à direção "para fora")
  const minarets = useMemo(
    () =>
      MINARETS.map(([mx, mz]) => {
        const ox = mx - TOMB.x;
        const oz = mz - TOMB.z;
        const len = Math.hypot(ox, oz);
        const axis = new THREE.Vector3(oz / len, 0, -ox / len);
        return { x: mx, z: mz, axis };
      }),
    [],
  );

  const rampLen = Math.hypot(TOMB.roof - TERRACE.top, RAMP.z0 - RAMP.z1);
  const rampAngle = Math.atan2(TOMB.roof - TERRACE.top, RAMP.z0 - RAMP.z1);
  // a rampa cresce do pé (sul, no terraço) para cima: o centro do bloco acompanha o comprimento já construído
  const rampDz = RAMP.z0 - RAMP.z1;
  const rampDy = TOMB.roof - TERRACE.top;

  return (
    <group>
      {/* rampa de terra (esquemática) encostada na face sul, do pedestal ao telhado */}
      {ramp > 0.002 ? (
        <mesh position={[0, TERRACE.top + (rampDy / 2) * ramp - 0.3, RAMP.z0 - (rampDz / 2) * ramp]} rotation={[rampAngle, 0, 0]} scale={[1, 1, ramp]} castShadow receiveShadow>
          <boxGeometry args={[RAMP.w, 1.2, rampLen]} />
          <primitive object={mats.earth} attach="material" />
        </mesh>
      ) : null}
      {/* núcleo de tijolo e revestimento de mármore (sobem por fiadas) */}
      {core > 0.002 ? (
        <mesh geometry={geos.core} position={[TOMB.x, T, TOMB.z]} scale={[1, core, 1]} castShadow receiveShadow material={mats.brickCut} />
      ) : null}
      {veneer > 0.002 ? (
        <mesh geometry={geos.veneer} position={[TOMB.x, T, TOMB.z]} scale={[1, veneer, 1]} castShadow receiveShadow material={mats.body} />
      ) : null}
      {/* seção do corpo no raio-x (cena 7): revestimento de mármore em volta do núcleo de tijolo */}
      {xray > 0.002 && Math.max(core, veneer) > 0.9 && -cutPlane.constant > TOMB.z - TOMB.half - 0.5 ? (
        <group position={[TOMB.x, T + (H / 2) * Math.max(core, veneer), Math.min(TOMB.z, -cutPlane.constant) + 0.03]} rotation={[0, Math.PI, 0]} scale={[1, (H / TOMB.half / 2) * Math.max(core, veneer), 1]}>
          {veneer > 0.9 ? <mesh geometry={geos.capVeneer} material={mats.capVeneer} /> : null}
          <mesh geometry={geos.capCore} position={[0, 0, 0.02]} material={mats.capCore} />
        </group>
      ) : null}
      {/* portais (pishtaq) nas quatro faces: moldura clara e arco escuro; nichos nos cantos chanfrados */}
      {veneer > 0.9 ? (
        <group position={[TOMB.x, T, TOMB.z]}>
          {[0, 1, 2, 3].map((i) => (
            <group key={i} rotation={[0, (i * Math.PI) / 2, 0]} position={[0, 0, 0]}>
              {/* moldura em arco (anel extrudado) com o iwan escuro no fundo do vão */}
              <mesh geometry={geos.pishtaq} position={[0, 0, TOMB.half + 0.3]} castShadow material={mats.frameCut} />
              <mesh geometry={geos.iwan} position={[0, 0, TOMB.half + 0.74]} material={mats.recessCut} />
              {/* filete escuro em volta da moldura (o contorno do pishtaq) */}
              <mesh geometry={geos.pishtaqEdge} position={[0, 0, TOMB.half + 0.62]} material={mats.recessCut} />
            </group>
          ))}
          {[1, 3, 5, 7].map((k) => {
            const a = (k * Math.PI) / 4;
            const r = (TOMB.half - TOMB.chamfer / 2) * Math.SQRT2 + 0.9;
            return (
              <mesh key={k} position={[Math.sin(a) * (r + 0.9), 9, Math.cos(a) * (r + 0.9)]} rotation={[0, a, 0]}>
                <boxGeometry args={[5, 12, 0.5]} />
                <primitive object={mats.recessCut} attach="material" />
              </mesh>
            );
          })}
        </group>
      ) : null}
      {/* tambor, domo duplo, pináculo */}
      {domeB > 0.002 ? (
        <group position={[TOMB.x, T, TOMB.z]} scale={[1, domeB, 1]}>
          <mesh geometry={geos.drum} position={[0, TOMB.roof - T + (DOME.drumTop - TOMB.roof) / 2, 0]} castShadow material={mats.shell} />
          <mesh geometry={geos.outer} position={[0, DOME.drumTop - T, 0]} castShadow material={mats.shell} />
          {/* lama de argila sobre o domo (cena 8): só existe com mud > 0 — mesmo com
              opacity 0 um mesh transparente escreve profundidade e recortava a água/
              transparentes atrás da silhueta do domo */}
          {mud > 0.002 ? (
            <mesh geometry={geos.outer} position={[0, DOME.drumTop - T, 0]} scale={[1.015, 1.012, 1.015]} material={mats.mudShell} />
          ) : null}
          {/* casca interna (visível no raio-x) */}
          <mesh geometry={geos.inner} position={[0, DOME.innerCrown - 8.8 - T, 0]} material={mats.inner} />
          {/* filete no alto do tambor e anel de lótus na base do domo */}
          <mesh position={[0, DOME.drumTop - T - 0.5, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.shade}>
            <torusGeometry args={[13.6, 0.28, 6, 36]} />
          </mesh>
          <mesh position={[0, DOME.drumTop - T + 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.shade} castShadow>
            <torusGeometry args={[14.2, 0.5, 6, 36]} />
          </mesh>
          {/* pináculo dourado */}
          <mesh position={[0, (DOME.crown + DOME.finialTop) / 2 - T, 0]} castShadow material={mats.gold}>
            <cylinderGeometry args={[0.45, 0.6, DOME.finialTop - DOME.crown, 8]} />
          </mesh>
          {[DOME.crown + 1.5, DOME.crown + 4.5, DOME.crown + 7.5, DOME.crown + 10.5].map((y, i) => (
            <mesh key={i} position={[0, y - T, 0]} material={mats.gold}>
              <sphereGeometry args={[1.6 - i * 0.25, 10, 8]} />
            </mesh>
          ))}
        </group>
      ) : null}
      {/* chhatris nos cantos do telhado */}
      {domeB > 0.9
        ? CHHATRIS.filter(([, cz]) => xray < 0.5 || cz > TOMB.z).map(([cx, cz], i) => (
            <group key={i} position={[cx, TOMB.roof, cz]}>
              <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
                <boxGeometry args={[9, 1, 9]} />
                <primitive object={mats.shade} attach="material" />
              </mesh>
              {[[-3.2, -3.2], [3.2, -3.2], [-3.2, 3.2], [3.2, 3.2]].map(([px, pz], j) => (
                <mesh key={j} position={[px, 4, pz]} castShadow material={mats.marble}>
                  <cylinderGeometry args={[0.55, 0.6, 6, 8]} />
                </mesh>
              ))}
              <mesh position={[0, 7.4, 0]} castShadow material={mats.shade}>
                <cylinderGeometry args={[5, 5, 0.8, 8]} />
              </mesh>
              <mesh position={[0, 7.8, 0]} castShadow material={mats.marble}>
                <sphereGeometry args={[4.6, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              </mesh>
            </group>
          ))
        : null}
      {/* minaretes: sobem, inclinam-se para fora e acentuam a inclinação no terremoto */}
      {minB > 0.002
        ? minarets.map((m, i) => {
            const q = new THREE.Quaternion().setFromAxisAngle(m.axis, (tilt * 1.5 + fall * 5) * (Math.PI / 180));
            return (
              <group key={i} position={[m.x, T, m.z]} quaternion={[q.x, q.y, q.z, q.w]} scale={[1, minB, 1]}>
                <mesh geometry={geos.shaft} castShadow receiveShadow material={mats.marble} />
                <mesh geometry={geos.shaft} scale={[1.03, 1, 1.03]} material={mats.mud} />
                {[MINARET_H / 3, (MINARET_H * 2) / 3, MINARET_H].map((y, j) => (
                  <group key={j}>
                    <mesh geometry={geos.balcony} position={[0, y, 0]} castShadow material={mats.shade} />
                    <mesh geometry={geos.ring} position={[0, y - 0.7, 0]} material={mats.recess} />
                  </group>
                ))}
                <group position={[0, MINARET_H + 0.35, 0]}>
                  {[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].map(([px, pz], j) => (
                    <mesh key={j} position={[px, 1.6, pz]} material={mats.marble}>
                      <cylinderGeometry args={[0.3, 0.3, 3.2, 6]} />
                    </mesh>
                  ))}
                  <mesh position={[0, 3.6, 0]} castShadow material={mats.marble}>
                    <sphereGeometry args={[2.8, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  </mesh>
                </group>
              </group>
            );
          })
        : null}
      {/* decoração */}
      {calligraphy > 0.5 ? <Instanced items={decor.letters} geometry={UNIT_BOX} material={mats.white} color={null} /> : null}
      {flowers > 0.5 ? <Instanced items={decor.gems} geometry={UNIT_BOX} material={mats.white} color={null} /> : null}
      {/* blocos de mármore recém-chegados sobre os andaimes, no nível que está sendo revestido */}
      {building && veneer > 0.02 ? <Instanced items={liftBlocks(veneer)} geometry={UNIT_BOX} material={mats.white} color={null} shadow /> : null}
      {/* andaimes */}
      {building ? (
        <>
          <Instanced items={scaffold.posts} geometry={UNIT_BOX} material={mats.white} color={null} shadow />
          <Instanced items={scaffold.planks} geometry={UNIT_BOX} material={mats.white} color={null} />
        </>
      ) : null}
    </group>
  );
};

export const TOMB_TOP: Vec3 = [TOMB.x, DOME.finialTop, TOMB.z];
