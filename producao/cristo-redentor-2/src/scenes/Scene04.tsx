import { track } from "../data/scenes";
import { FONT, PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { BENCH2, VAT_POS } from "../components/studioConstants";
import { LocationCard, cardIn, cardOut, useSceneClock, type SceneProps } from "./common";

// Cena 4 · a piscina de argamassa: a peça de gesso submerge, "secou" (relógio esquemático), o gesso
// quebra em cacos e o molde negativo aparece; concreto é despejado no topo. Fichas cobrem a entrada
// (topo da coluna → oficina) e a saída (→ corte do monumento).

export const NegativoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const local = frame - scene.startFrame;
    const dur = scene.durationInFrames;
    const cardEntry = cardOut(local, 10, 6);
    const cardExit = cardIn(local, dur - 8, 8);
    const turn = track("dial.turn", frame);
    const aPeca = vis(at(12) - 2, at(13) + 10);
    const aArg = vis(at(13) - 2, at(19) + 4);
    const aNeg = vis(at(25) - 2);
    const aDial = vis(at(18) - 4, at(19) + 12);
    return (
      <>
        <WorldLabel pose={pose} point={[VAT_POS[0], VAT_POS[1] + 0.78, VAT_POS[2]]} text="PEÇA DE GESSO" appear={aPeca} offset={[0, -90]} accent={PALETTE.info} size={32} />
        <WorldLabel pose={pose} point={[VAT_POS[0] - 0.4, VAT_POS[1] + 0.42, VAT_POS[2] + 0.15]} text="ARGAMASSA" appear={aArg} offset={[-120, 60]} accent={PALETTE.warning} size={34} />
        <WorldLabel pose={pose} point={[BENCH2[0], BENCH2[1] + 0.45, BENCH2[2]]} text="NEGATIVO" appear={aNeg} offset={[40, -110]} accent={PALETTE.positive} size={38} />
        {/* relógio esquemático: o sol dá uma volta enquanto a argamassa seca */}
        <div style={{ position: "absolute", left: 840, top: 640, width: 120, height: 120, opacity: aDial, pointerEvents: "none" }}>
          <svg width={120} height={120} viewBox="0 0 120 120" style={{ transform: `rotate(${turn * 360}deg)` }}>
            <circle cx="60" cy="60" r="46" fill="rgba(10,20,32,0.7)" stroke={PALETTE.warning} strokeWidth="4" />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1="60" y1="20" x2="60" y2="30" stroke="#ffffff" strokeWidth="4" transform={`rotate(${i * 30} 60 60)`} />
            ))}
            <circle cx="60" cy="60" r="12" fill={PALETTE.warning} />
            <line x1="60" y1="60" x2="60" y2="26" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: "#ffffff", textAlign: "center", marginTop: 4, WebkitTextStroke: `5px ${PALETTE.outline}`, paintOrder: "stroke fill" }}>SECOU</div>
        </div>
        <LocationCard label="SÃO GONÇALO · OFICINA DOS MOLDES" sub="gesso vira concreto" opacity={cardEntry} />
        <LocationCard label="CORCOVADO · 710 m" sub="corte do monumento" opacity={cardExit} />
      </>
    );
  },
};
