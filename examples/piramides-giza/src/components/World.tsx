import { useCurrentFrame } from "remotion";
import { HERO_BLOCK, isVisible, track } from "../data/scenes";
import { PALETTE } from "../theme";
import { KHUFU, PYRAMIDS } from "../utils/world";
import { Alignment } from "./Alignment";
import { Interior } from "./Interior";
import { Nile } from "./Nile";
import { Plateau, Quarry } from "./Plateau";
import { Block, Pyramid } from "./Pyramids";
import { InternalRamp, SpiralRamp, StraightRamp } from "./Ramps";
import { Sled } from "./Sled";
import { Stars } from "./Stars";
import { Toon } from "./Toon";
import { Crowd, Village, Worker } from "./Workers";

// O diorama persistente: o mesmo modelo do começo ao fim. Cada objeto lê seu estado das
// trilhas de animação das cenas (src/data/scenes.ts) no frame global, então nada "pula"
// de lugar entre cortes — só a câmera se move.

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
  return (
    <group>
      <Plateau />
      <Nile boatProgress={track("nile.boat", frame)} cargo={track("nile.cargo", frame, 1)} boatVisible={v("boat")} />
      {v("quarry") ? <Quarry glow={track("quarry.glow", frame)} /> : null}
      {v("alignment") ? (
        <Alignment level={track("align.level", frame)} ropes={track("align.ropes", frame)} marks={track("align.marks", frame)} />
      ) : null}
      {v("heroBlock") ? <HeroBlockScene strain={track("block.strain", frame)} /> : null}

      {/* as três pirâmides, com o revestimento e o brilho final */}
      {PYRAMIDS.map((spec) => (
        <Pyramid
          key={spec.id}
          spec={spec}
          cut={spec.id === "khufu" && cutActive}
          casing={v("casing") ? (spec.id === "khufu" ? casing : spec.casingTop) : 0}
          glow={glow * (spec.id === "khufu" ? 1 : 0.6)}
          color={spec.id === "khafre" ? "#e7d3aa" : "#e3cfa5"}
        />
      ))}

      {interiorOn ? <Interior spec={KHUFU} progress={Math.max(0.05, cut)} glow={Math.max(track("interior.glow", frame), track("beams.glow", frame))} /> : null}
      {v("straightRamp") ? <StraightRamp progress={track("ramp.straight", frame)} blockAt={track("ramp.block", frame)} /> : null}
      {spiralOn ? (
        <group position={[KHUFU.x, 0, KHUFU.z]}>
          <SpiralRamp side={KHUFU.side} height={KHUFU.height} progress={track("ramp.spiral", frame)} turns={2.2} width={0.36} />
        </group>
      ) : null}
      {v("internalRamp") ? (
        <group position={[KHUFU.x, 0, KHUFU.z]}>
          <InternalRamp side={KHUFU.side} height={KHUFU.height} progress={internal} glow={0.35} />
        </group>
      ) : null}
      {v("sled") ? <Sled progress={track("sled.roll", frame)} wet={track("sand.wet", frame)} pullPhase={frame} /> : null}
      {v("village") ? <Village scale={track("village.scale", frame, 1)} /> : null}
      {v("workers") ? <Crowd progress={track("workers.count", frame, 1)} /> : null}
      <Stars opacity={track("stars.opacity", frame)} poleGlow={track("stars.glow", frame)} />
    </group>
  );
};
