import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { LocationCard, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { GATE_SIZE, TODAY_TARGET } from "../components/wallConstants";

// Cena 8 · 1644: a ficha de época cobre o salto da "órbita" para o portão de Shanhaiguan (card.gate); as portas
// se abrem (gate.open) e a cavalaria manchu passa (manchu.advance). "Hoje": clarão, Badaling de dia com turistas,
// o contador 9,9 milhões (visitor.counter) e o fecho "AGORA VOCÊ SABE" com brilho (final.glow).

const fmt = (v: number) => v.toFixed(1).replace(".", ",");

export const PortaoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const card = clamp(track("card.gate", frame, 0), 0, 1);
    const counter = clamp(track("visitor.counter", frame, 0), 0, 1);
    const glow = clamp(track("final.glow", frame, 0), 0, 1);
    const gateDoor: [number, number, number] = [GATE_SIZE.x1 - 4 + 0.0, 3.2, GATE_SIZE.z1 + 0.2];
    const riders: [number, number, number] = [40, 2.6, 9.5];
    const aCounter = vis(at(22), at(28) - 6, 8, 10);
    return (
      <>
        <LocationCard label="1644 · SHANHAIGUAN" sub="O portão do leste, onde a muralha encontra o mar" opacity={card} />
        <WorldLabel pose={pose} point={gateDoor} text="PORTÃO" appear={vis(at(1) + 14, at(6) - 2)} offset={[-150, 40]} accent={PALETTE.info} size={34} />
        <WorldLabel pose={pose} point={riders} text="MANCHUS" appear={vis(at(10) - 6, at(14) + 10)} offset={[190, -80]} accent={PALETTE.negative} size={34} />
        <WorldLabel pose={pose} point={[TODAY_TARGET[0], TODAY_TARGET[1] + 1.0, TODAY_TARGET[2]]} text="BADALING · HOJE" appear={vis(at(19) + 12, at(22) - 2)} offset={[160, -120]} accent={PALETTE.warning} size={34} />
        {aCounter > 0.002 ? (
          <div style={{ position: "absolute", left: 90, right: 90, top: 980, textAlign: "center", opacity: aCounter, pointerEvents: "none" }}>
            <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 150, lineHeight: 1, color: PALETTE.warning, WebkitTextStroke: `12px ${PALETTE.outline}`, paintOrder: "stroke fill", textShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>
              {fmt(9.9 * counter)}
            </div>
            <div style={{ marginTop: 6, fontFamily: "Montserrat", fontWeight: 800, fontSize: 36, color: "#ffffff", WebkitTextStroke: `7px ${PALETTE.outline}`, paintOrder: "stroke fill" }}>
              MILHÕES DE VISITANTES EM 2018
            </div>
          </div>
        ) : null}
        {glow > 0.002 ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 700, opacity: glow * 0.75, background: "radial-gradient(ellipse 60% 55% at 50% 42%, rgba(248,200,21,0.55) 0%, rgba(248,200,21,0) 70%)", pointerEvents: "none" }} />
        ) : null}
      </>
    );
  },
};
