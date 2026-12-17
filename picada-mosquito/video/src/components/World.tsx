import { useCurrentFrame } from "remotion";
import { isVisible, sceneAt, track } from "../data/scenes";
import { PALETTE } from "../theme";
import { clamp, lerp } from "../utils/animation";
import { CarModel } from "./models/CarModel";
import {
  CloudCluster,
  HouseModel,
  LampPostModel,
  MountainPeak,
  PedestalAndRoad,
  StarField3D,
  TreeModel,
  wrapX,
} from "./models/EnvironmentModels";
import { MoonModel } from "./models/MoonModel";
import { AngleSectorXZ, GroundRuler10m, RayBeam } from "./models/OpticsModels";
import { EarthRotationSystem, SpaceScaleSystem } from "./models/SpaceModels";
import { WalkerModel } from "./models/WalkerModel";

// Mundo 3D persistente do diorama ("Por que a Lua parece seguir você?").
// Lê todas as trilhas no frame global -> continuidade perfeita em todos os cortes.

const LAMP_X = [-7.8, -3.9, 0, 7.6]; // poste em x=0 é o poste herói; deixa vão limpo para a curva em x=+4.5
const TREE_SPECS: Array<{ x: number; z: number; s: number; v: "pine" | "round" }> = [
  { x: -9.1, z: 0.45, s: 1.02, v: "round" },
  { x: -5.9, z: 0.35, s: 1.15, v: "pine" },
  { x: -2.1, z: 0.3, s: 0.96, v: "round" },
  { x: 1.9, z: 0.4, s: 1.12, v: "pine" },
  { x: 6.7, z: 0.3, s: 1.0, v: "round" },
  { x: 9.2, z: -0.1, s: 1.18, v: "pine" },
  { x: -8.4, z: -2.6, s: 0.92, v: "pine" },
  { x: 8.6, z: -2.8, s: 0.95, v: "round" },
];

const HOUSE_SPECS = [
  { x: -6.4, z: -2.55, s: 1.0, wall: PALETTE.houseWallB, roof: PALETTE.houseRoofB, hero: false },
  { x: -3.2, z: -2.65, s: 0.92, wall: PALETTE.houseWallC, roof: PALETTE.houseRoofA, hero: false },
  { x: 0.0, z: -2.55, s: 1.08, wall: PALETTE.houseWallA, roof: PALETTE.houseRoofB, hero: true },
  { x: 7.4, z: -2.6, s: 0.96, wall: PALETTE.houseWallB, roof: PALETTE.houseRoofA, hero: false },
];

const MOUNTAIN_SPECS = [
  // Vale cinematográfico no centro (x ≈ 0) para a Lua cheia brilhar 100% livre entre os picos!
  { x: -8.8, z: -5.85, r: 3.1, h: 4.5, color: PALETTE.mountainDark, rot: 0.2 },
  { x: -4.4, z: -5.75, r: 3.3, h: 4.8, color: PALETTE.mountainMid, rot: 0.7 },
  { x: 0.0, z: -6.05, r: 2.4, h: 2.55, color: PALETTE.mountainLight, rot: 0.35 },
  { x: 4.9, z: -5.8, r: 3.3, h: 4.65, color: PALETTE.mountainMid, rot: 1.1 },
  { x: 9.1, z: -5.75, r: 2.9, h: 4.15, color: PALETTE.mountainDark, rot: 0.5 },
];

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const curScene = sceneAt(frame);
  const key = curScene.voKey;

  const dioScale = clamp(track("diorama.scale", frame, 1), 0, 1.25);
  const spaceBg = clamp(track("space.bg", frame, 0), 0, 1);
  const scrollOffset = track("scroll.offset", frame, 0);
  const layerHi = clamp(track("layers.highlight", frame, 0), 0, 1);
  const dioGlow = clamp(track("diorama.glow", frame, 0), 0, 1);

  // Personagens
  const walkerAScale = track("walkerA.scale", frame, 1);
  const walkerAX = track("walkerA.x", frame, -2.2);
  const walkerAPitch = track("walkerA.headPitch", frame, 0);
  const walkerAStep = track("walkerA.step", frame, 0);
  const walkerBScale = track("walkerB.scale", frame, 0);
  const walkerBX = track("walkerB.x", frame, 0.8);

  // Carros
  const carMainScale = track("carMain.scale", frame, 0);
  const carMainX = track("carMain.x", frame, 0);
  const carMainZ = track("carMain.z", frame, 3.2);
  const carMainYaw = track("carMain.yaw", frame, 0);
  const carTwinScale = track("carTwin.scale", frame, 0);
  const carTwinX = track("carTwin.x", frame, -5);
  const carTwinOpacity = clamp(track("carTwin.opacity", frame, 1), 0, 1);

  // Lua falsa perto das nuvens (s8)
  const moonLowFalse = clamp(track("moon.lowFalse", frame, 0), 0, 1);

  // Raios & arcos
  const gazeDraw = clamp(track("gazeLine.draw", frame, 0), 0, 1);
  const rayMoonDraw = clamp(track("rayMoon.draw", frame, 0), 0, 1);
  const rayMoonBDraw = clamp(track("rayMoonB.draw", frame, 0), 0, 1);
  const rayPostDraw = clamp(track("rayPost.draw", frame, 0), 0, 1);
  const rayHouseDraw = clamp(track("rayHouse.draw", frame, 0), 0, 1);
  const rayMountDraw = clamp(track("rayMountain.draw", frame, 0), 0, 1);
  const rayParallelDraw = clamp(track("rayParallel.draw", frame, 0), 0, 1);
  const rulerDraw = clamp(track("ruler.draw", frame, 0), 0, 1);
  const arcPost = track("arcPost.angle", frame, 0);
  const arcHouse = track("arcHouse.angle", frame, 0);
  const arcMount = track("arcMountain.angle", frame, 0);
  const arcCurve = track("arcCurve.angle", frame, 0);

  // Sistemas espaciais (s9 e s15)
  const spaceScale = clamp(track("space.scale", frame, 0), 0, 1.25);
  const earthChain = clamp(track("earthChain.count", frame, 0), 0, 1);
  const earthSpin = track("earth.spin", frame, 0);
  const rotTrail = clamp(track("rotationTrail.draw", frame, 0), 0, 1);

  // Decide orientação, pose curiosa e fase de caminhada de walkerA por cena
  const isScrolling = key === "s3" || key === "s12" || key === "s13";
  const nearScroll = isScrolling ? scrollOffset : 0;
  const midScroll = isScrolling ? scrollOffset * 0.35 : 0;
  const farScroll = isScrolling ? scrollOffset * 0.06 : 0;

  let walkerAYaw = Math.PI / 2; // +x padrão
  let walkerACurious = 0;
  let walkerAHeadYaw = 0;
  let walkerAWalkAmp = 0;
  let walkerAWalkPhase = 0;
  let walkerAModelScale = 1.05;
  let walkerAZ = 3.2;

  if (key === "s1") {
    // GANCHO 1: 3/4 de perfil-frente olhando para a Lua cheia — mostra rosto, olhos, sobrancelha, cachecol, mão no queixo e mochila!
    walkerAYaw = 1.62; // ~93° (perfil levemente virado pra câmera: olhos, nariz e expressão super nítidos!)
    walkerACurious = 1;
    walkerAHeadYaw = 18;
    walkerAModelScale = 1.3; // destaque heróico no close-up do gancho
    walkerAZ = 3.35;
  } else if (key === "s2") {
    const loc = frame - curScene.startFrame;
    const tTurn = clamp(loc / 24, 0, 1);
    walkerAYaw = lerp(1.62, Math.PI / 2, tTurn);
    walkerACurious = 1 - tTurn;
    walkerAModelScale = lerp(1.3, 1.05, tTurn);
    walkerAZ = lerp(3.35, 3.2, tTurn);
    walkerAWalkAmp = clamp((loc - 10) / 14, 0, 1.15);
    walkerAWalkPhase = walkerAStep * Math.PI * 10;
  } else if (key === "s4") {
    walkerAYaw = -Math.PI / 2; // caminha para -x (sentido oposto ao walkerB!)
    walkerAWalkAmp = 0.95;
    walkerAWalkPhase = Math.abs(walkerAX) * 3.1;
  } else if (key === "s5" || key === "s6") {
    walkerAYaw = Math.PI / 2;
    const moving = walkerAX > 0.03 && walkerAX < 1.77;
    walkerAWalkAmp = moving ? 0.9 : 0;
    walkerAWalkPhase = walkerAX * 5.2;
  } else if (key === "s16") {
    walkerAYaw = Math.PI / 2;
    walkerAWalkAmp = 0.72;
    walkerAWalkPhase = (frame - curScene.startFrame) * 0.16;
  }

  // Posição da Lua principal (elevada no vale entre as montanhas; em s8 desliza para perto da nuvem baixa!)
  const moonBaseX = key === "s1" ? 0.55 : 0;
  const moonBaseY = key === "s1" ? 5.35 : key === "s7" ? 6.65 : key === "s3" ? 6.15 : 6.55;
  const moonPos: [number, number, number] = [
    lerp(moonBaseX, -0.55, moonLowFalse),
    lerp(moonBaseY, 4.35, moonLowFalse),
    lerp(-14, -4.1, moonLowFalse),
  ];
  const moonRadius = key === "s7" ? 2.05 : key === "s1" ? 1.58 : key === "s3" ? 1.65 : lerp(1.85, 1.05, moonLowFalse);
  const moonGlow = key === "s7" ? 1.38 : key === "s1" ? 1.25 : 1.0 + dioGlow * 0.28;

  // Destaque do poste/casa/montanha em s5–s6
  const postHi = key === "s5" ? 1 : layerHi;
  const wheelSpin = isScrolling
    ? scrollOffset * 3.2
    : (Math.abs(carMainX) + Math.abs(3.2 - carMainZ)) * 3.4;

  // Em s12–s13 os dois carros ficam em faixas paralelas para não colidirem!
  const twinActive = isVisible("carTwin", frame) && carTwinScale > 0.02;
  const mainLaneZ = twinActive ? 3.82 : carMainZ;

  // Posição do carro principal (em s10 mantém dentro [-3.1, +3.1] para caber inteiro na largura 9:16!)
  const carRenderX = key === "s10" ? (carMainX / 4.5) * 2.95 : carMainX;

  // Origem do olhar do walkerA na s1 (altura dos olhos com cabeça erguida)
  const gazeStart: [number, number, number] = [walkerAX + 0.24, 2.22, walkerAZ - 0.14];

  // Decide qual sistema espacial exibir (s9 = escala 30 Terras; s15 = rotação da Terra)
  const showSpaceScale = key === "s9" || (key === "s10" && spaceScale > 0.01);
  const showEarthSpin = key === "s15";

  return (
    <group>
      {/* Estrelas 3D de fundo */}
      {isVisible("stars", frame) ? <StarField3D frame={frame} boost={0.45 + spaceBg * 0.75} /> : null}

      {/* Lua cheia no céu do diorama (some quando o espaço profundo assume em s9/s15) */}
      {isVisible("moon", frame) && !showSpaceScale && !showEarthSpin ? (
        <group scale={clamp(dioScale * (1 - spaceScale * 0.8), 0, 1.2)}>
          <MoonModel position={moonPos} radius={moonRadius} glowBoost={moonGlow} withLight />
        </group>
      ) : null}

      {/* Nuvens baixas low-poly (em s8 a nuvem central fica bem na frente da Lua falsa!) */}
      {isVisible("clouds", frame) && dioScale > 0.02 ? (
        <group scale={dioScale}>
          <CloudCluster position={[lerp(-4.8, -1.6, moonLowFalse) + Math.sin(frame * 0.012) * 0.35, 4.7, -6.4]} scale={1.15} opacity={0.86} />
          <CloudCluster position={[lerp(4.4, 3.8, moonLowFalse) - Math.sin(frame * 0.01) * 0.3, 5.1, -7.2]} scale={1.0} opacity={0.8} />
          <CloudCluster
            position={[lerp(-2.8, -0.55, moonLowFalse), lerp(4.15, 4.3, moonLowFalse), lerp(-5.8, -2.55, moonLowFalse)]}
            scale={lerp(0.82, 1.18, moonLowFalse)}
            opacity={0.93}
          />
        </group>
      ) : null}

      {/* ==================== DIORAMA NOTURNO PERSISTENTE ==================== */}
      {dioScale > 0.005 ? (
        <group scale={dioScale}>
          {isVisible("pedestal", frame) ? (
            <PedestalAndRoad
              showRoad={isVisible("road", frame)}
              scrollOffset={nearScroll}
              layerHighlight={layerHi}
              glow={dioGlow}
            />
          ) : null}

          {/* Faixa próxima: postes de luz */}
          {isVisible("lampPosts", frame)
            ? LAMP_X.map((bx, i) => {
                const lx = isScrolling ? wrapX(bx, nearScroll, 10.2) : bx;
                const hero = !isScrolling && bx === 0;
                const withLight = (key === "s1" && bx === -3.9) || (hero && (key === "s1" || key === "s5" || key === "s16"));
                return (
                  <LampPostModel
                    key={`lp-${i}`}
                    position={[lx, 0.11, 1.4]}
                    hero={hero}
                    highlight={hero ? postHi : 0}
                    withLight={withLight}
                  />
                );
              })
            : null}

          {/* Faixa próxima: árvores multicamadas */}
          {isVisible("trees", frame)
            ? TREE_SPECS.map((t, i) => (
                <TreeModel
                  key={`tr-${i}`}
                  position={[isScrolling ? wrapX(t.x, nearScroll, 10.2) : t.x, 0.0, t.z]}
                  scale={t.s}
                  variant={t.v}
                />
              ))
            : null}

          {/* Faixa média: casas com janelas quentes */}
          {isVisible("houses", frame)
            ? HOUSE_SPECS.map((h, i) => (
                <HouseModel
                  key={`hs-${i}`}
                  position={[isScrolling ? wrapX(h.x, midScroll, 9.8) : h.x, 0.0, h.z]}
                  scale={h.s}
                  wallColor={h.wall}
                  roofColor={h.roof}
                  hero={!isScrolling && h.hero}
                  highlight={!isScrolling && h.hero ? layerHi : 0}
                />
              ))
            : null}

          {/* Faixa distante: montanhas com cumes iluminados */}
          {isVisible("mountains", frame)
            ? MOUNTAIN_SPECS.map((m, i) => (
                <MountainPeak
                  key={`mt-${i}`}
                  position={[isScrolling ? wrapX(m.x, farScroll, 10.2) : m.x, 0.0, m.z]}
                  radius={m.r}
                  height={m.h}
                  color={m.color}
                  rotationY={m.rot}
                  highlight={i === 2 ? layerHi : 0}
                />
              ))
            : null}

          {/* Personagem A (herói do Gancho 1!) */}
          {isVisible("walkerA", frame) && walkerAScale > 0.01 ? (
            <group>
              <WalkerModel
                variant="heroA"
                position={[walkerAX, 0.045, walkerAZ]}
                yaw={walkerAYaw}
                scale={walkerAScale}
                headPitchDeg={walkerAPitch}
                headYawDeg={walkerAHeadYaw}
                curious={walkerACurious}
                walkAmp={walkerAWalkAmp}
                walkPhase={walkerAWalkPhase}
                frame={frame}
                modelScale={walkerAModelScale}
              />
              {/* Luz suave de luar no rosto do herói durante o Gancho 1 */}
              {key === "s1" ? (
                <pointLight position={[walkerAX + 1.35, 3.0, walkerAZ + 1.65]} color="#e6f2ff" intensity={2.4} distance={6.5} decay={1.4} />
              ) : null}
            </group>
          ) : null}

          {/* Personagem B (sentido oposto na s4) */}
          {isVisible("walkerB", frame) && walkerBScale > 0.01 ? (
            <WalkerModel
              variant="walkerB"
              position={[walkerBX, 0.045, 3.2]}
              yaw={Math.PI / 2}
              scale={walkerBScale}
              walkAmp={0.95}
              walkPhase={Math.abs(walkerBX) * 3.1 + 1.1}
              frame={frame}
              modelScale={1.05}
            />
          ) : null}

          {/* Carro principal (coral) */}
          {isVisible("carMain", frame) && carMainScale > 0.01 ? (
            <CarModel
              position={[carRenderX, 0.045, mainLaneZ]}
              yawDeg={carMainYaw}
              scale={carMainScale}
              color={PALETTE.carMain}
              darkColor={PALETTE.carMainDark}
              wheelSpin={wheelSpin}
            />
          ) : null}

          {/* Carro emparelhado (âmbar, s12–s13) */}
          {isVisible("carTwin", frame) && carTwinScale > 0.01 ? (
            <CarModel
              position={[carTwinX, 0.045, 2.52]}
              yawDeg={0}
              scale={carTwinScale}
              color={PALETTE.carTwin}
              darkColor={PALETTE.carTwinDark}
              opacity={carTwinOpacity}
              wheelSpin={wheelSpin}
            />
          ) : null}

          {/* ==================== GEOMETRIAS ÓTICAS 3D ==================== */}
          {/* Linha pontilhada de olhar do Gancho 1 (s1) */}
          {gazeDraw > 0.01 ? (
            <RayBeam
              from={gazeStart}
              to={[moonPos[0] - 0.15, moonPos[1] - 0.85, moonPos[2] + 1.8]}
              draw={gazeDraw}
              color={PALETTE.rayGaze}
              radius={0.042}
              dashed
              dashCount={18}
              opacity={0.92}
            />
          ) : null}

          {/* Régua de chão 10 m × 10 m (s5–s6) */}
          {isVisible("groundRuler", frame) && rulerDraw > 0.01 ? <GroundRuler10m draw={rulerDraw} /> : null}

          {/* Raios em s4 (duas pessoas olhando a Lua) */}
          {key === "s4" && rayMoonDraw > 0.01 ? (
            <RayBeam
              from={[walkerAX, 1.75, 3.2]}
              to={[moonPos[0] - 0.5, moonPos[1] - 0.5, moonPos[2] + 1.8]}
              draw={rayMoonDraw}
              color={PALETTE.rayMoon}
              radius={0.055}
              dashed
              dashCount={18}
            />
          ) : null}
          {key === "s4" && rayMoonBDraw > 0.01 ? (
            <RayBeam
              from={[walkerBX, 1.75, 3.2]}
              to={[moonPos[0] + 0.5, moonPos[1] - 0.5, moonPos[2] + 1.8]}
              draw={rayMoonBDraw}
              color="#ffd166"
              radius={0.055}
              dashed
              dashCount={18}
            />
          ) : null}

          {/* Raio de s13 (atravessa carTwin até a Lua) e s14 (direção fixa -z durante curva 90°) */}
          {(key === "s13" || key === "s14") && rayMoonDraw > 0.01 ? (
            <RayBeam
              from={[carMainX, 0.95, mainLaneZ]}
              to={[key === "s14" ? carMainX * 0.45 : 0, moonPos[1] - 0.4, moonPos[2] + 1.5]}
              draw={rayMoonDraw}
              color={PALETTE.rayMoon}
              radius={0.055}
              dashed={key === "s13"}
              dashCount={18}
            />
          ) : null}

          {/* Raios e transferidores de s5–s6 (poste 45°, casa ~5.7°, montanha ~0.06° [10× visual]) */}
          {rayPostDraw > 0.01 ? (
            <>
              <RayBeam from={[0, 1.15, 3.2]} to={[0, 1.15, 1.4]} draw={rayPostDraw} color={PALETTE.rayPost} radius={0.032} dashed dashCount={6} opacity={0.55} />
              <RayBeam from={[walkerAX, 1.15, 3.2]} to={[0, 1.15, 1.4]} draw={rayPostDraw} color={PALETTE.rayPost} radius={0.058} />
              <AngleSectorXZ center={[0, 0.16, 1.4]} radius={1.65} startDeg={-90} sweepDeg={arcPost} color={PALETTE.rayPost} opacity={0.44} />
            </>
          ) : null}

          {rayHouseDraw > 0.01 ? (
            <>
              <RayBeam from={[0, 1.25, 3.2]} to={[0, 1.25, -2.55]} draw={rayHouseDraw} color={PALETTE.rayHouse} radius={0.03} dashed dashCount={10} opacity={0.5} />
              <RayBeam from={[walkerAX, 1.25, 3.2]} to={[0, 1.25, -2.55]} draw={rayHouseDraw} color={PALETTE.rayHouse} radius={0.052} />
              <AngleSectorXZ center={[0, 0.17, -2.55]} radius={3.9} startDeg={-90} sweepDeg={Math.max(arcHouse * 2.2, arcHouse)} color={PALETTE.rayHouse} opacity={0.38} />
            </>
          ) : null}

          {rayMountDraw > 0.01 ? (
            <>
              <RayBeam from={[0, 1.5, 3.2]} to={[0, 2.2, -5.9]} draw={rayMountDraw} color={PALETTE.rayMountain} radius={0.028} dashed dashCount={12} opacity={0.45} />
              <RayBeam from={[walkerAX, 1.5, 3.2]} to={[0, 2.2, -5.9]} draw={rayMountDraw} color={PALETTE.rayMountain} radius={0.05} />
              <AngleSectorXZ center={[0, 0.18, -5.9]} radius={6.2} startDeg={-90} sweepDeg={arcMount * 5.0} color={PALETTE.rayMountain} opacity={0.42} />
            </>
          ) : null}

          {/* Raios paralelos em s10 e s16 */}
          {rayParallelDraw > 0.01 ? (
            <>
              <RayBeam
                from={[key === "s10" ? -2.95 : -4.5, 1.0, 3.2]}
                to={[key === "s10" ? -2.88 : -4.42, moonBaseY, -13.5]}
                draw={rayParallelDraw}
                color={PALETTE.rayMoon}
                radius={0.072}
              />
              <RayBeam
                from={[key === "s10" ? carRenderX : 4.5, 1.0, key === "s10" ? 3.2 : carMainZ]}
                to={[key === "s10" ? carRenderX - 0.06 : 4.42, moonBaseY, -13.5]}
                draw={rayParallelDraw}
                color={PALETTE.rayMoon}
                radius={0.072}
              />
              {key === "s16" ? (
                <RayBeam from={[walkerAX, 1.65, 3.2]} to={[walkerAX, moonBaseY, -13.5]} draw={rayParallelDraw} color="#93e9ff" radius={0.048} dashed dashCount={16} opacity={0.8} />
              ) : null}
            </>
          ) : null}

          {/* Arco amarelo de 90° na esquina da curva (s14) */}
          {arcCurve > 0.1 && key === "s14" ? (
            <AngleSectorXZ center={[4.5, 0.14, 3.2]} radius={2.35} startDeg={0} sweepDeg={arcCurve} color={PALETTE.rayCurve} opacity={0.48} />
          ) : null}
        </group>
      ) : null}

      {/* ==================== SISTEMAS ESPACIAIS 3D (s9 e s15) ==================== */}
      {showSpaceScale ? <SpaceScaleSystem scale={spaceScale} chainProgress={earthChain} frame={frame} /> : null}
      {showEarthSpin ? <EarthRotationSystem scale={spaceScale} spinDeg={earthSpin} trailProgress={rotTrail} /> : null}
    </group>
  );
};
