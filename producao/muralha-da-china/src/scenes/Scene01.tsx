import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { SENTRY_POINT } from "../components/wallConstants";
import { useSceneClock, type SceneProps } from "./common";

// Cena 1 · gancho: diorama noturno → aproximação à crista → topo da torre da sentinela. Rótulo: a SENTINELA
// (na torre, quando a câmera chega). A horda fica atrás da crista neste plano (aparece no plano geral da
// cena 3); o resto é a pergunta (badge) e as legendas.

export const SentinelaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis } = useSceneClock(scene);
    const aSentry = vis(at(13) + 10); // quando a câmera já subiu à torre
    return (
      <>
        <WorldLabel pose={pose} point={SENTRY_POINT} text="SENTINELA" appear={aSentry} offset={[120, -110]} accent={PALETTE.positive} size={34} />
      </>
    );
  },
};
