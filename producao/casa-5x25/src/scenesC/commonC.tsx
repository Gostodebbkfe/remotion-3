// commonC.tsx — núcleo do Burj: canvas 1×+MSAA por cena, céu desértico por cena
// (amanhecer dourado → meio-dia cru → pôr do sol → noite da estreia → manhã azul),
// sol em disco, véu de areia/calor, grade e fade finais.
import { useLayoutEffect } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { clamp } from "../utils/animation";
import { DURATION } from "../utils/timing";
import { scenesC, type ScenePlanC } from "../data/scenesC";
import { cameraPoseAtC } from "../utils/cameraC";
import { SsaaCanvas } from "../components/SsaaCanvas";
import { usePose } from "../components/CameraController";

export const LightingC: React.FC<{ night?: number }> = ({ night = 0 }) => (
  <>
    <ambientLight intensity={0.52 - night * 0.07} />
    <hemisphereLight args={["#eaf1fb", "#8a7a52", 0.55 - night * 0.3]} />
    <directionalLight
      position={[80, 110, 70]} intensity={2.05 - night * 1.5} color={night ? "#7f8dc4" : "#ffdf9e"} castShadow
      shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-46} shadow-camera-right={46} shadow-camera-top={46} shadow-camera-bottom={-46}
      shadow-camera-near={10} shadow-camera-far={400} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={4}
    />
    <directionalLight position={[-70, 40, -50]} intensity={0.6 - night * 0.3} color="#d6e6ff" />
  </>
);

export const SceneCameraC: React.FC<{ i: number }> = ({ i }) => {
  const sc = scenesC[i];
  const local = useCurrentFrame();
  const global = Math.min(sc.startFrame + local, sc.startFrame + sc.durationInFrames - 1);
  usePose(cameraPoseAtC(global));
  return null;
};

const MOODS: [string, string, string][] = [
  ["#f6d7a0", "#eae4d4", "#b9b2a0"], // 1 manhã cedo na rua
  ["#cfe3ef", "#efe9d8", "#b4ad9c"], // 2 meio-dia claro
  ["#a8d4ee", "#e6ecf0", "#b0a894"], // 3 céu cru
  ["#9cc4de", "#dfe6e6", "#b0a894"], // 4 tarde
  ["#f2d3a0", "#efe4cf", "#b9b2a0"], // 5 sol baixo dourado
  ["#f0b98a", "#e8d9c2", "#a89a86"], // 6 pôr do sol
  ["#d8b28a", "#e6d4bc", "#a08f7c"], // 7 fim de tarde quente (acabamentos)
  ["#9fd0ec", "#e2f0f7", "#b4ad9c"], // 8 manhã da entrega
];
const SUN = [true, true, true, false, true, true, true, true];
const NIGHT = [0, 0, 0, 0, 0, 0, 0, 0];

export const SceneBackdropC: React.FC<{ i: number; g: number }> = ({ i, g }) => {
  const cols = MOODS[i];
  const night = NIGHT[i];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${cols[0]} 0%, ${cols[1]} 52%, ${cols[2]} 100%)` }} />
      {SUN[i] ? (
        <div style={{ position: "absolute", left: i === 5 ? 640 : 120, top: 210, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,246,214,0.95) 0%, rgba(255,238,180,0.55) 42%, rgba(255,238,180,0) 70%)", pointerEvents: "none" }} />
      ) : null}
      {night ? (
        <>
          {[...Array(26)].map((_, k) => (
            <div key={k} style={{ position: "absolute", left: (k * 137) % 1040, top: 60 + ((k * 89) % 560), width: 3, height: 3, borderRadius: "50%", background: "rgba(255,255,255,0.8)", opacity: 0.35 + ((k * 7) % 5) * 0.12, pointerEvents: "none" }} />
          ))}
        </>
      ) : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 46%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 55%, rgba(4,10,22,0.22) 100%)" }} />
      {[0, 1, 2].map((k) => {
        const x = ((g * (0.4 + k * 0.1) + k * 520) % 1560) - 260;
        return (
          <div
            key={k}
            style={{ position: "absolute", left: x, top: 120 + k * 150, width: 320 + k * 90, height: 74 + k * 16, background: night ? "rgba(40,46,70,0.9)" : "rgba(255,255,255,0.9)", opacity: 0.4 - k * 0.09, borderRadius: "50%", filter: "blur(24px)", pointerEvents: "none" }}
          />
        );
      })}
    </AbsoluteFill>
  );
};


/** Environment map IBL por cena: o vidro/metal refletem o ceu daquele horario (PMREM de um equirect procedural). */
export const EnvC: React.FC<{ i: number }> = ({ i }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    const cols = MOODS[i];
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    const gr = ctx.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, cols[0]);
    gr.addColorStop(0.48, cols[1]);
    gr.addColorStop(0.52, cols[2]);
    gr.addColorStop(1, cols[2]);
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, 256, 128);
    const sx = i === 5 ? 60 : 170;
    const rg = ctx.createRadialGradient(sx, 44, 2, sx, 44, 30);
    rg.addColorStop(0, i === 6 ? "rgba(190,205,255,0.5)" : "rgba(255,250,225,0.95)");
    rg.addColorStop(1, "rgba(255,250,225,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 256, 128);
    const tex = new THREE.Texture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    const pmrem = new THREE.PMREMGenerator(gl);
    const rt = pmrem.fromEquirectangular(tex);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.5;
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(m)) m.forEach((x) => (x.needsUpdate = true));
      else if (m) m.needsUpdate = true;
    });
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
      tex.dispose();
    };
  }, [gl, scene, i]);
  return null;
};

export const SceneSetC: React.FC<{ i: number; op: number; g: number; children: React.ReactNode }> = ({ i, op, g, children }) => {
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <SceneBackdropC i={i} g={g} />
      <SsaaCanvas>
        <SceneCameraC i={i} />
        <EnvC i={i} />
        <LightingC night={NIGHT[i]} />
        {children}
      </SsaaCanvas>
    </AbsoluteFill>
  );
};

/** Véu de calor/areia do deserto: duas faixas lentas perto do horizonte. */
export const WeatherC: React.FC<{ scene: ScenePlanC }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const night = scene.id === "estreia" ? 1 : 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 1].map((k) => {
        const x = ((frame * (0.14 + k * 0.05) + k * 820) % 1900) - 420;
        return <div key={k} style={{ position: "absolute", left: x, top: 860 + k * 240, width: 1100, height: 130, background: night ? "rgba(30,34,56,0.9)" : "rgba(240,228,200,0.9)", opacity: 0.12 + k * 0.03, borderRadius: "50%", filter: "blur(34px)" }} />;
      })}
    </AbsoluteFill>
  );
};

/** Grade de cor: leve contraste + vinheta quente. */
export const GradeC: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 90% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(30,18,4,0.16) 100%)" }} />
    <div style={{ position: "absolute", inset: 0, mixBlendMode: "soft-light", background: "linear-gradient(180deg, rgba(255,190,120,0.10) 0%, rgba(0,0,0,0) 40%, rgba(20,40,60,0.08) 100%)" }} />
  </AbsoluteFill>
);

/** Mantém badges vivos durante o tail do crossfade. */
export const HudC: React.FC<{ tail: number; dur: number; children: React.ReactNode }> = ({ tail, dur, children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ pointerEvents: "none", opacity: frame <= dur ? 1 : clamp(1 - (frame - dur) / Math.max(1, tail), 0, 1) }}>{children}</AbsoluteFill>;
};

/** Fade final para preto (0,6 s). */
export const FadeC: React.FC = () => {
  const frame = useCurrentFrame();
  const op = clamp((frame - (DURATION - 18)) / 18, 0, 1);
  return op > 0 ? <AbsoluteFill style={{ background: "#000", opacity: op, pointerEvents: "none" }} /> : null;
};
