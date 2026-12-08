import { useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { Caravan } from "./Caravan";
import { City } from "./City";
import { Cliffs } from "./Cliffs";
import { People } from "./People";
import { Siq } from "./Siq";
import { Today } from "./Today";

// Mundo único (um canvas só): os paredões de arenito com as fachadas rupestres, as obras de água do Siq, a cidade
// construída no vale, a caravana, a gente e a Petra de hoje. Cada componente lê as trilhas GLOBAIS (valores 0–1 ou
// níveis em m, definidos por cena em scene-plan.ts); a troca de cena é só um movimento de câmera.
// O terremoto de 363 (quake.on) não balança mais o grupo do mundo: o tremor está na própria pose da câmera
// (utils/camera.ts), para que a imagem e os rótulos 2D (que projetam com a mesma pose) tremam juntos.
export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const T = (name: string, fallback = 0) => track(name, frame, fallback);
  const dam = T("dam.build", 1);
  const carve = T("treasury.carve", 1);
  const xray = T("cliffs.xray");
  const groundXray = T("ground.xray");
  const caravan = T("caravan.progress", 0.5);
  const caravanOn = T("caravan.on");
  return (
    <group>
      <Cliffs xray={xray} groundXray={groundXray} highlight={T("facades.highlight")} carve={carve} frame={frame} trenchHole={T("trench.on") > 0.5} />
      <Siq dam={dam} flood={T("water.flood")} siq={T("water.siq")} pond={T("water.pond")} tunnel={T("water.tunnel")} mudhlim={T("water.mudhlim")} canal={T("water.canal")} pipe={T("water.pipe")} brk={T("water.break")} xray={xray} gate={T("gate.on", 1)} gateOpen={T("gate.open")} wells={T("wells.on")} />
      <City build={T("city.build", 1)} theatre={T("theatre.carve", 1)} street={T("street.build", 1)} houses={T("city.houses", 1)} ruin={T("ruin.on")} streetRuin={T("ruin.street", 1)} beam={T("beam.highlight")} groundXray={groundXray} cistern={T("cistern.fill")} />
      <Caravan on={caravanOn} progress={caravan} frame={frame} />
      <People frame={frame} dam={T("people.dam")} damBuild={dam} ledge={T("people.ledge")} carve={carve} ledgeLeave={T("people.ledgeLeave")} ground={T("people.ground")} city={T("people.city")} residents={T("people.residents")} leave={T("people.leave")} tourists={T("people.tourists")} arch={T("people.arch")} caravan={caravan} caravanOn={caravanOn} />
      <Today town={T("town.on")} trench={T("trench.on")} erosion={T("erosion.on")} frame={frame} />
    </group>
  );
};
