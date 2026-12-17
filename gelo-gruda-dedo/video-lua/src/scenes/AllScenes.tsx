import { ThreeCanvas } from "@remotion/three";
import type React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { cameraPoseAt, projectPoint, usePose, type CameraPose } from "../components/CameraController";
import { Lighting } from "../components/Lighting";
import { CarModel } from "../components/models/CarModel";
import { LampPostModel, PedestalAndRoad, StarField3D } from "../components/models/EnvironmentModels";
import { MoonModel } from "../components/models/MoonModel";
import { AngleSectorXZ, RayBeam } from "../components/models/OpticsModels";
import { WorldLabel } from "../components/WorldLabel";
import { track } from "../data/scenes";
import { CAMERA, FONT, PALETTE, SAFE } from "../theme";
import { clamp, lerp, progress } from "../utils/animation";
import type { SceneModule, SceneProps } from "./types";

// Overlays 2D vetoriais nítidos + tela dividida 3D dupla (s11) para todas as 16 cenas.

const Chip: React.FC<{
  text: string;
  accent?: string;
  style?: React.CSSProperties;
}> = ({ text, accent = PALETTE.accent, style }) => (
  <div
    style={{
      position: "absolute",
      padding: "10px 22px",
      borderRadius: 999,
      background: "rgba(8, 16, 30, 0.88)",
      border: `3px solid ${accent}`,
      fontFamily: FONT,
      fontWeight: 800,
      fontSize: 25,
      letterSpacing: 0.7,
      color: "#ffffff",
      boxShadow: "0 10px 24px rgba(0,0,0,0.42)",
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {text}
  </div>
);

// ========================================================================= s1 — ★ GANCHO 1
const S1Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const bubble = clamp(track("thoughtBubble.scale", gFrame, 0), 0, 1.15);
  if (bubble <= 0.01) return null;
  const floatY = Math.sin(loc * 0.14) * 5;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* Balão de pensamento charmoso com gotinhas ascendentes abaixo do badge superior */}
      <div
        style={{
          position: "absolute",
          left: 112,
          top: 660 + floatY,
          transformOrigin: "26% 100%",
          scale: String(bubble),
          opacity: clamp(bubble * 1.4, 0, 1),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "22px 32px",
            borderRadius: 42,
            background: "linear-gradient(180deg, rgba(255,253,245,0.97) 0%, rgba(235,243,255,0.95) 100%)",
            border: "5px solid #4fdcff",
            boxShadow: "0 18px 42px rgba(4, 12, 28, 0.55), 0 0 28px rgba(79, 220, 255, 0.3)",
          }}
        >
          {/* Mini Lua SVG com crateras */}
          <svg width="56" height="56" viewBox="0 0 64 64" style={{ flexShrink: 0 }}>
            <circle cx="32" cy="32" r="26" fill="#f4f1de" stroke="#c8be96" strokeWidth="3" />
            <circle cx="23" cy="24" r="6" fill="#cfc9b0" />
            <circle cx="41" cy="28" r="4.5" fill="#c4bea4" />
            <circle cx="30" cy="42" r="5" fill="#c4bea4" />
            <circle cx="42" cy="44" r="2.6" fill="#d5cfb8" />
          </svg>
          <span
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 33,
              lineHeight: 1.12,
              color: "#0b1a33",
              letterSpacing: -0.2,
            }}
          >
            “Por que a Lua
            <br />
            me segue?”
          </span>
        </div>
        {/* Três bolinhas de pensamento descendo em direção ao herói */}
        <div
          style={{
            position: "relative",
            height: 78,
            marginLeft: 132,
          }}
        >
          {[
            { x: 0, y: 8, r: 22 },
            { x: 18, y: 36, r: 15 },
            { x: 30, y: 58, r: 10 },
          ].map((b, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: b.x,
                top: b.y,
                width: b.r,
                height: b.r,
                borderRadius: b.r,
                background: "#f8fbff",
                border: "3px solid #4fdcff",
                boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ========================================================================= s3 — Janela do carro
const S3Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const op = clamp(track("windowFrame.opacity", gFrame, 0), 0, 1);
  if (op <= 0.01) return null;
  const pose = cameraPoseAt(gFrame);
  const mp = projectPoint(pose, [0, 6.15, -14]);
  const top = clamp(mp.y - 190, 390, 620);
  const cx = clamp(mp.x - 118, 120, 724);
  const cy = clamp(mp.y - top, 75, 310);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: op }}>
      <div
        style={{
          position: "absolute",
          left: 118,
          right: 118,
          top,
          height: 390,
          borderRadius: 34,
          border: "12px solid rgba(15, 24, 40, 0.92)",
          boxShadow: "inset 0 0 0 4px rgba(147, 233, 255, 0.48), 0 18px 40px rgba(0,0,0,0.45)",
          background: "linear-gradient(135deg, rgba(147,233,255,0.12) 0%, rgba(255,255,255,0) 45%, rgba(147,233,255,0.08) 100%)",
        }}
      >
        {/* Mira travada exatamente no centro projetado da Lua */}
        <svg width="100%" height="100%" viewBox="0 0 844 390">
          <circle cx={cx} cy={cy} r="96" fill="none" stroke="#4fdcff" strokeWidth="4.5" strokeDasharray="13 10" opacity="0.9" />
          <line x1={cx - 122} y1={cy} x2={cx - 90} y2={cy} stroke="#4fdcff" strokeWidth="4.5" />
          <line x1={cx + 90} y1={cy} x2={cx + 122} y2={cy} stroke="#4fdcff" strokeWidth="4.5" />
          <line x1={cx} y1={cy - 122} x2={cx} y2={cy - 90} stroke="#4fdcff" strokeWidth="4.5" />
          <line x1={cx} y1={cy + 90} x2={cx} y2={cy + 122} stroke="#4fdcff" strokeWidth="4.5" />
        </svg>
        <Chip text="JANELA · LUA FIXA" accent={PALETTE.accent} style={{ right: 20, bottom: 18, fontSize: 23 }} />
      </div>
    </AbsoluteFill>
  );
};

// ========================================================================= s4 — Duas pessoas opostas
const S4Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const ax = track("walkerA.x", gFrame, -0.8);
  const bx = track("walkerB.x", gFrame, 0.8);
  const appear = progress(loc, 32, 54) * (1 - progress(loc, scene.durationInFrames - 12, scene.durationInFrames));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <WorldLabel pose={pose} point={[ax, 2.0, 3.2]} text="← PESSOA A" appear={appear} offset={[-10, -78]} accent="#38bdf8" size={26} />
      <WorldLabel pose={pose} point={[bx, 2.0, 3.2]} text="PESSOA B →" appear={appear} offset={[10, -78]} accent="#f8c815" size={26} />
    </AbsoluteFill>
  );
};

// ========================================================================= s5 — Poste 45°
const S5Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const ruler = track("ruler.draw", gFrame, 0);
  const ang = track("arcPost.angle", gFrame, 0);
  const fadeOut = 1 - progress(loc, scene.durationInFrames - 12, scene.durationInFrames);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <WorldLabel pose={pose} point={[0, 0.25, 2.3]} text="10 m" appear={ruler * fadeOut} offset={[-112, 0]} accent="#ffffff" size={28} />
      <WorldLabel pose={pose} point={[0.9, 0.25, 3.2]} text="10 m" appear={clamp((ruler - 0.35) * 1.6, 0, 1) * fadeOut} offset={[0, 82]} accent="#4fdcff" size={28} />
      {ang > 2 ? (
        <WorldLabel
          pose={pose}
          point={[0.6, 0.5, 2.05]}
          text={`Δθ = ${Math.round(ang)}°`}
          appear={clamp(ang / 12, 0, 1) * fadeOut}
          offset={[132, -84]}
          accent={PALETTE.rayPost}
          size={34}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// ========================================================================= s6 — Três camadas + PARALAXE
const S6Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const rp = clamp(track("rayPost.draw", gFrame, 0), 0, 1);
  const rh = clamp(track("rayHouse.draw", gFrame, 0), 0, 1);
  const rm = clamp(track("rayMountain.draw", gFrame, 0), 0, 1);
  const fo = 1 - progress(loc, scene.durationInFrames - 10, scene.durationInFrames);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <WorldLabel pose={pose} point={[0, 1.4, 1.4]} text="POSTE (10 m) · 45°" appear={rp * fo} offset={[210, 62]} accent={PALETTE.rayPost} size={24} />
      <WorldLabel pose={pose} point={[0, 1.5, -2.55]} text="CASA (100 m) · ~5,7°" appear={rh * fo} offset={[-210, -24]} accent={PALETTE.rayHouse} size={24} />
      <WorldLabel pose={pose} point={[0, 2.4, -5.9]} text="MONTANHA (10 km) · ~0,06°" appear={rm * fo} offset={[145, 28]} accent={PALETTE.rayMountain} size={22} />
      <Chip
        text="ESCALA ESQUEMÁTICA"
        accent="rgba(255,255,255,0.45)"
        style={{ right: SAFE.side, top: 1280, fontSize: 19, opacity: 0.88 * fo }}
      />
    </AbsoluteFill>
  );
};

// ========================================================================= s7 — ★ GANCHO 2 (00:30:00!)
const S7Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const open = clamp(track("guessCounter.open", gFrame, 0), 0, 1.18);
  const step = clamp(track("guessCounter.step", gFrame, 0), 0, 1);

  // Flash sutil de impacto exatamente no frame 0 (00:30:00!)
  const impact = 1 - progress(loc, 0, 12);
  const label = step < 0.28 ? "2?" : step < 0.56 ? "5?" : step < 0.84 ? "10?" : "??";
  const subStep = step < 0.28 ? 0 : step < 0.56 ? 1 : step < 0.84 ? 2 : 3;
  const localPulse = 1 + 0.1 * Math.sin((step * 4 % 1) * Math.PI);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {impact > 0.01 ? (
        <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 42%, rgba(248,200,21,0.34), rgba(0,0,0,0) 68%)", opacity: impact }} />
      ) : null}

      {open > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: SAFE.side + 16,
            right: SAFE.side + 16,
            top: 845,
            scale: String(open),
            opacity: clamp(open * 1.4, 0, 1),
            padding: "28px 34px",
            borderRadius: 38,
            background: "linear-gradient(180deg, rgba(8,18,38,0.92) 0%, rgba(14,30,60,0.94) 100%)",
            border: "5px solid #f8c815",
            boxShadow: "0 22px 54px rgba(0,0,0,0.6), 0 0 38px rgba(248,200,21,0.28)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: 18 }}>
            {/* Terra SVG */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <svg width="92" height="92" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" fill="#1b6fe5" stroke="#66d1ff" strokeWidth="5" />
                <path d="M26 32 C38 22, 54 26, 52 40 C48 48, 36 46, 30 56 C24 52, 20 40, 26 32Z" fill="#28b463" />
                <path d="M58 48 C70 42, 82 52, 76 66 C68 74, 56 70, 56 58Z" fill="#45c97a" />
                <path d="M36 68 C46 66, 52 74, 48 82 C38 82, 32 76, 36 68Z" fill="#28b463" />
              </svg>
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: "#93e9ff" }}>TERRA</span>
            </div>

            {/* Ponte + Contador central */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <div style={{ width: "100%", borderTop: "4px dashed rgba(248,200,21,0.65)", position: "relative", top: 6 }} />
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 108,
                  lineHeight: 0.96,
                  color: subStep === 3 ? "#f8c815" : "#ffffff",
                  textShadow: "0 8px 24px rgba(248,200,21,0.45), 0 4px 0 #091324",
                  scale: String(localPulse),
                  padding: "6px 24px",
                  borderRadius: 24,
                  background: "rgba(248,200,21,0.12)",
                }}
              >
                {label}
              </div>
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 24, color: "#ffe799", letterSpacing: 1 }}>
                TERRAS LADO A LADO
              </span>
            </div>

            {/* Lua SVG */}
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
              <svg width="78" height="78" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="34" fill="#f4f1de" stroke="#fff3b0" strokeWidth="5" />
                <circle cx="38" cy="40" r="7" fill="#c8c2a8" />
                <circle cx="61" cy="46" r="5.5" fill="#bdb79b" />
                <circle cx="48" cy="63" r="6" fill="#c4bea4" />
              </svg>
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 22, color: "#fff3b0" }}>LUA</span>
            </div>
          </div>

          {/* 4 bolinhas de progresso dos palpites */}
          <div style={{ display: "flex", gap: 14 }}>
            {["2?", "5?", "10?", "??"].map((txt, idx) => (
              <div
                key={txt}
                style={{
                  padding: "5px 16px",
                  borderRadius: 999,
                  background: idx === subStep ? "#f8c815" : "rgba(255,255,255,0.12)",
                  color: idx === subStep ? "#121a2a" : "rgba(255,255,255,0.68)",
                  fontFamily: FONT,
                  fontWeight: 900,
                  fontSize: 22,
                }}
              >
                {txt}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ========================================================================= s8 — Falsa escala nas nuvens (✖)
const S8Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const low = clamp(track("moon.lowFalse", gFrame, 0), 0, 1);
  const xDraw = clamp(track("falseScaleX.draw", gFrame, 0), 0, 1);
  const fo = 1 - progress(loc, scene.durationInFrames - 18, scene.durationInFrames);

  const l1 = clamp(xDraw * 2, 0, 1);
  const l2 = clamp((xDraw - 0.5) * 2, 0, 1);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <WorldLabel pose={pose} point={[-0.55, 4.1, -3.3]} text="NUVEM ↔ LUA (ILUSÃO)" appear={low * fo} offset={[0, -205]} accent={PALETTE.negative} size={26} />
      {xDraw > 0.01 ? (
        <svg
          width="320"
          height="320"
          viewBox="0 0 200 200"
          style={{
            position: "absolute",
            left: 540 - 160,
            top: 690 - 160,
            opacity: fo,
            filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.6))",
          }}
        >
          <line x1="36" y1="36" x2={lerp(36, 164, l1)} y2={lerp(36, 164, l1)} stroke={PALETTE.negative} strokeWidth="24" strokeLinecap="round" />
          {l2 > 0 ? (
            <line x1="164" y1="36" x2={lerp(164, 36, l2)} y2={lerp(36, 164, l2)} stroke={PALETTE.negative} strokeWidth="24" strokeLinecap="round" />
          ) : null}
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

// ========================================================================= s9 — ★ PAYOFF: 384.400 km / 30 Terras
const S9Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const sp = clamp(track("space.scale", gFrame, 0), 0, 1);
  const chain = clamp(track("earthChain.count", gFrame, 0), 0, 1);
  const shown = Math.round(chain * 30);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: sp }}>
      {/* Rótulos Terra e Lua */}
      <WorldLabel pose={pose} point={[0, -2.7, 0]} text={"TERRA\n12.742 km"} appear={sp} offset={[-230, -10]} accent="#38bdf8" size={25} />
      <WorldLabel pose={pose} point={[0, 5.7, 0]} text={"LUA\n3.475 km"} appear={sp} offset={[-220, 8]} accent="#fff3b0" size={25} />

      {/* Lupa circular ampliando a Lua real em escala (senão fica só ~9 px!) */}
      <div
        style={{
          position: "absolute",
          right: 112,
          top: 438,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          scale: String(lerp(0.6, 1, sp)),
        }}
      >
        <div
          style={{
            width: 146,
            height: 146,
            borderRadius: 73,
            background: "radial-gradient(circle, #0e1c36 0%, #050b18 100%)",
            border: "5px solid #fff3b0",
            boxShadow: "0 14px 32px rgba(0,0,0,0.55), 0 0 22px rgba(255,243,176,0.28)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="96" height="96" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="38" fill="#f4f1de" stroke="#d5cfb8" strokeWidth="3" />
            <circle cx="36" cy="38" r="8" fill="#c9c3a9" />
            <circle cx="62" cy="46" r="6" fill="#beb89d" />
            <circle cx="48" cy="66" r="7" fill="#c4bea4" />
            <circle cx="58" cy="28" r="4" fill="#d1cbb3" />
          </svg>
        </div>
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 19, color: "#fff3b0", background: "rgba(5,11,24,0.85)", padding: "4px 12px", borderRadius: 999 }}>
          ZOOM LUA (0,27×)
        </span>
      </div>

      {/* Contador dinâmico das 30 mini-Terras na lateral direita */}
      {chain > 0.01 ? (
        <div
          style={{
            position: "absolute",
            right: 98,
            top: 790,
            padding: "20px 26px",
            borderRadius: 28,
            background: "rgba(7, 17, 36, 0.9)",
            border: "4px solid #3be37d",
            boxShadow: "0 14px 30px rgba(0,0,0,0.5)",
            textAlign: "center",
          }}
        >
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1, color: "#3be37d" }}>
            {shown}×
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 21, color: "#ffffff", marginTop: 6 }}>
            DIÂMETROS
            <br />
            DA TERRA
          </div>
        </div>
      ) : null}

      {/* Cota de distância na lateral esquerda */}
      <div
        style={{
          position: "absolute",
          left: 98,
          top: 820,
          padding: "16px 22px",
          borderRadius: 24,
          background: "rgba(7, 17, 36, 0.88)",
          border: "3px solid #4fdcff",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, color: "#4fdcff" }}>~384.400 km</div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 19, color: "#cbd5e1", marginTop: 2 }}>distância média</div>
      </div>

      <Chip text="ESCALA PROPORCIONAL" accent={PALETTE.positive} style={{ right: SAFE.side, top: 1272, fontSize: 19 }} />
    </AbsoluteFill>
  );
};

// ========================================================================= s10 — Raios paralelos + lupa 0,0015°
const S10Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const mag = clamp(track("magnifier.open", gFrame, 0), 0, 1.15);
  const rp = clamp(track("rayParallel.draw", gFrame, 0), 0, 1);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <WorldLabel
        pose={pose}
        point={[0, 0.25, 3.5]}
        text="10 km (esquemático)"
        appear={rp * (1 - progress(loc, scene.durationInFrames - 14, scene.durationInFrames))}
        offset={[0, 76]}
        accent="#f8c815"
        size={25}
      />

      {mag > 0.01 ? (
        <div
          style={{
            position: "absolute",
            right: 98,
            top: 470,
            scale: String(mag),
            opacity: clamp(mag * 1.4, 0, 1),
            padding: "20px 26px",
            borderRadius: 30,
            background: "rgba(7, 16, 32, 0.94)",
            border: "5px solid #4fdcff",
            boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            width: 310,
          }}
        >
          <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 18, color: "#93e9ff", letterSpacing: 0.8 }}>
            ZOOM NO ÂNGULO
          </span>
          <svg width="240" height="72" viewBox="0 0 240 72">
            <line x1="20" y1="54" x2="220" y2="36" stroke="#4fdcff" strokeWidth="6" strokeLinecap="round" />
            <line x1="20" y1="54" x2="220" y2="41" stroke="#3be37d" strokeWidth="5" strokeLinecap="round" />
            <circle cx="20" cy="54" r="6" fill="#ffffff" />
            <path d="M 155 42 A 136 136 0 0 1 155 46" fill="none" stroke="#f8c815" strokeWidth="4" />
          </svg>
          <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#3be37d", lineHeight: 1 }}>
            Δθ ≈ 0,0015°
          </div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 18, color: "#cbd5e1", textAlign: "center" }}>
            ~350× menor que a Lua (0,52°)
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ========================================================================= s11 — Tela dividida 3D (2× ThreeCanvas 532×1920!)
const FixedCam: React.FC<{ pose: CameraPose }> = ({ pose }) => {
  usePose(pose);
  return null;
};

const LEFT_POSE: CameraPose = { position: [0.0, 18.5, 19.5], target: [0, 0.3, 2.3], fov: CAMERA.fov };
const RIGHT_POSE: CameraPose = { position: [0.0, 5.4, 29.0], target: [0, 3.1, -2.5], fov: CAMERA.fov };

const S11Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const open = clamp(track("split.open", gFrame, 0), 0, 1);
  const rawCarX = track("split.carX", gFrame, -3.5);
  // Mapeia [-3.5, +3.5] para [-1.55, +1.55] para o carro inteiro ficar sempre dentro dos painéis 532×1920!
  const carX = (rawCarX / 3.5) * 1.55;
  const focus = clamp(track("split.focus", gFrame, 0), 0, 1);
  if (open <= 0.01) return null;

  const panelW = 532;
  const panelH = 1920;
  const leftSlide = lerp(-panelW, 0, open);
  const rightSlide = lerp(panelW, 0, open);

  // Ângulo real do poste (0, 1.4) para o carro (carX, 3.2)
  const postDeg = (Math.atan2(carX, 1.8) * 180) / Math.PI;
  const leftDim = lerp(1, 0.78, focus);
  const rightDim = lerp(0.82, 1, focus);

  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      {/* PAINEL ESQUERDO: POSTE PERTO (ângulo muda rápido!) */}
      <div
        style={{
          position: "absolute",
          left: leftSlide,
          top: 0,
          width: panelW,
          height: panelH,
          overflow: "hidden",
          background: "linear-gradient(180deg, #0b162a 0%, #162a4b 55%, #203a63 100%)",
          filter: `brightness(${leftDim})`,
        }}
      >
        <ThreeCanvas width={panelW} height={panelH} gl={{ antialias: true }} flat camera={{ fov: CAMERA.fov, near: 0.25, far: 120 }}>
          <FixedCam pose={LEFT_POSE} />
          <Lighting />
          <PedestalAndRoad showRoad />
          <LampPostModel position={[0, 0.11, 1.4]} hero highlight={1} />
          <CarModel position={[carX, 0.045, 3.2]} scale={0.78} wheelSpin={rawCarX * 4} />
          <RayBeam from={[carX, 0.85, 3.2]} to={[0, 1.15, 1.4]} draw={1} color={PALETTE.rayPost} radius={0.075} />
          <AngleSectorXZ center={[0, 0.17, 1.4]} radius={1.68} startDeg={-90} sweepDeg={postDeg} color={PALETTE.rayPost} opacity={0.5} />
        </ThreeCanvas>
        <Chip
          text={`POSTE · 10 m\nΔθ = ${Math.round(Math.abs(postDeg))}°`}
          accent={PALETTE.negative}
          style={{ left: "50%", top: 1170, translate: "-50% 0", whiteSpace: "pre", textAlign: "center", fontSize: 26 }}
        />
      </div>

      {/* PAINEL DIREITO: LUA LONGE (ângulo fixo e paralelo!) */}
      <div
        style={{
          position: "absolute",
          right: -rightSlide,
          top: 0,
          width: panelW,
          height: panelH,
          overflow: "hidden",
          background: "linear-gradient(180deg, #050d1e 0%, #0d2142 55%, #16325c 100%)",
          filter: `brightness(${rightDim})`,
        }}
      >
        <ThreeCanvas width={panelW} height={panelH} gl={{ antialias: true }} flat camera={{ fov: CAMERA.fov, near: 0.25, far: 140 }}>
          <FixedCam pose={RIGHT_POSE} />
          <Lighting />
          <StarField3D frame={gFrame} boost={0.85} />
          <PedestalAndRoad showRoad />
          <MoonModel position={[0, 5.5, -16]} radius={1.45} glowBoost={1.2} />
          <CarModel position={[carX, 0.045, 3.2]} scale={0.78} wheelSpin={rawCarX * 4} />
          <RayBeam from={[carX, 0.85, 3.2]} to={[carX * 0.94, 5.2, -14.5]} draw={1} color={PALETTE.rayMoon} radius={0.08} />
        </ThreeCanvas>
        <Chip
          text={"LUA · 384.400 km\nΔθ ≈ 0,000°"}
          accent={PALETTE.positive}
          style={{ left: "50%", top: 1170, translate: "-50% 0", whiteSpace: "pre", textAlign: "center", fontSize: 26 }}
        />
      </div>

      {/* Divisória branca central de 16 px */}
      <div
        style={{
          position: "absolute",
          left: 532,
          top: 0,
          width: 16,
          height: panelH,
          background: "#ffffff",
          opacity: open,
          boxShadow: "0 0 24px rgba(0,0,0,0.65)",
        }}
      />
    </AbsoluteFill>
  );
};

// ========================================================================= s12 & s13 — Atalho do cérebro / Referencial
const BrainCard: React.FC<{ opacity: number; mode: "question" | "answer" }> = ({ opacity, mode }) => {
  if (opacity <= 0.01) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 430,
        translate: "-50% 0",
        opacity,
        scale: String(lerp(0.82, 1, opacity)),
        padding: "16px 28px",
        borderRadius: 28,
        background: "rgba(8, 17, 34, 0.9)",
        border: `4px solid ${mode === "answer" ? PALETTE.positive : PALETTE.warning}`,
        display: "flex",
        alignItems: "center",
        gap: 20,
        boxShadow: "0 14px 30px rgba(0,0,0,0.48)",
      }}
    >
      {/* Olho SVG */}
      <svg width="64" height="46" viewBox="0 0 80 54">
        <path d="M6 27 Q40 -4 74 27 Q40 58 6 27 Z" fill="#e2f1ff" stroke="#4fdcff" strokeWidth="5" />
        <circle cx="40" cy="27" r="13" fill="#1d6fe5" />
        <circle cx="40" cy="27" r="6" fill="#0b101b" />
        <circle cx="44" cy="23" r="3" fill="#ffffff" />
      </svg>
      <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 28, color: "#f8c815" }}>→</span>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 24, color: "#ffffff" }}>
          {mode === "answer" ? "MESMO ÂNGULO NA RETINA" : "ÂNGULO FIXO + RUA CORRENDO"}
        </span>
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 19, color: mode === "answer" ? "#86efac" : "#fde68a" }}>
          {mode === "answer" ? "Cérebro assume: “anda junto”" : "Como o cérebro interpreta?"}
        </span>
      </div>
    </div>
  );
};

const S12Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const twinX = track("carTwin.x", gFrame, -5);
  const twinS = track("carTwin.scale", gFrame, 0);
  const brainOp = clamp(track("brainCue.opacity", gFrame, 0), 0, 1);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <WorldLabel pose={pose} point={[twinX, 1.25, 2.52]} text="MESMA VELOCIDADE" appear={twinS * progress(loc, 90, 118)} offset={[0, -88]} accent={PALETTE.carTwin} size={24} />
      <BrainCard opacity={brainOp} mode="question" />
    </AbsoluteFill>
  );
};

const S13Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const brainOp = clamp(track("brainCue.opacity", gFrame, 0), 0, 1);
  const ray = clamp(track("rayMoon.draw", gFrame, 0), 0, 1);
  const fo = 1 - progress(loc, scene.durationInFrames - 18, scene.durationInFrames);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <BrainCard opacity={brainOp} mode="answer" />
      <WorldLabel pose={pose} point={[0, 1.2, 2.52]} text="CARRO: ANDA JUNTO" appear={ray * fo} offset={[-165, -75]} accent={PALETTE.carTwin} size={23} />
      <WorldLabel pose={pose} point={[0, 5.2, -13]} text="LUA: MUITO LONGE" appear={ray * fo} offset={[155, 42]} accent={PALETTE.rayMoon} size={23} />
    </AbsoluteFill>
  );
};

// ========================================================================= s14 — Prova prática: curva 90°
const S14Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const pose = cameraPoseAt(gFrame);
  const ang = track("arcCurve.angle", gFrame, 0);
  const op = clamp(track("windowFrame.opacity", gFrame, 0), 0, 1);
  const mode = clamp(track("windowFrame.mode", gFrame, 0), 0, 1);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {ang > 6 ? (
        <WorldLabel
          pose={pose}
          point={[5.4, 0.3, 2.3]}
          text={`CURVA ${Math.round(ang)}°`}
          appear={clamp(ang / 20, 0, 1) * (1 - progress(loc, scene.durationInFrames - 22, scene.durationInFrames))}
          offset={[90, 72]}
          accent={PALETTE.rayCurve}
          size={28}
        />
      ) : null}

      {op > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 455,
            translate: "-50% 0",
            opacity: op,
            width: 780,
            padding: "18px 24px",
            borderRadius: 30,
            background: "rgba(8, 16, 30, 0.93)",
            border: "4px solid #3be37d",
            boxShadow: "0 18px 40px rgba(0,0,0,0.58)",
          }}
        >
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div
              style={{
                flex: 1,
                height: 118,
                borderRadius: 18,
                background: "#0d1f3c",
                border: `3px solid ${mode < 0.5 ? "#f8c815" : "rgba(255,255,255,0.22)"}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 18, color: "#cbd5e1", position: "absolute", bottom: 8 }}>
                JANELA LATERAL
              </span>
            </div>
            <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 34, color: "#3be37d" }}>→</span>
            <div
              style={{
                flex: 1,
                height: 118,
                borderRadius: 18,
                background: "#0d1f3c",
                border: `3px solid ${mode >= 0.5 ? "#3be37d" : "rgba(255,255,255,0.22)"}`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 18, color: "#86efac", position: "absolute", bottom: 8 }}>
                PARA-BRISA
              </span>
            </div>
          </div>
          {/* Bolinha da Lua saltando suavemente da janela lateral para o para-brisa */}
          <div
            style={{
              position: "absolute",
              top: 38,
              left: lerp(175, 575, mode),
              width: 52,
              height: 52,
              borderRadius: 26,
              background: "#f4f1de",
              border: "3px solid #fff8dc",
              boxShadow: "0 0 22px rgba(255,243,176,0.85)",
            }}
          />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ========================================================================= s15 — Rotação da Terra (~6 h)
const S15Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const sp = clamp(track("space.scale", gFrame, 0), 0, 1);
  const tr = clamp(track("rotationTrail.draw", gFrame, 0), 0, 1);
  const hours = (tr * 6).toFixed(1).replace(".", ",");
  const handDeg = tr * 180;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: sp }}>
      {/* Relógio time-lapse */}
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          top: 445,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 22px",
          borderRadius: 999,
          background: "rgba(8, 17, 34, 0.9)",
          border: "3px solid #f8c815",
        }}
      >
        <svg width="38" height="38" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="17" fill="none" stroke="#f8c815" strokeWidth="3.5" />
          <line x1="20" y1="20" x2="20" y2="9" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${handDeg} 20 20)`} />
          <circle cx="20" cy="20" r="2.8" fill="#f8c815" />
        </svg>
        <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: 24, color: "#ffffff" }}>
          TIME-LAPSE · +{hours} h
        </span>
      </div>

      <Chip text="LUA NO CÉU ~14,5°/h" accent="#fff3b0" style={{ right: SAFE.side, top: 455, fontSize: 22 }} />
      <Chip text="TERRA GIRA ~15°/h" accent="#4fdcff" style={{ left: "50%", top: 1245, translate: "-50% 0", fontSize: 24 }} />
    </AbsoluteFill>
  );
};

// ========================================================================= s16 — Fechamento (sistema completo)
const S16Overlay: React.FC<SceneProps> = ({ scene }) => {
  const loc = useCurrentFrame();
  const gFrame = scene.startFrame + loc;
  const labels = clamp(track("final.labels", gFrame, 0), 0, 1);
  if (labels <= 0.01) return null;

  const items = [
    { text: "POSTE · 45°", accent: PALETTE.rayPost },
    { text: "CASA · ~5,7°", accent: PALETTE.rayHouse },
    { text: "LUA · ~0,0015°", accent: PALETTE.rayMoon },
    { text: "~384.400 km", accent: PALETTE.positive },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          right: SAFE.side,
          top: 1185,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 14,
        }}
      >
        {items.map((it, i) => {
          const p = clamp(labels * 4 - i * 0.65, 0, 1);
          return (
            <div
              key={it.text}
              style={{
                padding: "10px 22px",
                borderRadius: 999,
                background: "rgba(8, 17, 34, 0.9)",
                border: `3px solid ${it.accent}`,
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: 24,
                color: "#ffffff",
                opacity: p,
                scale: String(lerp(0.75, 1, p)),
                boxShadow: "0 10px 22px rgba(0,0,0,0.42)",
              }}
            >
              {it.text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const SCENE_MODULES: Record<string, SceneModule> = {
  s1: { Overlay: S1Overlay },
  s2: {},
  s3: { Overlay: S3Overlay },
  s4: { Overlay: S4Overlay },
  s5: { Overlay: S5Overlay },
  s6: { Overlay: S6Overlay },
  s7: { Overlay: S7Overlay },
  s8: { Overlay: S8Overlay },
  s9: { Overlay: S9Overlay },
  s10: { Overlay: S10Overlay },
  s11: { Overlay: S11Overlay },
  s12: { Overlay: S12Overlay },
  s13: { Overlay: S13Overlay },
  s14: { Overlay: S14Overlay },
  s15: { Overlay: S15Overlay },
  s16: { Overlay: S16Overlay },
};
