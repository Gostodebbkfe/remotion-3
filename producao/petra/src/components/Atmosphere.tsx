import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rand } from "../utils/animation";
import { track } from "../data/scenes";

// Camadas 2D sobre o canvas: a chuva da cena 3 (trilha rain.amount — riscos diagonais que caem, função pura do frame),
// névoa esquemática (haze.amount) e o clarão noite → dia (flash.today). Todas são trilhas 0-1 do plano.
export const Atmosphere: React.FC = () => {
  const frame = useCurrentFrame();
  const haze = Math.min(1, Math.max(0, track("haze.amount", frame, 0)));
  const flash = Math.min(1, Math.max(0, track("flash.today", frame, 0)));
  const rain = Math.min(1, Math.max(0, track("rain.amount", frame, 0)));
  const drops = rain > 0.002 ? Array.from({ length: 150 }, (_, i) => {
    const x = rand(`rx${i}`) * 1140 - 30;
    const speed = 34 + rand(`rv${i}`) * 26;
    const len = 70 + rand(`rl${i}`) * 90;
    // o percurso vai de -170 (risco todo acima do quadro: len <= 160) até 1930 (todo abaixo): o reinício nunca aparece
    const y = ((rand(`ry${i}`) * 2100 + frame * speed) % 2100) - 170;
    return { x, y, len, o: 0.35 + rand(`ro${i}`) * 0.5 };
  }) : [];
  return (
    <>
      {drops.length ? (
        <AbsoluteFill style={{ pointerEvents: "none", opacity: rain * 0.8 }}>
          {drops.map((d, i) => (
            <div key={i} style={{ position: "absolute", left: d.x, top: d.y, width: 3, height: d.len, background: `rgba(220,235,250,${d.o})`, borderRadius: 2, rotate: "-14deg", boxShadow: "0 0 6px rgba(200,220,240,0.5)" }} />
          ))}
        </AbsoluteFill>
      ) : null}
      {rain > 0.002 ? <AbsoluteFill style={{ pointerEvents: "none", background: "rgba(60,70,90,0.22)", opacity: rain }} /> : null}
      {haze > 0.002 ? (
        <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(176,206,232,0.92) 0%, rgba(176,206,232,0.70) 55%, rgba(176,206,232,0.55) 100%)", opacity: haze * 0.78 }} />
      ) : null}
      {flash > 0.002 ? <AbsoluteFill style={{ pointerEvents: "none", background: "#fff6e6", opacity: flash * 0.85 }} /> : null}
    </>
  );
};
