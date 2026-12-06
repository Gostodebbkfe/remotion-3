import { PALETTE } from "../theme";
import { useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 6 · como (3): a torre se monta em timelapse vista do Trocadéro (guindastes trepadores e andaimes sobem junto);
// linha do tempo 1887 → 1889 em 2D; depois o close da turma de rebites no 1º andar com o esquema dos 4 homens.

const stroke = { WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };
const W = 1080;

export const MontagemScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { at, vis, frame } = useSceneClock(scene);
    const fill = clamp(track("timeline.fill", frame, 0), 0, 1);
    const diagram = clamp(track("rivet.diagram", frame, 0), 0, 1);
    const x0 = 110;
    const tlVis = vis(at(3), at(13) - 2, 8, 10);
    const Item: React.FC<{ x: number; label: string; on: number; icon: React.ReactNode }> = ({ x, label, on, icon }) => (
      <div style={{ position: "absolute", left: x - 100, top: 500, width: 200, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: 0.3 + 0.7 * on, scale: String(0.9 + 0.1 * on) }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: "rgba(10, 20, 32, 0.84)", border: `3px solid ${on > 0.5 ? PALETTE.warning : "rgba(255,255,255,0.35)"}`, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
        <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 24, color: "#ffffff", textAlign: "center", whiteSpace: "pre", ...stroke }}>{label}</div>
      </div>
    );
    const fig = (tool: "hammer" | "tongs" | "fire", active: boolean) => (
      <svg width="92" height="92" viewBox="0 0 100 100">
        <circle cx="50" cy="22" r="10" fill={active ? "#d9a77a" : "#8a8a8a"} />
        <rect x="38" y="34" width="24" height="30" rx="4" fill={active ? "#3b3a44" : "#5a5a5a"} />
        <rect x="40" y="64" width="8" height="24" fill="#3a3438" />
        <rect x="52" y="64" width="8" height="24" fill="#3a3438" />
        {tool === "hammer" ? <><rect x="60" y="20" width="6" height="30" fill="#8a6a45" transform="rotate(-35 63 35)" /><rect x="56" y="12" width="20" height="10" fill="#555" transform="rotate(-35 66 17)" /></> : null}
        {tool === "tongs" ? <><path d="M62 50 L80 40 M62 50 L80 56" stroke={active ? "#ff9a2e" : "#777"} strokeWidth="5" strokeLinecap="round" /><circle cx="82" cy="48" r="5" fill={active ? "#ff7a1f" : "#777"} /></> : null}
        {tool === "fire" ? <><rect x="70" y="52" width="22" height="30" rx="3" fill="#5a4a44" /><ellipse cx="81" cy="52" rx="11" ry="4" fill={active ? "#ff9a2e" : "#777"} /><path d="M76 46 q5 -14 10 0" stroke={active ? "#ff7a1f" : "#777"} strokeWidth="3" fill="none" /></> : null}
      </svg>
    );
    return (
      <>
        {tlVis > 0.002 ? (
          <div style={{ position: "absolute", left: 0, top: 1000, width: W, opacity: tlVis, pointerEvents: "none" }}>
            <div style={{ position: "relative", height: 14, marginLeft: x0, marginRight: x0, borderRadius: 7, background: "rgba(255,255,255,0.25)", boxShadow: `0 0 0 3px ${PALETTE.outline}` }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 7, background: PALETTE.warning }} />
              {[0, 0.25, 0.5, 0.75, 1].map((t) => (
                <div key={t} style={{ position: "absolute", left: `${t * 100}%`, top: -10, width: 4, height: 34, translate: "-50% 0px", background: "#ffffff", boxShadow: `0 0 0 2px ${PALETTE.outline}` }} />
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginLeft: x0, marginRight: x0, marginTop: 14, fontFamily: "Montserrat", fontWeight: 800, fontSize: 26, color: "#ffffff", ...stroke }}>
              <span>JAN. 1887</span>
              <span>MAR. 1889</span>
            </div>
          </div>
        ) : null}
        {diagram > 0.002 ? (
          <div style={{ position: "absolute", inset: 0, opacity: Math.min(1, diagram * 1.5), pointerEvents: "none" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 380, textAlign: "center", fontFamily: "Montserrat", fontWeight: 900, fontSize: 40, color: PALETTE.warning, ...stroke }}>A TURMA DE CADA REBITE</div>
            <Item x={W * 0.2} label={"1 AQUECE"} on={at(26) < frame ? 1 : 0.2} icon={fig("fire", at(26) < frame)} />
            <Item x={W * 0.42} label={"1 SEGURA"} on={at(28) < frame ? 1 : 0.2} icon={fig("tongs", at(28) < frame)} />
            <Item x={W * 0.64} label={"2 MARTELAM"} on={at(30) < frame ? 1 : 0.2} icon={fig("hammer", at(30) < frame)} />
            <Item x={W * 0.84} label={"2 MARTELAM"} on={at(30) < frame ? 1 : 0.2} icon={fig("hammer", at(30) < frame)} />
          </div>
        ) : null}
      </>
    );
  },
};
