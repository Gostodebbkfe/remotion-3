import { PALETTE } from "../theme";
import { InfoPanel, Tag, project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { TEMPLE_Y } from "../components/siteConstants";

// Cena 4 · calendário: ficha "CALENDÁRIO DE PEDRA" no topo (acima do templo, abaixo do selo) com as contagens acendendo
// em sequência — 9 terraços · 4 × 91 degraus · + plataforma = 365 · 18 seções · 52 painéis — e o "365" projetado no templo.
export const CalendarioScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, end, frame } = useSceneClock(scene);
    const t = (n: string) => clamp(track(n, frame, 0), 0, 1) > 0.5;
    const temple = project([0, TEMPLE_Y + 4, 0], pose);
    return (
      <>
        <InfoPanel
          x={240}
          y={362}
          width={600}
          title="CALENDÁRIO DE PEDRA"
          accent={PALETTE.warning}
          titleSize={28}
          opacity={vis(at(5) - 2, end - 6)}
          rows={[
            { label: "Terraços", value: "9", on: t("cal.tiers") },
            { label: "Escadas × degraus", value: "4 × 91", on: t("cal.steps") },
            { label: "+ plataforma do topo", value: "365 dias", on: t("cal.top"), accent: PALETTE.warning },
            { label: "Seções (9 × 2)", value: "18", on: t("cal.sections") },
            { label: "Painéis", value: "52", on: t("cal.panels") },
          ]}
        />
        {temple.visible ? <Tag x={Math.min(temple.x + 250, 840)} y={Math.max(temple.y + 30, 762)} text="365" appear={t("cal.top") ? vis(at(16) + 6, end - 6) : 0} accent={PALETTE.warning} size={46} /> : null}
      </>
    );
  },
};
