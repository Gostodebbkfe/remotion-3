import { PALETTE, SAFE } from "../theme";
import { LocationCard, project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { ANTENNA_Y, LEVEL2_Y } from "../components/towerConstants";

// Cena 8 · por que ainda está lá: 1909 — o prazo vence (ficha); a antena cresce no topo e as ondas de rádio (2D, a partir
// da ponta da antena) levam o telégrafo sem fio; Paris de hoje; brilho dourado suave no fecho e "Agora você sabe".

export const FechoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const waves = clamp(track("radio.waves", frame, 0), 0, 1);
    const glow = clamp(track("final.glow", frame, 0), 0, 1);
    const tip = project([0, ANTENNA_Y, 0], pose);
    const mid = project([0, LEVEL2_Y, 0], pose);
    const t = frame / 30;
    return (
      <>
        <LocationCard label="1909 · O PRAZO VENCEU" sub="Vinte anos depois, a torre seria desmontada" opacity={vis(at(1) + 4, at(9) + 4, 8, 8)} y={470} />
        {waves > 0.002 && tip.visible ? (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {[0, 1, 2, 3].map((i) => {
              const u = ((t * 0.45 + i / 4) % 1) * waves;
              const r = 40 + u * 300;
              return <div key={i} style={{ position: "absolute", left: tip.x - r, top: tip.y - r, width: 2 * r, height: 2 * r, borderRadius: r, border: `4px solid ${PALETTE.accent}`, opacity: (1 - u) * 0.85 }} />;
            })}
            <div style={{ position: "absolute", left: Math.min(1080 - 420, Math.max(90, tip.x - 210)), top: Math.max(SAFE.badgeTop + 240, tip.y + 330), padding: "8px 20px", borderRadius: 22, background: "rgba(10, 20, 32, 0.86)", border: `3px solid ${PALETTE.accent}`, fontFamily: "Montserrat", fontWeight: 800, fontSize: 30, color: "#ffffff", whiteSpace: "pre", opacity: Math.min(1, waves * 1.5) }}>
              TELÉGRAFO SEM FIO
            </div>
          </div>
        ) : null}
        {glow > 0.002 && mid.visible ? (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse 60% 50% at ${mid.x}px ${mid.y}px, rgba(255,214,120,${0.32 * glow}) 0%, rgba(255,214,120,0) 70%)` }} />
        ) : null}
      </>
    );
  },
};
