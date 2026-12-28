import { useCurrentFrame } from "remotion";
import { HERO_BLOCK, isVisible, track } from "../data/scenes";
import { PALETTE } from "../theme";
import { KHUFU, PYRAMIDS } from "../utils/world";
import { clamp } from "../utils/animation";
import { Alignment } from "./Alignment";
import { Interior } from "./Interior";
import { Nile } from "./Nile";
import { Plateau, Quarry, SiteMark } from "./Plateau";
import { Block, Pyramid } from "./Pyramids";
import { InternalRamp, RAMP_HEIGHT, RAMP_LENGTH, SpiralRamp, StraightRamp } from "./Ramps";
import { Sled } from "./Sled";
import { Stars } from "./Stars";
import { Toon } from "./Toon";
import { BuildCrew, Crowd, Village, Worker } from "./Workers";

// O diorama persistente: o mesmo modelo do começo ao fim. Cada objeto lê seu estado das
// trilhas de animação das cenas (src/data/scenes.ts) no frame global, então nada "pula"
// de lugar entre cortes — só a câmera se move.
//
// CONSTRUÇÃO: a trilha "build.khufu" é a espinha desta versão. No gancho a pirâmide está
// pronta; no corte seguinte ela sai de cena (build 0) e o planalto fica vazio, só com o
// canteiro demarcado. As pedras chegam pelo rio (cena 4) e pelo trenó (cena 5), e daí a
// pirâmide e a rampa sobem JUNTAS, na mesma velocidade: a rampa tem sempre a altura do
// patamar (topHeight = altura atual da obra) e a inclinação nunca muda. Ela fecha em 100%
// no revestimento (cena 10).

const HeroBlockScene: React.FC<{ strain: number }> = ({ strain }) => {
  const wobble = Math.sin(strain * 12) * 0.01 * strain;
  return (
    <group position={HERO_BLOCK}>
      <Block position={[0, 0.2, 0]} size={[0.52, 0.4, 0.38]} rotation={[0, 0.12 + wobble, 0]} glow={strain * 0.25} map="quarry" />
      {/* marcas de talhadeira deixadas pelos blocos extraídos ao lado */}
      <Block position={[0.62, 0.11, 0.2]} size={[0.34, 0.22, 0.26]} rotation={[0, -0.3, 0]} map="quarry" />
      <Block position={[-0.58, 0.09, -0.24]} size={[0.3, 0.18, 0.24]} rotation={[0, 0.4, 0]} map="quarry" />
      {/* marcas de arrasto na areia */}
      <Toon color={PALETTE.sandDark} outline={0} position={[0, 0.006, 0.55]} castShadow={false} opacity={0.75}>
        <boxGeometry args={[0.42, 0.006, 0.9]} />
      </Toon>
      {/* um trabalhador tentando levantar sozinho */}
      <Worker position={[-0.44, 0, 0.24]} rotation={[0, 1.9, 0]} pose="pull" band={PALETTE.info} scale={1 + strain * 0.02} />
    </group>
  );
};

/** Poeira levantada no pé da rampa: três nuvens que pulsam enquanto há gente subindo. */
const RampDust: React.FC<{ progress: number; phase: number }> = ({ progress, phase }) => {
  if (progress < 0.06 || progress > 0.98) return null;
  const x = KHUFU.x + KHUFU.side / 2 + RAMP_LENGTH * progress;
  return (
    <group position={[x, 0, KHUFU.z]}>
      {[0, 1, 2].map((i) => {
        const k = 0.5 + 0.5 * Math.sin(phase / (9 + i * 3) + i * 2.1);
        return (
          <Toon
            key={i}
            color={PALETTE.sandLight}
            outline={0}
            opacity={0.12 + k * 0.16}
            castShadow={false}
            position={[(i - 1) * 0.22 + k * 0.05, 0.06 + k * 0.1, (i % 2 ? 0.14 : -0.12)]}
            scale={[0.16 + k * 0.12, 0.1 + k * 0.08, 0.14 + k * 0.1]}
          >
            <sphereGeometry args={[1, 6, 5]} />
          </Toon>
        );
      })}
    </group>
  );
};

/** Recapitulação: blocos chegando e assentando na face SUL, um a um ("bloco por bloco").
 *  Fica na face sul (e não na leste) porque a rampa reta encosta na leste e tapava os blocos. */
const RecapBlocks: React.FC<{ progress: number }> = ({ progress }) => {
  if (progress <= 0.001) return null;
  const faceZ = KHUFU.z + KHUFU.side / 2;
  const rows: { y: number; x: number; at: number }[] = [
    { y: 0.18, x: -0.5, at: 0 },
    { y: 0.3, x: 0.25, at: 0.18 },
    { y: 0.45, x: -0.15, at: 0.36 },
    { y: 0.62, x: 0.45, at: 0.54 },
    { y: 0.8, x: 0.05, at: 0.72 },
    { y: 1.0, x: 0.32, at: 0.9 },
  ];
  return (
    <group>
      {rows.map((r, i) => {
        const k = Math.min(1, Math.max(0, (progress - r.at) / 0.16));
        if (k <= 0) return null;
        // chega voando de fora (do canteiro) e desce até a face
        const fly = 1 - k;
        const z = faceZ + 0.12 + fly * (1.1 + i * 0.12);
        const y = r.y + fly * 0.55 + Math.sin(k * Math.PI) * 0.12;
        const x = r.x + fly * 0.5;
        return (
          <Block
            key={i}
            position={[x, y, z]}
            size={[0.3, 0.19, 0.22]}
            rotation={[fly * 0.5, fly * 1.2 + i * 0.2, fly * 0.3]}
            glow={fly * 0.5}
            map="masonry"
          />
        );
      })}
    </group>
  );
};

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const v = (name: string) => isVisible(name, frame);
  const cut = track("cut.open", frame);
  const glow = track("final.glow", frame);
  const casing = track("casing.grow", frame);
  const cutActive = v("cutKhufu") && cut > 0.55;
  const internal = track("ramp.internal", frame);
  const interiorOn = v("interior") || (v("internalRamp") && internal > 0.4);
  const spiralOn = v("spiralRamp") && internal < 0.5;

  const build = clamp(track("build.khufu", frame, 1), 0, 1);
  // a rampa sobe na MESMA velocidade da obra (a mesma fração, do zero ao topo). A cena 7 tem
  // trilha própria só para recolher a rampa reta quando as hipóteses entram em cena.
  const rampAuto = build;
  const collapse = clamp(track("ramp.collapse", frame, 0), 0, 1);
  const rampProgress = clamp(rampAuto * (1 - collapse), 0, 1);
  // canteiro demarcado: some assim que a primeira fiada assenta
  const siteFade = clamp(1 - (build - 0.015) / 0.09, 0, 1);
  const heightNow = KHUFU.height * build;
  // altura do topo da rampa: sobe junto com a obra, mas para no teto do desenho da rampa
  // (com a altura inteira da pirâmide ela virava um paredão de 6,6 × 2,9 e tapava o quadro)
  const rampTopY = build > 0.001 ? Math.min(heightNow, RAMP_HEIGHT) * Math.min(1, rampProgress / build) : 0;

  return (
    <group>
      <Plateau />
      <Nile boatProgress={track("nile.boat", frame)} cargo={track("nile.cargo", frame, 1)} boatVisible={v("boat")} />
      {v("quarry") ? <Quarry glow={track("quarry.glow", frame)} /> : null}
      {v("alignment") ? (
        <Alignment level={track("align.level", frame)} ropes={track("align.ropes", frame)} marks={track("align.marks", frame)} />
      ) : null}
      {v("heroBlock") ? <HeroBlockScene strain={track("block.strain", frame)} /> : null}
      {v("siteMark") && siteFade > 0.01 ? <SiteMark fade={siteFade} center={[KHUFU.x, KHUFU.z]} side={KHUFU.side} /> : null}

      {/* as três pirâmides — crescendo juntas, com pequena defasagem entre elas */}
      {PYRAMIDS.map((spec, i) => (
        <Pyramid
          key={spec.id}
          spec={spec}
          build={clamp(build * 1.14 - i * 0.07, 0, 1)}
          cut={spec.id === "khufu" && cutActive}
          cutFaces={v("cutBack") ? [2, 3] : [0, 1]}
          casing={v("casing") ? (spec.id === "khufu" ? casing : spec.casingTop) : 0}
          glow={glow * (spec.id === "khufu" ? 1 : 0.6)}
          color={spec.id === "khafre" ? "#e7d3aa" : "#e3cfa5"}
        />
      ))}

      {/* interior: escala junto com a pirâmide para a câmara nunca flutuar acima do topo */}
      {interiorOn ? (
        <group scale={[1, Math.max(build, 0.0001), 1]}>
          <Interior spec={KHUFU} progress={Math.max(0.05, cut)} glow={Math.max(track("interior.glow", frame), track("beams.glow", frame))} />
        </group>
      ) : null}

      {v("straightRamp") ? (
        <StraightRamp progress={rampProgress} topHeight={rampTopY} blockAt={track("ramp.block", frame)} />
      ) : null}
      {v("straightRamp") ? <RampDust progress={rampProgress} phase={frame} /> : null}
      <RecapBlocks progress={track("recap.blocks", frame)} />
      {spiralOn ? (
        <group position={[KHUFU.x, 0, KHUFU.z]}>
          <SpiralRamp side={KHUFU.side} height={Math.max(heightNow, 0.4)} progress={track("ramp.spiral", frame)} turns={2.4} width={0.62} color={PALETTE.brick} />
        </group>
      ) : null}
      {v("internalRamp") ? (
        <group position={[KHUFU.x, 0, KHUFU.z]}>
          <InternalRamp side={KHUFU.side} height={heightNow} progress={internal} glow={0.35} />
        </group>
      ) : null}

      {/* equipe de obra: aparece quando a rampa começa a subir e some quando a pirâmide fecha */}
      {build < 0.97 && (build > 0.03 || (v("straightRamp") && rampProgress > 0.05)) ? (
        <BuildCrew
          center={[KHUFU.x, KHUFU.z]}
          side={KHUFU.side}
          height={KHUFU.height}
          build={build}
          ramp={v("straightRamp") ? rampProgress : 0}
          rampLength={RAMP_LENGTH}
          rampHeight={rampTopY}
        />
      ) : null}

      {v("sled") ? <Sled progress={track("sled.roll", frame)} wet={track("sand.wet", frame)} pullPhase={frame} /> : null}
      {v("village") ? <Village scale={track("village.scale", frame, 1)} /> : null}
      {v("workers") ? <Crowd progress={track("workers.count", frame, 1)} /> : null}
      <Stars opacity={track("stars.opacity", frame)} poleGlow={track("stars.glow", frame)} />
    </group>
  );
};
