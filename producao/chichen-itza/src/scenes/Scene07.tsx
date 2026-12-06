import { PALETTE } from "../theme";
import { Tag, project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { PYRAMID_HALF } from "../components/siteConstants";

// Cena 7 · selva: em "Em 1843, desenhos a mostraram ao mundo" a imagem vira uma litografia (sépia, vinheta, moldura,
// carimbo 1843); em "nos anos 1920, começou a restauração" a etiqueta dos andaimes na face norte.
export const SelvaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, end, frame } = useSceneClock(scene);
    const litho = clamp(track("lithograph.on", frame, 0), 0, 1);
    const scaf = project([0, 12, -PYRAMID_HALF - 4], pose);
    return (
      <>
        {litho > 0.002 ? (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: litho }}>
            <div style={{ position: "absolute", inset: 0, background: "rgba(120, 88, 44, 0.32)", mixBlendMode: "multiply" }} />
            <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 60% at 50% 45%, rgba(0,0,0,0) 55%, rgba(60, 40, 20, 0.55) 100%)" }} />
            <div style={{ position: "absolute", inset: 26, border: "6px solid rgba(236, 222, 190, 0.85)", borderRadius: 10, boxShadow: "inset 0 0 40px rgba(60,40,20,0.45)" }} />
            <div style={{ position: "absolute", left: 84, top: 400, rotate: "-6deg", padding: "10px 22px", border: `5px solid ${PALETTE.warning}`, borderRadius: 14, background: "rgba(10,20,32,0.78)", fontFamily: "Montserrat", fontWeight: 900, fontSize: 64, color: PALETTE.warning, letterSpacing: 4 }}>1843</div>
            <div style={{ position: "absolute", right: 84, bottom: 640, rotate: "-6deg", padding: "8px 18px", border: "4px solid #ecd9b0", borderRadius: 10, background: "rgba(40,28,14,0.7)", fontFamily: "Montserrat", fontWeight: 800, fontSize: 28, color: "#ecd9b0", letterSpacing: 2 }}>LITOGRAFIA · YUCATÁN</div>
          </div>
        ) : null}
        {scaf.visible ? <Tag x={Math.min(Math.max(scaf.x, 260), 820)} y={Math.min(scaf.y - 70, 1250)} text="ANDAIMES · ANOS 1920" appear={vis(at(24), end - 6)} accent={PALETTE.positive} size={32} /> : null}
      </>
    );
  },
};
