import { track } from "../data/scenes";
import { PALETTE, SAFE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { ScreenTitle, useSceneClock, type SceneProps } from "./common";

// Cena 8 · inauguração (12/10/1931) e fecho. A câmera abre para o Rio; a estátua completa brilha
// suave; a placa final resume o sistema inteiro funcionando.

export const FinalScene = {
  Stage: () => null,
  Overlay: ({ scene }: SceneProps) => {
    const { frame, pose, at, vis, end } = useSceneClock(scene);
    const glow = track("final.glow", frame);
    const fade = track("fade", frame);
    const aData = vis(at(11) - 2, at(16) + 24);
    const a30 = vis(at(16) - 2, at(20) + 12);
    const a28 = vis(at(20) - 2, at(26) + 10);
    const aMaravilhas = vis(at(26) - 2, end - 20);
    const aCristo = vis(at(5) - 2, at(11) - 4);
    void aCristo;
    return (
      <>
        <WorldLabel pose={pose} point={[0, 30.9, 0]} text="12 · 10 · 1931" appear={aData} offset={[0, -150]} accent={PALETTE.warning} size={44} />
        <WorldLabel pose={pose} point={[0, 22.0, 0]} text="30 m" appear={a30 * (0.7 + 0.3 * glow)} offset={[-170, 80]} accent={PALETTE.warning} size={40} />
        <WorldLabel pose={pose} point={[3.75, 28.2, 0]} text="28 m" appear={a28 * (0.7 + 0.3 * glow)} offset={[150, 30]} accent={PALETTE.warning} size={40} />
        <ScreenTitle appear={aMaravilhas * (1 - fade)} text="NOVAS SETE MARAVILHAS" sub="do mundo · 2007" y={380} color={PALETTE.warning} />
        {/* resumo final: o sistema funcionando */}
        <div
          style={{
            position: "absolute",
            left: SAFE.side,
            right: SAFE.side,
            top: 1040,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            opacity: aMaravilhas * (1 - fade),
            translate: `0px ${(1 - aMaravilhas) * 24}px`,
          }}
        >
          {[
            ["✔", " Trem do Corcovado leva as peças", PALETTE.positive],
            ["✔", " Concreto armado fincado na rocha", PALETTE.positive],
            ["✔", " Moldes de gesso de Paris", PALETTE.positive],
            ["✔", " Mosaico de pedra-sabão", PALETTE.positive],
            ["✔", " Para-raios nas pontas e na coroa", PALETTE.positive],
          ].map(([icon, text, color], i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "12px 28px", borderRadius: 40, background: "rgba(10, 20, 32, 0.78)", border: `3px solid ${color}`, fontFamily: "Montserrat", fontWeight: 800, fontSize: 34, color: "#fff", whiteSpace: "pre" }}>
              <span style={{ color, fontSize: 36 }}>{icon}</span>
              {text}
            </div>
          ))}
        </div>
      </>
    );
  },
};
