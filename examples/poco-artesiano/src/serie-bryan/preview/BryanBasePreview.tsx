// ————— BRYAN BASE PREVIEW — Etapa 4: imagens de pré-visualização p/ APROVAÇÃO —————
// Shots: turnaround (5), expressões (4), rig (4), quarto (3), Bryan no cenário (2).
// Uso: npx remotion still BryanBasePreview out/<nome>.png --props='{"shot":"turn-front"}' ...
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill } from "remotion";
import { useThree } from "@react-three/fiber";
import React from "react";
import { BryanModel } from "../model/bryan-model";
import type { BryanPose } from "../model/bryan-model";
import { Room, Curtain, Window } from "../scene/room";
import { LightsScene } from "../scene/lights";
import { EXPRESSIONS } from "../expressions/expressions";
import { staticView, POSE_TURNA, POSE_T, POSE_CORTINA } from "../rig/rig";
import { P_STAND, EX_NEUTRO } from "../../ep01-3d/poses";
import type { BryanView } from "../../ep01-3d/bryan";

type Cam = { pos: [number, number, number]; target: [number, number, number]; fov: number };

type ShotDef = {
  env: "studio" | "room";
  cam: Cam;
  bg: string;
  view?: BryanView;          // undefined = só cenário (sem Bryan)
  gripR?: number;
  curtainLen?: number;       // room: 1 = janela aberta
};

const TPOSE_VIEW = staticView(POSE_T);
const TURNA_VIEW = staticView(POSE_TURNA);
const closeup: Cam = { pos: [0, 1.6, 0.85], target: [0, 1.57, 0], fov: 33 };
const fullbody: Cam = { pos: [0, 0.98, 2.6], target: [0, 0.93, 0], fov: 45 };

export const SHOTS: Record<string, ShotDef> = {
  // ——— turnaround: mesmo modelo girando sob luz fixa ———
  "turn-front": { env: "studio", cam: fullbody, bg: "#0d1119", view: TURNA_VIEW },
  "turn-left": { env: "studio", cam: fullbody, bg: "#0d1119", view: staticView(POSE_TURNA, [0, 0.875, 0], -Math.PI / 2) },
  "turn-right": { env: "studio", cam: fullbody, bg: "#0d1119", view: staticView(POSE_TURNA, [0, 0.875, 0], Math.PI / 2) },
  "turn-back": { env: "studio", cam: fullbody, bg: "#0d1119", view: staticView(POSE_TURNA, [0, 0.875, 0], Math.PI) },
  "turn-34": { env: "studio", cam: fullbody, bg: "#0d1119", view: staticView(POSE_TURNA, [0, 0.875, 0], -0.6) },
  // ——— expressões (closeup de rosto) ———
  "expr-neutro": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView(EXPRESSIONS.neutro) },
  "expr-sono": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView(EXPRESSIONS.sono) },
  "expr-bocejo": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView(EXPRESSIONS.bocejo) },
  "expr-preocupado": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView(EXPRESSIONS.preocupado) },
  // ——— rig: T-pose + canais faciais ———
  "rig-tpose": { env: "studio", cam: { pos: [0, 1.0, 4.0], target: [0, 0.95, 0], fov: 70 }, bg: "#0d1119", view: TPOSE_VIEW },
  "rig-boca": {
    env: "studio",
    cam: { pos: [0, 1.45, 1.5], target: [0, 1.5, 0], fov: 36 },
    bg: "#0d1119",
    view: staticView(EXPRESSIONS.bocejo),
  },
  "rig-piscada": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView({ ...P_STAND, ...EX_NEUTRO, lidL: 1, lidR: 1 } as BryanPose) },
  "rig-olhos": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView({ ...P_STAND, ...EX_NEUTRO, eyeYaw: 0.24, eyePitch: -0.08 } as BryanPose) },
  // ——— quarto3D ———
  "room-cama": { env: "room", bg: "#0b111c", curtainLen: 1, cam: { pos: [-0.5, 1.4, 2.1], target: [-1.7, 0.75, 0.3], fov: 50 } },
  "room-janela": { env: "room", bg: "#0b111c", curtainLen: 1, cam: { pos: [1.1, 1.5, 2.05], target: [2.45, 1.4, 0.4], fov: 50 } },
  "room-amplo": { env: "room", bg: "#0b111c", curtainLen: 1, cam: { pos: [1.6, 1.85, 1.9], target: [-1.4, 0.85, -0.2], fov: 60 } },
  // ——— Bryan no cenário ———
  "cena-cama": {
    env: "room",
    bg: "#0b111c",
    curtainLen: 1,
    cam: { pos: [-0.1, 1.45, 1.95], target: [-1.35, 1.0, 0.35], fov: 55 },
    view: staticView({ ...P_STAND, ...EX_NEUTRO } as BryanPose, [-1.25, 0.95, 0.35], 0.45),
  },
  "cena-cortina": {
    env: "room",
    bg: "#0b111c",
    curtainLen: 1,
    gripR: 1,
    cam: { pos: [0.6, 1.5, 1.95], target: [2.2, 1.4, 0.55], fov: 50 },
    view: staticView(POSE_CORTINA, [1.7, 0.875, 0.8], 1.25),
  },
  // ——— REVISÃO ARTISUAL — novas prévias obrigatórias (não reutiliza as antigas) ———
  "rev-front": { env: "studio", cam: fullbody, bg: "#0d1119", view: staticView(POSE_TURNA) },
  "rev-profile": { env: "studio", cam: fullbody, bg: "#0d1119", view: staticView(POSE_TURNA, [0, 0.875, 0], -Math.PI / 2) },
  "rev-back": { env: "studio", cam: fullbody, bg: "#0d1119", view: staticView(POSE_TURNA, [0, 0.875, 0], Math.PI) },
  "rev-34": { env: "studio", cam: fullbody, bg: "#0d1119", view: staticView(POSE_TURNA, [0, 0.875, 0], -0.6) },
  "rev-expr-neutro": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView(EXPRESSIONS.neutro) },
  "rev-expr-cansada": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView(EXPRESSIONS.sono) },
  "rev-expr-bocejo": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView(EXPRESSIONS.bocejo) },
  "rev-expr-preocupado": { env: "studio", cam: closeup, bg: "#0d1119", view: staticView(EXPRESSIONS.preocupado) },
    "rev-quarto": {
    env: "room",
    bg: "#0b111c",
    curtainLen: 1,
    cam: { pos: [-1.6, 1.65, 1.85], target: [2.45, 1.18, 0.05], fov: 68 },
  },
  "rev-bryan-quarto": {
    env: "room",
    bg: "#0b111c",
    curtainLen: 1,
    cam: { pos: [0.35, 1.5, 1.62], target: [-1.0, 1.02, 0.35], fov: 56 },
    view: staticView({ ...P_STAND, ...EX_NEUTRO } as BryanPose, [-1.05, 0.875, 0.5], 0.45),
  },
  "rev-bryan-cortina": {
    env: "room",
    bg: "#0b111c",
    curtainLen: 1,
    gripR: 1,
    cam: { pos: [0.6, 1.5, 1.95], target: [2.2, 1.4, 0.55], fov: 50 },
    view: staticView(POSE_CORTINA, [1.7, 0.875, 0.8], 1.25),
  },
};

const CameraRig: React.FC<{ pos: [number, number, number]; target: [number, number, number] }> = ({ pos, target }) => {
  const camera = useThree((s) => s.camera);
  React.useLayoutEffect(() => {
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
  });
  return null;
};

const Studio: React.FC = () => (
  <>
    <hemisphereLight args={["#3a4a6b", "#33281d", 0.7]} />
    <ambientLight intensity={0.28} color="#46577d" />
    <directionalLight position={[2.4, 3.6, 2.8]} intensity={1.5} color="#cfe0ff" castShadow shadow-mapSize={[1024, 1024]} />
    <directionalLight position={[-2.6, 2.4, -2.2]} intensity={0.65} color="#ff9d5c" />
    <directionalLight position={[0, 1.4, 3.4]} intensity={0.35} color="#8fa9d6" />
    {/* ciclorama cilíndrico: fundo consistente em todos os ângulos do turnaround */}
    <mesh position={[0, 1.5, 0]}>
      <cylinderGeometry args={[6.5, 6.5, 8, 32, 1, true]} />
      <meshStandardMaterial color="#151c2a" roughness={1} side={2} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[6.4, 48]} />
      <meshStandardMaterial color="#1b2333" roughness={1} />
    </mesh>
  </>
);

export const BryanBasePreview: React.FC<{ shot?: string }> = ({ shot = "turn-front" }) => {
  const def = SHOTS[shot] ?? SHOTS["turn-front"];
  return (
    <AbsoluteFill style={{ backgroundColor: def.bg }}>
      <ThreeCanvas
        width={1080}
        height={1920}
        shadows
        flat
        camera={{ fov: def.cam.fov, near: 0.05, far: 60, position: def.cam.pos }}
        style={{ backgroundColor: def.bg }}
      >
        {def.env === "studio" ? <Studio /> : (
          <>
            <fogExp2 attach="fog" args={["#131b2a", 0.035]} />
            <LightsScene />
            <Room />
            <Window />
            <Curtain lenVar={def.curtainLen ?? 1} />
          </>
        )}
        {def.view ? <BryanModel view={def.view} gripL={0} gripR={def.gripR ?? 0} hairJiggle={0} /> : null}
        <CameraRig pos={def.cam.pos} target={def.cam.target} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
