import { PALETTE } from "../theme";
import { InfoPanel, Tag } from "../scenes/common";
import { Set04 } from "./Set04";
import { project6, useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 4 · terraços (v6): a escadaria ocupa o quadro; o painel-filtro abre quando a narração diz
// "filtram" (at13) e a contagem final ancora no topo da escadaria.

const Set = Set04;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { pose, at, vis } = useSceneClock6(scene);
  const filtro = project6(pose, [-10.5, 1.4, 12.9]);
  const topo = project6(pose, [0, 14.5, -24]);
  return (
    <>
      {filtro.visible ? <Tag x={filtro.x} y={filtro.y - 40} text="CAMADAS-FILTRO" appear={vis(at(12), at(22))} accent={PALETTE.info} size={28} /> : null}
      <InfoPanel
        x={60}
        y={900}
        width={400}
        title="TERRAÇO = FILTRO"
        opacity={vis(at(13), at(25))}
        rows={[
          { label: "pedra > cascalho", on: vis(at(16)) > 0.5 },
          { label: "cascalho > areia", on: vis(at(17)) > 0.5 },
          { label: "areia > solo", on: vis(at(19)) > 0.5 },
          { label: "sem encharcar, sem lama", on: vis(at(20)) > 0.5, accent: PALETTE.positive },
        ]}
      />
      {topo.visible ? <Tag x={topo.x} y={topo.y} text="~700 TERRAÇOS" appear={vis(at(25))} accent={PALETTE.positive} size={36} /> : null}
    </>
  );
};

export const Terracos6: SceneModule6 = { Set, Overlay };
