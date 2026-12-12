import { PALETTE } from "../theme";
import { InfoPanel, Tag } from "../scenes/common";
import { Set03 } from "./Set03";
import { project6, useSceneClock6 } from "./common6";
import type { SceneModule6, SceneProps6 } from "./types6";

// Cena 3 · subsolo (v6): o testemunho em corte ocupa o quadro; painel lista as camadas na ordem
// da narração (at16=fundações, at17=drenos, at20=filtro) e a etiqueta dos drenos ancora no dreno.

const Set = Set03;

const Overlay: React.FC<SceneProps6> = ({ scene }) => {
  const { pose, at, vis } = useSceneClock6(scene);
  const corte = project6(pose, [0, -3, 6.6]);
  const dreno = project6(pose, [3, -7.4, 2.6]);
  return (
    <>
      {corte.visible ? <Tag x={corte.x} y={corte.y - 220} text="60% DA OBRA" appear={vis(at(10), at(20))} accent={PALETTE.positive} size={36} /> : null}
      <InfoPanel
        x={620}
        y={880}
        width={400}
        title="O QUE NINGUÉM VÊ"
        opacity={vis(at(12), at(26))}
        rows={[
          { label: "solo fértil · 1,4 m", on: vis(at(16)) > 0.5, accent: PALETTE.soil },
          { label: "areia · 2,0 m", on: vis(at(18)) > 0.5, accent: PALETTE.sand },
          { label: "cascalho · 2,6 m", on: vis(at(19)) > 0.5, accent: PALETTE.gravel },
          { label: "lascas de granito · 3 m", on: vis(at(20)) > 0.5, accent: PALETTE.chips },
        ]}
      />
      {dreno.visible ? <Tag x={dreno.x} y={dreno.y} text="129 DRENOS" appear={vis(at(23))} accent={PALETTE.info} size={32} /> : null}
    </>
  );
};

export const Subsolo6: SceneModule6 = { Set, Overlay };
