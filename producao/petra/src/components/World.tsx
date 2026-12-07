import { useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { Colosseum } from "./Colosseum";
import { Crowd } from "./Crowd";
import { Site } from "./Site";
import { Terrain } from "./Terrain";
import { Today } from "./Today";

// Mundo único (um canvas só): o vale, o Coliseu, o canteiro de obras e a gente. Cada componente lê as trilhas GLOBAIS
// (valores 0–1 definidos por cena em scene-plan.ts); a troca de cena é só um movimento de câmera.
// quake.on balança o mundo inteiro (terremoto de 1349).
export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const T = (name: string, fallback = 0) => track(name, frame, fallback);
  const quake = T("quake.on");
  const shake: [number, number, number] = quake > 0 ? [quake * 1.5 * Math.sin(frame * 2.3), quake * 1.1 * Math.sin(frame * 3.1 + 1), quake * 0.7 * Math.sin(frame * 2.7 + 2)] : [0, 0, 0];
  return (
    <group position={shake}>
      <Terrain lakebed={T("lakebed.on")} lake={T("lake.level", 1)} xray={T("ground.xray")} foundation={T("foundation.on", 1)} drains={T("drains.on")} domus={T("domus.on")} city={T("city.on", 1)} road={T("road.on", 1)} quarry={T("quarry.on")} palaces={T("palaces.on")} arenaOpen={clamp((T("colosseum.build", 1) - 0.02) / 0.08, 0, 1)} />
      <Colosseum build={T("colosseum.build", 1)} ruin={T("ruin.on")} floor={T("floor.on", 1)} floorCut={T("floor.cut")} masts={T("masts.on")} velarium={T("velarium.on")} crowd={T("crowd.on")} weed={T("weed.on")} lift={T("lift.on")} show={T("show.on")} buttress={T("buttress.on")} modernFloor={T("modernFloor.on")} />
      <Today amount={T("plaza.on")} />
      <Site on={T("site.on")} carts={T("carts.on")} frame={frame} />
      <Crowd sailors={T("sailors.on")} walkers={T("walkers.on")} today={T("today.on")} frame={frame} />
    </group>
  );
};
