import { AbsoluteFill, useCurrentFrame } from "remotion";
import { track } from "../data/scenes";

// Camadas 2D sobre o canvas: névoa atmosférica esquemática (cena 7, "vista de órbita": o diorama esmaece num
// véu azul-claro) e o clarão da virada noite → dia ("Hoje", cena 8). Ambas são trilhas 0-1 do plano.
export const Atmosphere: React.FC = () => {
  const frame = useCurrentFrame();
  const haze = Math.min(1, Math.max(0, track("haze.amount", frame, 0)));
  const flash = Math.min(1, Math.max(0, track("flash.today", frame, 0)));
  return (
    <>
      {haze > 0.002 ? (
        <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(176,206,232,0.92) 0%, rgba(176,206,232,0.70) 55%, rgba(176,206,232,0.55) 100%)", opacity: haze * 0.78 }} />
      ) : null}
      {flash > 0.002 ? <AbsoluteFill style={{ pointerEvents: "none", background: "#fff6e6", opacity: flash * 0.85 }} /> : null}
    </>
  );
};
