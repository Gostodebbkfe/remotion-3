import { PALETTE, SAFE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { wallBaseY } from "../components/Wall";

// Cena 5 · Ming: pedra e tijolo. No close da torre, os rótulos PEDRA (base) e TIJOLO (paramento) aparecem com
// wall.detail enquanto a muralha volta a ser de tijolo (wall.era 0 → 1); no plano geral, a faixa de tempo
// 1368 → 1644 (time.pos) e a régua Hushan → Jiayuguan com 8.850 km (ruler.reveal).

const W = 1080;
const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };

export const MingScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const detail = clamp(track("wall.detail", frame, 0), 0, 1);
    const time = clamp(track("time.pos", frame, 0), 0, 1);
    const ruler = clamp(track("ruler.reveal", frame, 0), 0, 1);
    const x = -8.5; // paramento sul da muralha, a oeste da torre da sentinela (visível à esquerda da torre)
    const base: [number, number, number] = [x, wallBaseY(x) + 0.3, 1.3];
    const brick: [number, number, number] = [x, wallBaseY(x) + 2.1, 1.3];
    const stripX = SAFE.side + 40, stripW = W - 2 * (SAFE.side + 40);
    const stripY = 1110;
    const aStrip = vis(at(11) + 8, undefined, 10, 10);
    const aRuler = ruler * vis(at(17) - 2, undefined, 6, 10);
    return (
      <>
        <WorldLabel pose={pose} point={base} text="PEDRA · BASE" appear={detail * vis(at(8) - 2, at(11) - 2)} offset={[-200, 70]} accent={PALETTE.stone} size={32} />
        <WorldLabel pose={pose} point={brick} text="TIJOLO" appear={detail * vis(at(8) + 2, at(11) - 2)} offset={[-200, -90]} accent={PALETTE.brickLight} size={34} />
        {/* faixa de tempo 1368 → 1644 */}
        {aStrip > 0.002 ? (
          <div style={{ position: "absolute", left: stripX, top: stripY, width: stripW, opacity: aStrip, pointerEvents: "none" }}>
            <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 28, color: PALETTE.accent, textAlign: "center", marginBottom: 14, ...stroke }}>DINASTIA MING · QUASE 300 ANOS</div>
            <div style={{ position: "relative", height: 8, borderRadius: 4, background: "rgba(255,255,255,0.25)", boxShadow: `0 0 0 3px ${PALETTE.outline}` }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${time * 100}%`, borderRadius: 4, background: PALETTE.positive }} />
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <div key={t} style={{ position: "absolute", left: `${t * 100}%`, top: -10, width: 4, height: 28, translate: "-50% 0px", background: "#ffffff", boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
              ))}
              <div style={{ position: "absolute", left: `${time * 100}%`, top: -16, width: 40, height: 40, translate: "-50% 0px", borderRadius: 20, background: PALETTE.warning, border: `4px solid ${PALETTE.outline}`, scale: String(1 + 0.12 * Math.sin(frame / 4)) }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 22, fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: "#ffffff", ...stroke }}>
              <span>1368</span>
              <span>1644</span>
            </div>
          </div>
        ) : null}
        {/* régua Hushan → Jiayuguan */}
        {aRuler > 0.002 ? (
          <div style={{ position: "absolute", left: stripX, top: stripY, width: stripW, opacity: aRuler, translate: `${(1 - aRuler) * 0}px ${(1 - aRuler) * 20}px`, pointerEvents: "none" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Montserrat", fontWeight: 900, fontSize: 36, color: PALETTE.accent, ...stroke, marginBottom: 16 }}>
              <span>HUSHAN · LESTE</span>
              <span>OESTE · JIAYUGUAN</span>
            </div>
            <div style={{ position: "relative", height: 10, borderRadius: 5, background: PALETTE.accent, boxShadow: `0 0 0 3px ${PALETTE.outline}` }}>
              {Array.from({ length: 21 }, (_, i) => (
                <div key={i} style={{ position: "absolute", left: `${(i / 20) * 100}%`, top: -8, width: 4, height: i % 5 === 0 ? 26 : 14, translate: "-50% 0px", background: "#ffffff", boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
              ))}
            </div>
            <div style={{ marginTop: 18, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 56, color: PALETTE.warning, ...stroke }}>8.850 km</div>
            <div style={{ marginTop: 4, textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 28, color: "#ffffff", ...stroke }}>21.196 km somando todas as dinastias</div>
          </div>
        ) : null}
      </>
    );
  },
};
