import { PALETTE, SAFE } from "../theme";
import { useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 3 · por quê (2): a torre se desfaz até as 4 bases (janeiro de 1887) enquanto o jornal LE TEMPS mostra o
// protesto ("inútil e monstruosa") e a resposta de Eiffel; o contrato de 20 anos vem no badge do plano.

const stroke = { WebkitTextStroke: `5px ${PALETTE.outline}`, paintOrder: "stroke fill" as const };

const Newspaper: React.FC<{ opacity: number; reply: number }> = ({ opacity, reply }) => {
  if (opacity <= 0.002) return null;
  const k = Math.min(1, opacity);
  return (
    <div style={{ position: "absolute", left: SAFE.side + 20, right: SAFE.side + 20, top: 470, opacity: k, translate: `0px ${(1 - k) * 24}px`, rotate: `${(1 - k) * -2}deg`, background: "#ece5cf", color: "#1d1a14", borderRadius: 10, padding: "22px 28px 20px", boxShadow: "0 14px 30px rgba(0,0,0,0.35)", fontFamily: "Georgia, 'Times New Roman', serif", pointerEvents: "none" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", borderBottom: "3px double #1d1a14", paddingBottom: 8, fontFamily: "Montserrat", fontWeight: 700, fontSize: 22, letterSpacing: 1 }}>
        <span>LE TEMPS</span>
        <span>PARIS · 14 DE FEVEREIRO DE 1887</span>
      </div>
      <div style={{ marginTop: 14, fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 54, lineHeight: 1.05, letterSpacing: 1, textAlign: "center" }}>«INÚTIL E MONSTRUOSA»</div>
      <div style={{ marginTop: 10, fontSize: 26, lineHeight: 1.3, textAlign: "center", fontStyle: "italic" }}>
        Protesto dos artistas de Paris contra a torre de Gustave Eiffel — Maupassant, Verlaine, Huysmans, Coppée e mais de trezentos nomes.
      </div>
      <div style={{ marginTop: 12, height: 2, background: "#1d1a14", opacity: 0.5 }} />
      <div style={{ marginTop: 12, display: "flex", justifyContent: "center", opacity: Math.min(1, Math.max(0, reply)), transition: "none" }}>
        <div style={{ background: "#1d1a14", color: "#ece5cf", borderRadius: 8, padding: "10px 18px", fontFamily: "Montserrat", fontWeight: 800, fontSize: 26, textAlign: "center", ...stroke }}>
          EIFFEL RESPONDE: «a torre terá sua própria beleza»
        </div>
      </div>
    </div>
  );
};

export const ProtestoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { at, vis, frame } = useSceneClock(scene);
    const paper = clamp(track("paper.protest", frame, 0), 0, 1);
    const reply = vis(at(7) + 4, at(15) + 8, 8, 8);
    return (
      <>
        <Newspaper opacity={paper} reply={reply} />
      </>
    );
  },
};
