import { interpolate } from "remotion";
import { track } from "../data/scenes";
import { FONT, PALETTE } from "../theme";
import { HEAD_Y } from "../components/Statue";
import { WorldLabel } from "../components/WorldLabel";
import { project, useSceneClock, type SceneProps } from "./common";

// Cena 1 · gancho. A silhueta ciano surge no topo do morro; a ficha de Paris (quadro em quadro) entra
// em "Paris" e um arco pontilhado cruza o oceano até o Rio. Rótulos "30 m" e "RIO".

const CARD = { left: 596, top: 690, width: 396, height: 330 };

export const GanchoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, frame } = useSceneClock(scene);
    const enter = track("parisBox.enter", frame);
    const route = track("routeLine.progress", frame);
    const a30 = vis(at(7) - 2, at(14) + 8);
    const aRio = vis(at(20) - 2);
    const summit = project([0, 21.3, 0], pose);
    const x0 = CARD.left;
    const y0 = CARD.top + CARD.height / 2;
    const cx = (x0 + summit.x) / 2;
    const cy = Math.min(y0, summit.y) - 170;
    const d = `M ${x0} ${y0} Q ${cx} ${cy} ${summit.x} ${summit.y}`;
    const sc = interpolate(enter, [0, 1], [0.8, 1]);
    return (
      <>
        <WorldLabel pose={pose} point={[0, HEAD_Y + 0.4, 0]} text="30 m" appear={a30} offset={[120, -70]} accent={PALETTE.warning} size={46} />
        <WorldLabel pose={pose} point={[0, 19.9, 0]} text="RIO" appear={aRio} offset={[-60, 150]} accent={PALETTE.accent} size={40} />
        {/* arco pontilhado Paris → Rio (esquemático) */}
        <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none", opacity: enter > 0.02 ? 1 : 0 }}>
          <defs>
            <mask id="route-mask">
              <path d={d} fill="none" stroke="#ffffff" strokeWidth={40} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, Math.max(0, route))} />
            </mask>
          </defs>
          <path d={d} fill="none" stroke={PALETTE.accent} strokeWidth={5} strokeDasharray="16 14" strokeLinecap="round" mask="url(#route-mask)" style={{ filter: "drop-shadow(0 0 6px rgba(79,220,255,0.6))" }} />
          {route > 0.95 ? <circle cx={summit.x} cy={summit.y} r={12} fill={PALETTE.accent} stroke="#ffffff" strokeWidth={4} /> : null}
        </svg>
        {/* ficha de Paris (quadro em quadro) */}
        <div
          style={{
            position: "absolute",
            left: CARD.left,
            top: CARD.top,
            width: CARD.width,
            height: CARD.height,
            opacity: Math.min(1, enter * 1.4),
            scale: String(sc),
            translate: `0px ${(1 - enter) * 24}px`,
            borderRadius: 26,
            background: "rgba(10, 20, 32, 0.9)",
            border: `4px solid ${PALETTE.accent}`,
            boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 8,
            pointerEvents: "none",
          }}
        >
          <svg width={360} height={200} viewBox="0 0 360 200">
            <rect x="0" y="0" width="360" height="150" fill="#e9e1d0" />
            <rect x="0" y="150" width="360" height="50" fill="#7a5230" />
            <rect x="24" y="22" width="70" height="90" fill="#fff6dd" stroke="#4a3a2a" strokeWidth="4" />
            <line x1="59" y1="22" x2="59" y2="112" stroke="#4a3a2a" strokeWidth="3" />
            <rect x="120" y="150" width="150" height="20" fill="#8a5a2b" />
            <rect x="128" y="170" width="10" height="30" fill="#6e4521" />
            <rect x="252" y="170" width="10" height="30" fill="#6e4521" />
            {/* modelo de gesso */}
            <circle cx="195" cy="52" r="13" fill="#f1ede4" />
            <path d="M175 150 L180 70 L210 70 L215 150 Z" fill="#f1ede4" />
            <rect x="140" y="84" width="110" height="12" rx="4" fill="#f1ede4" />
            <rect x="138" y="92" width="10" height="26" rx="3" fill="#f1ede4" />
            <rect x="242" y="92" width="10" height="26" rx="3" fill="#f1ede4" />
            {/* arames */}
            {[78, 96, 114, 132, 148].map((y, i) => (
              <ellipse key={i} cx="195" cy={y} rx={i === 1 ? 62 : 28 + i * 3} ry="5" fill="none" stroke="#3a3a44" strokeWidth="2" />
            ))}
            {/* o escultor */}
            <circle cx="300" cy="118" r="7" fill="#e8c9a8" />
            <rect x="292" y="126" width="16" height="26" rx="3" fill="#4a3a2a" />
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#ffffff", letterSpacing: 1 }}>PARIS · 1926–1928</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 24, color: PALETTE.accent }}>oficina de Landowski · modelo de 4 m</div>
        </div>
      </>
    );
  },
};
