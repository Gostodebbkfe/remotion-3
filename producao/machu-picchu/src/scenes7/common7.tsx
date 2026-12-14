// common7.tsx — núcleo v7: canvas por cena com crossfade, luz do dia, céu/névoa SEM chuva
// (regra v7: tempestade = escurecer + névoa, nunca fiapos estroboscópicos).
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CAMERA, SKY } from "../theme";
import { clamp, rand } from "../utils/animation";
import { DURATION } from "../utils/timing";
import { scenes7, track7, FADE7, type ScenePlan } from "../data/scenesV7";
import { cameraPoseAt7 } from "../utils/camera7";
import { SsaaCanvas } from "../components/SsaaCanvas";
import { usePose } from "../components/CameraController";

export const Lighting7: React.FC = () => (
  <>
    <ambientLight intensity={0.46} />
    <hemisphereLight args={["#eaf1fb", "#6f7a52", 0.56]} />
    <directionalLight
      position={[90, 120, 70]}
      intensity={2.0}
      color="#ffdf9e"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-48}
      shadow-camera-right={48}
      shadow-camera-top={48}
      shadow-camera-bottom={-48}
      shadow-camera-near={10}
      shadow-camera-far={400}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
      shadow-radius={4}
    />
    <directionalLight position={[-70, 40, -50]} intensity={0.6} color="#d6e6ff" />
    <directionalLight position={[-20, 30, -90]} intensity={0.4} color="#ffffff" />
  </>
);

/** Câmera do set i: pose v7 no frame GLOBAL da cena (clamp no fim, como na v6). */
export const SceneCamera7: React.FC<{ i: number }> = ({ i }) => {
  const sc = scenes7[i];
  const local = useCurrentFrame();
  const global = Math.min(sc.startFrame + (i === 0 ? local : local + 0), sc.startFrame + sc.durationInFrames - 1);
  usePose(cameraPoseAt7(global + (i === 0 ? 0 : FADE7 - FADE7)));
  return null;
};

export const SceneSet7: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
  const local = useCurrentFrame();
  const op = interpolate(local, [0, FADE7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: i === 0 ? 1 : op }}>
      <SsaaCanvas>
        <SceneCamera7 i={i} />
        <Lighting7 />
        {children}
      </SsaaCanvas>
    </AbsoluteFill>
  );
};

const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((c, i) => Math.round(c + (pb[i] - c) * t)).join(",")})`;
};

export const Background7: React.FC = () => {
  const frame = useCurrentFrame();
  const storm = clamp(track7("storm7", frame, 0), 0, 1);
  const cols = SKY.surface.map((c, j) => mix(c, SKY.storm[j], storm));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${cols[0]} 0%, ${cols[1]} 52%, ${cols[2]} 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 46%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 55%, rgba(4,10,22,0.22) 100%)" }} />
      {[0, 1, 2].map((i) => {
        const x = ((frame * (0.45 + i * 0.12) + i * 520) % 1560) - 260;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x, top: 110 + i * 150, width: 320 + i * 90, height: 74 + i * 16, background: "rgba(255,255,255,0.9)", opacity: (0.42 - i * 0.1) * (1 - storm * 0.85), borderRadius: "50%", filter: "blur(24px)", pointerEvents: "none" }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Névoa da floresta de nuvem + véu de tempestade. SEM chuva, SEM clarão (regra v7). */
export const Weather7: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const g = scene.startFrame + frame;
  const storm = clamp(track7("storm7", g, 0), 0, 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const tops = [720, 970, 300];
        const ws = [980, 1240, 760];
        const hs = [130, 180, 96];
        const x = ((frame * (0.16 + i * 0.06) + i * 820 + rand(`w7${i}`) * 300) % 1900) - 420;
        return <div key={i} style={{ position: "absolute", left: x, top: tops[i], width: ws[i], height: hs[i], background: "rgba(238,242,246,0.9)", opacity: 0.16 + i * 0.02 + storm * 0.2, borderRadius: "50%", filter: "blur(34px)" }} />;
      })}
      {storm > 0.02 ? <AbsoluteFill style={{ background: "rgba(52,62,78,0.26)", opacity: storm }} /> : null}
    </AbsoluteFill>
  );
};

export const Grade7: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 130% 95% at 50% 44%, rgba(0,0,0,0) 52%, rgba(24,16,8,0.34) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,186,105,0.12) 0%, rgba(0,0,0,0) 34%, rgba(26,44,84,0.12) 100%)", mixBlendMode: "soft-light" }} />
  </AbsoluteFill>
);

export const FadeOut7: React.FC = () => {
  const frame = useCurrentFrame();
  const t = clamp((frame - (DURATION - 30)) / 30, 0, 1);
  if (t <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#0a0604", opacity: t }} />;
};

export const HudTail7: React.FC<{ tail: number; dur: number; children: React.ReactNode }> = ({ tail, dur, children }) => {
  const local = useCurrentFrame();
  const op = tail > 0 ? 1 - clamp((local - dur) / tail, 0, 1) : 1;
  return <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>{children}</AbsoluteFill>;
};

export { CAMERA };
