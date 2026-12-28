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
// canteiro demarcado. As pedras chegam pelo rio (cena 4) e pelo trenó (cena 5); a rampa reta
// é levantada primeiro (fim da cena 5 e começo da 6) e só então a pirâmide começa a subir —
// um segue o outro. Ela fecha em 100% no revestimento (cena 10).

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
  // a rampa reta é a primeira coisa construída: as cenas 5 e 6 têm trilha própria e ela manda
  // (inclusive para recolher a rampa na cena 7). Sem trilha, a rampa acompanha a obra.
  const rampAuto = clamp((build - 0.24) / 0.7, 0, 1);
  const rampTrack = track("ramp.straight", frame, -1);
  const rampProgress = rampTrack >= 0 ? rampTrack : rampAuto;
  // canteiro demarcado: some assim que a primeira fiada assenta
  const siteFade = clamp(1 - (build - 0.015) / 0.09, 0, 1);
  const heightNow = KHUFU.height * build;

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

      {v("straightRamp") ? <StraightRamp progress={rampProgress} blockAt={track("ramp.block", frame)} /> : null}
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
          rampHeight={RAMP_HEIGHT}
        />
      ) : null}

      {v("sled") ? <Sled progress={track("sled.roll", frame)} wet={track("sand.wet", frame)} pullPhase={frame} /> : null}
      {v("village") ? <Village scale={track("village.scale", frame, 1)} /> : null}
      {v("workers") ? <Crowd progress={track("workers.count", frame, 1)} /> : null}
      <Stars opacity={track("stars.opacity", frame)} poleGlow={track("stars.glow", frame)} />
    </group>
  );
};
