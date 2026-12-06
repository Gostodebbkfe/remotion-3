import { useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { City, Jungle } from "./Jungle";
import { Pyramid } from "./Pyramid";
import { Quarry } from "./Quarry";
import { Ground, SacredCenote, UnderCenote } from "./Terrain";
import { Today } from "./Today";

// O diorama inteiro num canvas só: terreno (planície + praça + sacbe), Cenote Sagrado, El Castillo (com interior,
// sombras do equinócio e andaimes), pedreira/rampa/forno com operários, mata instanciada, cidade de palha e o sítio
// de hoje (cordão + turistas). Cada componente lê as trilhas GLOBAIS do plano; a troca de cena é só movimento de câmera.
export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const build = track("pyramid.build", frame, 1);
  const plaster = track("plaster.on", frame, 0);
  const jungle = track("jungle.amount", frame, 0.35);
  const cityOn = track("city.on", frame, 0);
  const cut = track("cenote.cut", frame, 0);
  const ghost = track("ghost.outer", frame, 0);
  const ramp = track("ramp.on", frame, 0);
  const glow = track("serpent.glow", frame, 0);
  const shadow = track("serpent.shadow", frame, 0);
  const scaffold = track("scaffold.on", frame, 0);
  const inner = track("inner.reveal", frame, 0);
  const throne = track("throne.glow", frame, 0);
  const below = track("cenote.below", frame, 0);
  const offerings = track("offerings.drop", frame, 0);
  const panels = track("cal.panels", frame, 0);
  const quarryCut = track("quarry.cut", frame, 0);
  const crew = track("crew.on", frame, 0);
  const today = track("today.on", frame, 0);
  return (
    <group>
      <Ground xray={below} />
      <SacredCenote cut={cut} offerings={offerings} />
      <UnderCenote below={below} />
      <Pyramid build={build} plaster={plaster} ghost={ghost} glow={glow} shadow={shadow} scaffold={scaffold} panels={panels} inner={inner} throne={throne} jungle={jungle} />
      <Quarry cut={quarryCut} ramp={ramp} plaster={plaster} build={build} crew={crew} />
      <Jungle amount={jungle} />
      <City on={cityOn} />
      <Today on={today} />
    </group>
  );
};
