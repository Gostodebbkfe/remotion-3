import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { blockState, STATION_HEAD } from "../components/HeadPieces";
import { LocationCard, cardIn, cardOut, useSceneClock, type SceneProps } from "./common";

// Cena 3 · a cabeça de gesso (3,75 m, 30 t) chega inteira sobre as caixas, treme ("não subia inteira"),
// se separa em 50 blocos numerados e é remontada no topo da coluna. Rótulos de cota e três números.

const NUMBERED = [12, 27, 41];

export const CabecaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const local = frame - scene.startFrame;
    const dur = scene.durationInFrames;
    const cardEntry = cardOut(local, 10, 6);
    const cardExit = cardIn(local, dur - 8, 8);
    const split = track("head.split", frame);
    const assemble = track("head.assemble", frame);
    const aCota = vis(at(5) - 2, at(19) + 2);
    const aNum = vis(at(19) + 8, at(22) + 30);
    return (
      <>
        <WorldLabel pose={pose} point={[STATION_HEAD[0], STATION_HEAD[1] + 0.8, STATION_HEAD[2]]} text="3,75 m · 30 t" appear={aCota} offset={[0, -110]} accent={PALETTE.warning} size={40} />
        {NUMBERED.map((i) => {
          const st = blockState(i, split, assemble);
          return <WorldLabel key={i} pose={pose} point={st.pos} text={`Nº ${i + 1}`} appear={aNum} offset={[70, -50]} accent={PALETTE.info} size={30} />;
        })}
        <LocationCard label="CORCOVADO · ESTAÇÃO DO TOPO" sub="as peças chegam de trem" opacity={cardEntry} />
        <LocationCard label="SÃO GONÇALO · OFICINA DOS MOLDES" sub="gesso vira concreto" opacity={cardExit} />
      </>
    );
  },
};
