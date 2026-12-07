import { PALETTE, SAFE } from "../theme";
import { InfoPanel, useSceneClock, type SceneProps } from "./common";
import { WorldLabel } from "../components/WorldLabel";
import { QUARRY } from "../components/siteConstants";

// Cena 3 · dez anos de obra: a fachada sobe (varredura × andar), guindastes de roda, andaimes, carroças de Tívoli.
// Painel "MATERIAIS" com as 4 linhas acendendo com a narração; rótulo na jazida.

export const ObraScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, end } = useSceneClock(scene);
    const panel = vis(at(8), end - 6);
    const rows = [
      { label: "Travertino (fachada)", value: "100 mil m³", on: true, accent: PALETTE.warning },
      { label: "Tufa (paredes internas)", on: at(13) > 0 },
      { label: "Concreto (abóbadas)", on: at(16) > 0 },
      { label: "Ferro (grampos)", value: "300 t", on: at(23) > 0, accent: "#ff5a5d" },
    ];
    return (
      <>
        <InfoPanel x={1080 - SAFE.side - 520} y={1010} width={520} title="MATERIAIS" rows={rows} opacity={panel} />
        <WorldLabel pose={pose} point={[QUARRY[0] - 24, 12, QUARRY[2] - 6]} text="TÍVOLI · 30 KM" appear={vis(at(10), at(14))} offset={[0, -60]} accent={PALETTE.warning} />
      </>
    );
  },
};
