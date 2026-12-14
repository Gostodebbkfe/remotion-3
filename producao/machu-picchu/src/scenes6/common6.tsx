import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { PerspectiveCamera, Vector3 } from "three";
import { CAMERA, SKY } from "../theme";
import { clamp, rand } from "../utils/animation";
import { WIDTH, HEIGHT, wordLocal, type VoKey } from "../utils/timing";
import { scenes6, track6, type ScenePlan } from "../data/scenesV6";
import { cameraPoseAt6 } from "../utils/camera6";
import { SsaaCanvas } from "../components/SsaaCanvas";
import { usePose } from "../components/CameraController";
import type { Vec3 } from "../utils/animation";

// Núcleo v6 das camadas de cena: relógio com pose DO SET (cameraPoseAt6), projeção de pontos do
// set para pixels, céu/efeitos DOM dirigidos pelas trilhas v6 e o canvas por cena com crossfade.

/** Tudo que uma camada de cena precisa: frame global, limites, pose do set e frame global de cada palavra. */
export const useSceneClock6 = (scene: ScenePlan) => {
  const local = useCurrentFrame(); // LOCAL ao <Sequence> da cena
  const frame = scene.startFrame + local;
  const pose = cameraPoseAt6(frame);
  const start = scene.startFrame;
  const end = scene.startFrame + scene.durationInFrames;
  const key = scene.voKey as VoKey;
  /** Frame GLOBAL em que a palavra `i` da fala desta cena começa. */
  const at = (i: number) => start + wordLocal(key, Math.floor(i));
  /** Frame global interpolado entre as palavras i e i+1 (para momentos entre palavras). */

  /** 0→1 entrando em `from` (frame global), saindo em `to`. */
  const vis = (from: number, to = end, fadeIn = 8, fadeOut = 10) => Math.min(1, Math.max(0, (frame - from) / fadeIn)) * Math.min(1, Math.max(0, (to - frame) / fadeOut));
  return { frame, local, pose, start, end, at, vis };
};

/** Projeta um ponto do SET para pixels da tela com a pose do set. */
const scratch = new PerspectiveCamera();
const v = new Vector3();
export const project6 = (pose: { position: Vec3; target: Vec3; fov: number }, point: Vec3) => {
  scratch.fov = pose.fov;
  scratch.aspect = WIDTH / HEIGHT;
  scratch.near = CAMERA.near;
  scratch.far = CAMERA.far;
  scratch.position.set(...pose.position);
  scratch.lookAt(...pose.target);
  scratch.updateProjectionMatrix();
  scratch.updateMatrixWorld(true);
  v.set(...point).project(scratch);
  return { x: (v.x * 0.5 + 0.5) * WIDTH, y: (-v.y * 0.5 + 0.5) * HEIGHT, visible: v.z < 1 };
};

/** Câmera do canvas v6 (dentro do <Sequence> da cena: useCurrentFrame é LOCAL, some o startFrame). */
export const SceneCamera6: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  // o set vive FADE6 quadros ALEM do corte (tail do crossfade): nesse rabo a câmera SEGURA a
  // última pose da própria cena (antes consultava o trilho da cena seguinte = teleport no corte)
  const sc = scenes6[i];
  // no 1º frame de um render por faixa (chunks), useCurrentFrame pode vir GLOBAL antes do
  // contexto do Sequence assentar: detecta (valor > dur+FADE só acontece nesse caso) e converte
  const local = frame > sc.durationInFrames + FADE6 ? frame - sc.startFrame : frame;
  const global = Math.min(sc.startFrame + local, sc.startFrame + sc.durationInFrames - 1);
  usePose(cameraPoseAt6(global));
  return null;
};

/** Luz do dia (estática — o vídeo inteiro é diurno; a tempestade só escurece o céu DOM). */
export const Lighting6: React.FC = () => (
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

export const FADE6 = 12;

/** Canvas 3D de UMA cena (set fechado) com crossfade nas bordas. Montado no <Sequence> da cena. */
export const SceneSet6: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
  const local = useCurrentFrame();
  // entrada em fade-in sobre o set anterior (que permanece opaco por baixo até ser coberto):
  // nunca existe quadro com os dois sets transparentes (nada de "flash de céu" no corte)
  const op = interpolate(local, [0, FADE6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: i === 0 ? 1 : op }}>
      <SsaaCanvas>
        <SceneCamera6 i={i} />
        <Lighting6 />
        {children}
      </SsaaCanvas>
    </AbsoluteFill>
  );
};

/** HUD da cena: durante o rabo do crossfade some em fade (sem pop de badges no corte). */
export const HudTail6: React.FC<{ tail: number; dur: number; children: React.ReactNode }> = ({ tail, dur, children }) => {
  const local = useCurrentFrame();
  const op = tail > 0 ? 1 - clamp((local - dur) / tail, 0, 1) : 1;
  return <AbsoluteFill style={{ opacity: op, pointerEvents: "none" }}>{children}</AbsoluteFill>;
};

/** Céu (DOM, atrás dos canvases): dia claro; escurece com a trilha storm (set 7). */
export const Background6: React.FC = () => {
  const frame = useCurrentFrame(); // global (montado fora dos Sequences)
  const storm = clamp(track6("storm", frame, 0), 0, 1);
  const cols = SKY.surface.map((c, j) => mix(c, SKY.storm[j], storm));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${cols[0]} 0%, ${cols[1]} 52%, ${cols[2]} 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 46%, rgba(255,255,255,0.10) 0%, rgba(0,0,0,0) 55%, rgba(4,10,22,0.22) 100%)" }} />
      {/* nuvens lentas em DOM: detalhe de céu em todas as cenas; escurecem com a tempestade */}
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

const mix = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((c, i) => Math.round(c + (pb[i] - c) * t)).join(",")})`;
};

/** Chuva + clarão do set (DOM, dentro do <Sequence> da cena — trilhas v6 em frame global). */
export const SceneWeather6: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const { frame, vis } = useSceneClock6(scene);
  const storm = clamp(track6("storm", frame, 0), 0, 1);
  const flash = clamp(track6("quake.flash", frame, 0), 0, 1);
  const rain = Math.min(1, storm * 1.2) * vis(scene.startFrame + 4, scene.startFrame + scene.durationInFrames - 4, 10, 10);
  const drops = rain > 0.02 ? Array.from({ length: 130 }, (_, i) => {
    const x = rand(`vx${i}`) * 1140 - 30;
    const speed = 10 + rand(`vv${i}`) * 7; // < 1/10 do comprimento por frame: chuva não estroba
    const len = 190 + rand(`vl${i}`) * 130; // fiapos longos cobrem as lacunas → véu contínuo
    const y = ((rand(`vy${i}`) * 2100 + frame * speed) % 2100) - 170;
    return { x, y, len, o: 0.09 + rand(`vo${i}`) * 0.13 }; // opacidade baixa: pixel coberto/descoberto quase não muda
  }) : [];
  return (
    <>
      {/* bancos de névoa da floresta de nuvem envolvendo as cristas (referência fotográfica v6.5) */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {[0, 1, 2].map((i) => {
          const tops = [720, 970, 300];
          const ws = [980, 1240, 760];
          const hs = [130, 180, 96];
          const ops = [0.16, 0.22, 0.2];
          const x = ((frame * (0.16 + i * 0.06) + i * 820) % 1900) - 420;
          return <div key={i} style={{ position: "absolute", left: x, top: tops[i], width: ws[i], height: hs[i], background: "rgba(238,242,246,0.9)", opacity: ops[i] + storm * 0.14, borderRadius: "50%", filter: "blur(34px)" }} />;
        })}
      </AbsoluteFill>
      {drops.length ? (
        <AbsoluteFill style={{ pointerEvents: "none", opacity: rain * 0.75 }}>
          {drops.map((d, i) => (
            <div key={i} style={{ position: "absolute", left: d.x, top: d.y, width: 3, height: d.len, background: `rgba(220,235,250,${d.o})`, borderRadius: 2, rotate: "-14deg", filter: "blur(1px)" }} />
          ))}
        </AbsoluteFill>
      ) : null}
      {rain > 0.02 ? <AbsoluteFill style={{ pointerEvents: "none", background: "rgba(52,62,78,0.26)", opacity: rain }} /> : null}
      {flash > 0.01 ? <AbsoluteFill style={{ pointerEvents: "none", background: "#fff1dc", opacity: flash * 0.5 }} /> : null}
    </>
  );
};

/** Fade final ao preto (trilha "fade" do plano, no fim do set 8). */
export const FadeOut6: React.FC = () => {
  const frame = useCurrentFrame();
  const fade = track6("fade", frame, 0);
  if (fade <= 0.001) return null;
  return <AbsoluteFill style={{ background: "#0a0604", opacity: Math.min(1, fade * 1.15) }} />;
};

/** Grade de cor quente (mesma receita do v5). */
export const Grade6: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 130% 95% at 50% 44%, rgba(0,0,0,0) 52%, rgba(24,16,8,0.34) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(255,186,105,0.12) 0%, rgba(0,0,0,0) 34%, rgba(26,44,84,0.12) 100%)", mixBlendMode: "soft-light" }} />
  </AbsoluteFill>
);

