// common8.tsx — núcleo v8: canvas 1×+MSAA por cena, céu com clima por cena (amanhecer →
// tempestade → dourado), sol em disco, névoa SEM chuva/clarão, grade e fade reaproveitados.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { clamp } from "../utils/animation";
import { DURATION } from "../utils/timing";
import { scenes8, type ScenePlan8 } from "../data/scenesV8";
import { cameraPoseAt8 } from "../utils/camera8";
import { SsaaCanvas } from "../components/SsaaCanvas";
import { usePose } from "../components/CameraController";
import { track8 } from "../data/scenesV8";

export const Lighting8: React.FC = () => (
  <>
    <ambientLight intensity={0.5} />
    <hemisphereLight args={["#eaf1fb", "#6f7a52", 0.55]} />
    <directionalLight
      position={[80, 110, 70]} intensity={2.05} color="#ffdf9e" castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-46} shadow-camera-right={46} shadow-camera-top={46} shadow-camera-bottom={-46}
      shadow-camera-near={10} shadow-camera-far={400} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={4}
    />
    <directionalLight position={[-70, 40, -50]} intensity={0.6} color="#d6e6ff" />
  </>
);

export const SceneCamera8: React.FC<{ i: number }> = ({ i }) => {
  const sc = scenes8[i];
  const local = useCurrentFrame();
  const global = Math.min(sc.startFrame + local, sc.startFrame + sc.durationInFrames - 1);
  usePose(cameraPoseAt8(global));
  return null;
};

/** Céu opaco por cena (gradiente+sol+nuvens) DENTRO do wrapper de fade: o crossfade de
 * opacidade vira mistura exata quadro-a-quadro (canvas 3D tem alpha; sem isto o canvas de
 * baixo apareceria nas regiões transparentes e "poparia" no unmount). */
export const SceneBackdrop8: React.FC<{ i: number; g: number }> = ({ i, g }) => {
  const cols = MOODS[i];
  const storm = i === 6 ? 1 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${cols[0]} 0%, ${cols[1]} 52%, ${cols[2]} 100%)` }} />
      {SUN[i] ? (
        <div style={{ position: "absolute", left: i === 7 ? 640 : 120, top: 210, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,246,214,0.95) 0%, rgba(255,238,180,0.55) 42%, rgba(255,238,180,0) 70%)", pointerEvents: "none" }} />
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 46%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 55%, rgba(4,10,22,0.22) 100%)" }} />
      {[0, 1, 2].map((k) => {
        const x = ((g * (0.4 + k * 0.1) + k * 520) % 1560) - 260;
        return (
          <div
            key={k}
            style={{ position: "absolute", left: x, top: 120 + k * 150, width: 320 + k * 90, height: 74 + k * 16, background: storm ? "rgba(150,158,168,0.9)" : "rgba(255,255,255,0.9)", opacity: 0.4 - k * 0.09, borderRadius: "50%", filter: "blur(24px)", pointerEvents: "none" }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const SceneSet8: React.FC<{ i: number; op: number; g: number; children: React.ReactNode }> = ({ i, op, g, children }) => {
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <SceneBackdrop8 i={i} g={g} />
      <SsaaCanvas>
        <SceneCamera8 i={i} />
        <Lighting8 />
        {children}
      </SsaaCanvas>
    </AbsoluteFill>
  );
};

const MOODS: [string, string, string][] = [
  ["#f6c98f", "#dfe7ea", "#7d9464"],
  ["#bfe0f2", "#e8f1f6", "#8aa36b"],
  ["#a8d4ee", "#dcebf4", "#86a267"],
  ["#9cc4de", "#cfe0ea", "#7c8f60"],
  ["#f2d3a0", "#e6e9e2", "#8fa06a"],
  ["#9fd0ec", "#e2f0f7", "#87a768"],
  ["#8b98a6", "#b9c2c9", "#69764f"],
  ["#f7d79a", "#efe6d2", "#8ea765"],
];
const SUN = [true, false, false, false, true, false, false, true];

export const Background8: React.FC = () => {
  const frame = useCurrentFrame();
  // clima global: cena atual (crossfade simples por corte)
  let i = 0;
  for (let k = 0; k < scenes8.length; k++) if (frame >= scenes8[k].startFrame) i = k;
  const storm = i === 6 ? 1 : 0;
  const cols = MOODS[i];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${cols[0]} 0%, ${cols[1]} 52%, ${cols[2]} 100%)` }} />
      {SUN[i] ? (
        <div style={{ position: "absolute", left: i === 7 ? 640 : 120, top: 210, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,246,214,0.95) 0%, rgba(255,238,180,0.55) 42%, rgba(255,238,180,0) 70%)", pointerEvents: "none" }} />
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 46%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 55%, rgba(4,10,22,0.22) 100%)" }} />
      {[0, 1, 2].map((k) => {
        const x = ((frame * (0.4 + k * 0.1) + k * 520) % 1560) - 260;
        return (
          <div
            key={k}
            style={{ position: "absolute", left: x, top: 120 + k * 150, width: 320 + k * 90, height: 74 + k * 16, background: storm ? "rgba(150,158,168,0.9)" : "rgba(255,255,255,0.9)", opacity: (0.4 - k * 0.09), borderRadius: "50%", filter: "blur(24px)", pointerEvents: "none" }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Névoa de floresta de nuvem + véu de tempestade na cena 7. Sem chuva, sem clarão. */
export const Weather8: React.FC<{ scene: ScenePlan8 }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const storm = scene.id === "silencio" ? 1 : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 1].map((k) => {
        const x = ((frame * (0.14 + k * 0.05) + k * 820) % 1900) - 420;
        return <div key={k} style={{ position: "absolute", left: x, top: 760 + k * 260, width: 1100, height: 150, background: "rgba(238,242,246,0.9)", opacity: 0.14 + k * 0.03 + storm * 0.16, borderRadius: "50%", filter: "blur(34px)" }} />;
      })}
      {storm ? <AbsoluteFill style={{ background: "rgba(52,62,78,0.24)" }} /> : null}
    </AbsoluteFill>
  );
};

export const FadeOut8: React.FC = () => {
  const frame = useCurrentFrame();
  const t = clamp((frame - (DURATION - 30)) / 30, 0, 1);
  if (t <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#0a0604", opacity: t }} />;
};

export { track8 };
