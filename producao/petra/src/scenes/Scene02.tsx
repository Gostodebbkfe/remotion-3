import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { GATE_X, ROUTE, routePoint } from "../components/siteConstants";
import { RouteLine } from "./petra2d";
import { useSceneClock, type SceneProps } from "./common";

// Cena 2 · por quê (ali): a rota do incenso vista de alto, do leste — a caravana caminha para a boca do Siq; o portão do
// pedágio fecha o vão; os poços acendem ao longo da rota; a câmera mergulha para a fenda e mostra o vale fechado.

export const RotaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const wells = [0.42, 0.8].map((s) => routePoint(s));
    return (
      <>
        <RouteLine pose={pose} points={[...ROUTE]} appear={vis(at(3), at(9), 10, 8)} label="ARÁBIA → MEDITERRÂNEO · 2.400 KM" sub="pedágio e controle dos poços" />
        <WorldLabel pose={pose} point={[GATE_X, 12, 0]} text="PEDÁGIO" appear={vis(at(11), at(16))} offset={[0, -50]} accent={PALETTE.warning} size={30} />
        {wells.map((w, i) => (
          <WorldLabel key={i} pose={pose} point={[w[0], 3, w[2] + 7]} text={i === 0 ? "POÇOS" : "POÇO"} appear={vis(at(15 + i), at(19))} offset={[0, -40 - i * 70]} accent={PALETTE.warning} size={28} />
        ))}
      </>
    );
  },
};
