import { track } from "../data/scenes";
import { FONT, PALETTE, SAFE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { useSceneClock, type SceneProps } from "./common";

// Cena 8 · hoje: a contagem de refletores 280 → 142, o celular que controla a luz, o recuo final e o
// resumo dos seis ciclos problema → solução do vídeo.

const SUMMARY: [string, string][] = [
  ["Modelo de 4 m ampliado por quadrículas", "Paris"],
  ["Cabeça em 50 peças numeradas", "topo"],
  ["Molde negativo de argamassa", "São Gonçalo"],
  ["Braços em balanço · 13 lajes", "interior"],
  ["Montagem de cima para baixo", "andaimes"],
  ["142 refletores LED", "hoje"],
];

export const HojeScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const n = Math.round(track("led.count", frame, 280));
    const summary = track("summary.reveal", frame);
    const pulseK = track("phone.pulse", frame);
    const aCount = vis(at(2) - 2, at(20) - 4);
    const aPhone = vis(at(9) - 4, at(13) + 10);
    const aDesde = vis(at(13) - 2);
    const pulse = 1 + 0.12 * pulseK;
    return (
      <>
        <WorldLabel pose={pose} point={[-2.3, 21.0, 1.4]} text="DESDE 1931" appear={aDesde} offset={[-120, 60]} accent={PALETTE.warning} size={36} />
        {/* contagem 280 → 142 */}
        <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: 950, display: "flex", flexDirection: "column", alignItems: "center", opacity: aCount, translate: `0px ${(1 - aCount) * 20}px`, pointerEvents: "none" }}>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 30, color: PALETTE.accent, WebkitTextStroke: `6px ${PALETTE.outline}`, paintOrder: "stroke fill", letterSpacing: 2 }}>REFLETORES</div>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 128, lineHeight: 1, color: PALETTE.warning, WebkitTextStroke: `12px ${PALETTE.outline}`, paintOrder: "stroke fill", textShadow: "0 10px 24px rgba(0,0,0,0.45)" }}>{n}</div>
        </div>
        {/* celular (controle remoto) */}
        <div style={{ position: "absolute", left: 112, top: 700, width: 150, height: 150, opacity: aPhone, scale: String(pulse), pointerEvents: "none" }}>
          <svg width={150} height={150} viewBox="0 0 150 150">
            <rect x="32" y="6" width="86" height="136" rx="16" fill="#dfe8ee" stroke="#2a3340" strokeWidth="4" />
            <rect x="42" y="20" width="66" height="100" rx="6" fill="#53d6ff" />
            <path d="M52 66 Q75 40 98 66" fill="none" stroke="#0b1a2e" strokeWidth="6" strokeLinecap="round" />
            <path d="M60 80 Q75 62 90 80" fill="none" stroke="#0b1a2e" strokeWidth="6" strokeLinecap="round" />
            <circle cx="75" cy="96" r="6" fill="#0b1a2e" />
            <circle cx="75" cy="130" r="6" fill="#2a3340" />
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: "#ffffff", textAlign: "center", WebkitTextStroke: `5px ${PALETTE.outline}`, paintOrder: "stroke fill" }}>CONTROLE REMOTO</div>
        </div>
        {/* resumo: os seis ciclos do vídeo */}
        <div style={{ position: "absolute", left: SAFE.side, right: SAFE.side, top: 900, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, pointerEvents: "none" }}>
          {SUMMARY.map(([text, sub], i) => {
            const k = Math.min(1, Math.max(0, summary - i));
            if (k <= 0.001) return null;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 16, padding: "10px 26px", borderRadius: 40, background: "rgba(10, 20, 32, 0.8)", border: `3px solid ${PALETTE.positive}`, fontFamily: FONT, fontWeight: 800, fontSize: 30, color: "#fff", whiteSpace: "pre", opacity: k, translate: `0px ${(1 - k) * 18}px` }}>
                <span style={{ color: PALETTE.positive, fontSize: 34 }}>✔</span>
                {text}
                <span style={{ color: PALETTE.accent, fontSize: 24, fontWeight: 700 }}>{sub}</span>
              </div>
            );
          })}
        </div>
      </>
    );
  },
};
