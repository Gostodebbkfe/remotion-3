import { Euler, Matrix4, Quaternion, Vector3 } from "three";
import { ik2, rangeT, smoothstep, Vec3 } from "../ep01-3d/math";
import type { BryanView, FootState } from "../ep01-3d/bryan";
import { DIM } from "../ep01-3d/bryan";
import { curtainEdgeZ, curtainLenAt } from "../ep01-3d/bedroom";
import { lerpPose, P_LIE, P_PULL, P_REACH, P_SIT, P_STAND, Pose } from "../ep01-3d/poses";

// ————— Linha do tempo do teste (450 f @ 30 fps = 15 s, silencioso) —————
// 0–50 sono · 50–85 acorda (bocejo) · 85–120 senta na beira · 120–155 levanta ·
// 155–265 caminha até a janela · 265–300 alcance+agarra · 300–360 puxa cortina ·
// 360–450 olha para fora (cansado → preocupado)
export const TEST_FRAMES = 450;
const F_WAKE = 50;
const F_SIT = 85;
const F_SIT_END = 120;
const F_STAND_END = 155;
const F_WALK_END = 265;
const F_REACH_END = 300;
const F_PULL_END = 360;
void F_WAKE;
void F_SIT_END;

// Interpolador por quadros (piecewise-linear com suavização)
const kf = (f: number, keys: [number, number][]): number => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, av] = keys[i];
    const [b, bv] = keys[i + 1];
    if (f <= b) {
      const t = rangeT(f, a, b);
      return av + (bv - av) * smoothstep(t);
    }
  }
  return keys[keys.length - 1][1];
};

// ————— Cinemática de transporte (raiz) —————
const SLEEP_POS: Vec3 = [-1.78, 0.64, 0.3];
const SLEEP_PITCH = -0.52;
const PATH_A: Vec3 = [-1.05, 0.95, 0.55];
const PATH_B: Vec3 = [1.95, 0.95, 0.85];
const PULL_Z = 0.62; // deslocamento do quadril durante o puxão (acompanha a mão)
const SIT_POS: Vec3 = [-1.12, 0.6, 0.55];
const STEP = 0.6;
const TSTEP = 2 * STEP; // ciclo próprio (1,20 m)
const DUTY = 0.6;
const LIFT = 0.09;

const pdx = PATH_B[0] - PATH_A[0];
const pdz = PATH_B[2] - PATH_A[2];
const WALK_D = Math.hypot(pdx, pdz);
const dirX = pdx / WALK_D;
const dirZ = pdz / WALK_D;
const PATH_YAW = Math.atan2(dirX, dirZ); // personagem olha para +Z local → yaw
const RIGHT_X = -dirZ; // lado direito = forward × up (plano xz)
const RIGHT_Z = dirX;
const WALK_SPEED_OK = WALK_D / ((F_WALK_END - F_STAND_END) / 30);

// Distância percorrida com easing nas pontas (os PISOS ficam fixos no mundo — zero deslize)
const walkD = (f: number): number => {
  if (f <= F_STAND_END) return 0;
  if (f >= F_WALK_END) return WALK_D;
  return WALK_D * smoothstep(rangeT(f, F_STAND_END, F_WALK_END));
};

const standL: Vec3 = [PATH_A[0] - RIGHT_X * 0.1, 0.075, PATH_A[2] - RIGHT_Z * 0.1];
const standR: Vec3 = [PATH_A[0] + RIGHT_X * 0.1, 0.075, PATH_A[2] + RIGHT_Z * 0.1];

// Pés da cama (sono)
const bedL: Vec3 = [SLEEP_POS[0] + 0.09, 0.655, 1.05];
const bedR: Vec3 = [SLEEP_POS[0] - 0.09, 0.655, 1.02];

// Ciclo de passos: R planta em k·1,20 · L planta em 0,60+k·1,20 (L inicia com passo à frente)
type Gait = FootState;
const gaitFoot = (f: number, leg: "L" | "R"): Gait => {
  const d = walkD(f);
  const moving = f > F_STAND_END && f < F_WALK_END;
  const first = leg === "L" ? STEP : 0;
  const plant = (k: number): Vec3 => [
    PATH_A[0] + dirX * (first + k * TSTEP) + (leg === "L" ? -RIGHT_X : RIGHT_X) * 0.1,
    0.075,
    PATH_A[2] + dirZ * (first + k * TSTEP) + (leg === "L" ? -RIGHT_Z : RIGHT_Z) * 0.1,
  ];

  // Antes do 1º plantio do L: ele sai da posição em pé (passo inicial mais comprido)
  if (leg === "L" && d < first) {
    const t = smoothstep(rangeT(d, 0, first));
    const p0 = plant(-1); // = standL (k=-1 ⇒ first - TSTEP... ajustado abaixo)
    const start = standL;
    const target = plant(0);
    void p0;
    const roll = moving ? -0.15 + 0.5 * t : 0;
    return {
      target: [
        start[0] + (target[0] - start[0]) * t,
        0.075 + (moving ? LIFT * Math.sin(Math.PI * t) : 0),
        start[2] + (target[2] - start[2]) * t,
      ],
      roll,
    };
  }

  // Qual o plantio corrente (o último ≤ d)
  const k = Math.floor((d - first) / TSTEP);
  const pK = plant(k);
  const stanceEnd = first + k * TSTEP + DUTY * TSTEP;
  if (d < stanceEnd) {
    // contato: posição FIXA no mundo → velocidade do pé = 0 (garantia estrutural)
    const s = rangeT(d, first + k * TSTEP, stanceEnd);
    const rollWalk = -0.15 + 0.5 * smoothstep(Math.min(1, s * 1.15));
    const rolling = f > F_STAND_END && f < F_WALK_END;
    return { target: pK, roll: rolling ? rollWalk : 0 };
  }
  // balanço: suave entre plantios, com elevação
  const swingT = rangeT(d, stanceEnd, first + (k + 1) * TSTEP);
  const pNext = plant(k + 1);
  const t = smoothstep(swingT);
  const roll = 0.35 - 0.5 * t;
  return {
    target: [
      pK[0] + (pNext[0] - pK[0]) * t,
      0.075 + LIFT * Math.sin(Math.PI * swingT),
      pK[2] + (pNext[2] - pK[2]) * t,
    ],
    roll,
  };
};

// Raiz (quadril) por quadro
const rootAt = (f: number): { pos: Vec3; yaw: number; pitch: number } => {
  // Sono (com respiração)
  if (f < F_SIT) {
    const br = Math.sin((f / 36) * Math.PI * 2);
    return {
      pos: [SLEEP_POS[0], SLEEP_POS[1] + 0.006 * br, SLEEP_POS[2]],
      yaw: 0,
      pitch: SLEEP_PITCH + 0.012 * br,
    };
  }
  // Sentar
  if (f < F_SIT_END) {
    const t = smoothstep(rangeT(f, F_SIT, F_SIT_END));
    // v2: micro-assentamento ao chegar na cama (peso do corpo)
    const settle = Math.exp(-(f - F_SIT) / 9) * Math.sin((f - F_SIT) * 0.55) * 0.01;
    return {
      pos: [
        SLEEP_POS[0] + (SIT_POS[0] - SLEEP_POS[0]) * t,
        SLEEP_POS[1] + (SIT_POS[1] - SLEEP_POS[1]) * t + 0.01 * Math.sin(Math.PI * t) + (f > F_SIT ? settle : 0),
        SLEEP_POS[2] + (SIT_POS[2] - SLEEP_POS[2]) * t,
      ],
      yaw: PATH_YAW * t,
      pitch: SLEEP_PITCH + (0.1 - SLEEP_PITCH) * t,
    };
  }
  // Levantar
  if (f < F_STAND_END) {
    const t = smoothstep(rangeT(f, F_SIT_END, F_STAND_END));
    // v2: leve oscilação de equilíbrio ao subir (peso/contato)
    const wob = Math.sin(Math.PI * rangeT(f, F_SIT_END + 6, F_STAND_END)) * 0.035;
    return {
      pos: [
        SIT_POS[0] + (PATH_A[0] - SIT_POS[0]) * t,
        SIT_POS[1] + (PATH_A[1] - SIT_POS[1]) * t,
        SIT_POS[2] + (PATH_A[2] - SIT_POS[2]) * t,
      ],
      yaw: PATH_YAW,
      pitch: 0.1 + (0.015 - 0.1) * t + wob,
    };
  }
  // Caminhar / ficar parado
  const d = walkD(f);
  const swayAmp = 0.02 * (f < F_WALK_END ? 1 : Math.max(0, 1 - rangeT(f, F_WALK_END, F_WALK_END + 15)));
  const sway = swayAmp * Math.cos((2 * Math.PI * d) / TSTEP);
  const bob = f < F_WALK_END ? 0.016 * (0.5 - 0.5 * Math.cos((2 * Math.PI * d) / STEP)) : 0;
  const px = PATH_A[0] + dirX * d + RIGHT_X * sway;
  let pz = PATH_A[2] + dirZ * d + RIGHT_Z * sway;
  // puxão: o quadril acompanha a mão para trás (norte) mantendo o braço alcançável
  if (f >= F_REACH_END) {
    pz += (PULL_Z - PATH_B[2]) * smoothstep(rangeT(f, F_REACH_END, F_PULL_END));
  }
  let pitch = 0.015;
  // v2: inclinação com peso na caminhada
  const leanW = smoothstep(rangeT(f, F_STAND_END + 3, F_STAND_END + 22)) *
    (1 - smoothstep(rangeT(f, F_WALK_END - 6, F_WALK_END + 14)));
  pitch += 0.05 * leanW;
  // v2: inclinação ao alcançar/puxar a cortina + endireita depois do puxão
  if (f >= F_WALK_END - 5) {
    const reachLean = smoothstep(rangeT(f, F_WALK_END - 5, F_REACH_END - 8));
    const pull = pullAmount(f);
    pitch += 0.075 * reachLean * (1 - 0.5 * pull);
    if (f >= F_PULL_END - 24) {
      pitch -= 0.1 * smoothstep(rangeT(f, F_PULL_END - 24, F_PULL_END + 10));
    }
  }
  return {
    pos: [px, PATH_A[1] + bob, pz],
    yaw: PATH_YAW,
    pitch,
  };
};

// ————— Pose base por quadro —————
const poseAt = (f: number): Pose => {
  // Transições grossas
  let p: Pose;
  if (f < F_SIT) p = { ...P_LIE };
  else if (f < F_SIT_END) p = lerpPose(P_LIE, P_SIT, smoothstep(rangeT(f, F_SIT, F_SIT_END)));
  else if (f < F_STAND_END) p = lerpPose(P_SIT, P_STAND, smoothstep(rangeT(f, F_SIT_END, F_STAND_END)));
  else if (f < F_WALK_END) p = { ...P_STAND };
  else if (f < F_REACH_END) p = lerpPose(P_STAND, P_REACH, smoothstep(rangeT(f, F_WALK_END, F_REACH_END)));
  else if (f < F_PULL_END) p = lerpPose(P_REACH, P_PULL, smoothstep(rangeT(f, F_REACH_END, F_PULL_END)));
  else p = { ...P_PULL };

  // —— v2: alongar ao acordar (estiramento junto do bocejo) ——
  const stretch = smoothstep(rangeT(f, 53, 66)) * (1 - smoothstep(rangeT(f, 70, 84)));
  if (f > 50 && stretch > 0) {
    p.shL = [p.shL[0] + (2.5 - p.shL[0]) * stretch, p.shL[1], p.shL[2]];
    p.shR = [p.shR[0] + (-2.5 - p.shR[0]) * stretch, p.shR[1], p.shR[2]];
    p.elL = p.elL * (1 - stretch * 0.85);
    p.elR = p.elR * (1 - stretch * 0.85);
    p.spine += 0.06 * stretch;
    p.headPitch += 0.12 * stretch;
    p.wrL = [p.wrL[0], p.wrL[1], p.wrL[2] + 0.3 * stretch];
    p.wrR = [p.wrR[0], p.wrR[1], p.wrR[2] - 0.3 * stretch];
  }

  // Micro de caminhada (braços em contra-fase, coluna rotaciona, respiração)
  if (f > F_STAND_END && f < F_WALK_END + 10) {
    const d = walkD(Math.min(f, F_WALK_END));
    const fade = 1 - smoothstep(rangeT(f, F_WALK_END, F_WALK_END + 10));
    const amp = 0.3 * fade;
    const ph = (2 * Math.PI * d) / TSTEP;
    p.shL = [p.shL[0], p.shL[1] + amp * Math.cos(ph), p.shL[2]];
    p.shR = [p.shR[0], p.shR[1] + amp * Math.cos(ph + Math.PI), p.shR[2]];
    p.elL = p.elL + amp * 0.4 * (0.5 - 0.5 * Math.cos(ph));
    p.elR = p.elR + amp * 0.4 * (0.5 - 0.5 * Math.cos(ph + Math.PI));
    p.spineYaw = p.spineYaw + 0.05 * fade * Math.sin(ph);
    // v2: leve balanço da cabeça acompanhando os passos (peso/realismo)
    p.headPitch += 0.016 * fade * Math.sin(ph);
    p.headRoll += 0.02 * fade * Math.sin(ph + 0.6);
  }
  // Respiração em pé parado
  if (f >= F_WALK_END) {
    p.spine = p.spine + 0.014 * Math.sin((f / 44) * Math.PI * 2);
  }

  // —— Camadas de rosto (quadro a quadro) ——
  const lid = kf(f, [[0, 1], [54, 1], [60, 0.25], [65, 1], [70, 0.06], [85, 0.14], [203, 0.14], [207, 0.9], [211, 0.14], [383, 0.14], [387, 0.85], [391, 0.14], [450, 0.14]]);
  p.lidL = lid;
  p.lidR = lid;
  p.mouthOpen = kf(f, [[0, 0], [58, 0], [67, 0.85], [73, 0.55], [81, 0], [400, 0], [430, 0.09], [450, 0.12]]);
  p.browInner = kf(f, [[0, 0.05], [48, 0.05], [58, 0.28], [85, 0.22], [150, 0.16], [262, 0.12], [365, 0.24], [400, 0.3], [430, 0.55], [450, 0.64]]);
  p.browFurrow = kf(f, [[0, 0], [262, 0], [285, 0.16], [355, 0.12], [415, 0.3], [440, 0.42], [450, 0.46]]);
  p.mouthFrown = kf(f, [[0, 0.06], [85, 0.15], [155, 0.12], [360, 0.15], [400, 0.2], [440, 0.48], [450, 0.52]]);
  p.eyeWide = kf(f, [[0, 0], [365, -0.06], [405, -0.06], [440, 0.22], [450, 0.24]]);
  p.headYaw = kf(f, [[0, 0], [262, 0], [288, -0.16], [350, -0.1], [392, 0.02], [450, 0]]);
  // v2: olhar para cima, para fora da janela, com preocupação
  p.headPitch = kf(f, [[0, 0], [262, 0], [295, -0.06], [360, -0.04], [400, -0.09], [450, -0.13]]);
  p.mouthWide = 0.05;
  return p;
};

// ————— Braço direito: IK até a cortina (contato mão–objeto real) —————
const gripCurl = (f: number): number => kf(f, [[0, 0], [289, 0], [299, 1], [450, 1]]);
const pullAmount = (f: number): number => {
  if (f <= F_REACH_END) return 0;
  if (f >= F_PULL_END) return 1;
  return smoothstep(rangeT(f, F_REACH_END, F_PULL_END));
};

// Orientação DESEJADA da mão no MUNDO durante a preensão:
//  dedos → +X (leste, atravessam a borda da cortina), palma → −Z (norte, para dentro do tecido),
//  largura da mão → −Y (dedos index/polegar embaixo, mindinho em cima — agarrada vertical).
//  O curl dos dedos (para +Z local = norte) ENROLA a borda entre dedos e polegar.
// Base ORTONORMAL (agarrada na borda vertical da cortina):
//  dedos → SUDESTE (visíveis para a câmera do sul), palma → NORDESTE (sobre o
//  tecido), curvatura para nordeste ENTERRA a ponta dos dedos no puxão.
const D45 = Math.SQRT1_2;
const GRIP_BASIS = (() => {
  const m = new Matrix4().makeBasis(
    new Vector3(0, -1, 0),                        // X local (polegar embaixo)
    new Vector3(-D45, 0, -D45),                   // Y local (−dedos = sudeste)
    new Vector3(D45, 0, -D45),                    // Z local (palma = nordeste)
  );
  return new Quaternion().setFromRotationMatrix(m);
})();

const applyReachIK = (p: Pose, f: number, rootPos: Vec3, yaw: number, pitch: number): void => {
  if (f < F_WALK_END - 5) return;
  const pull = pullAmount(f);
  const lenVar = curtainLenAt(pull);
  const edge = curtainEdgeZ(lenVar);
  const gripW = new Vector3(2.38, 1.34, edge); // borda livre da cortina (painel em x≈2,37)
  const wristW = gripW.clone().add(new Vector3(-0.09, -0.03, -0.02));

  // ombro no mundo (mesmos offsets do modelo)
  const qRoot = new Quaternion().setFromEuler(new Euler(pitch, yaw, 0, "YXZ"));
  const qSpine = new Quaternion().setFromEuler(new Euler(p.spine, p.spineYaw, p.spineRoll));
  const shLocal = new Vector3(-DIM.shoulderX, DIM.shoulderY, 0);
  const shWorld = shLocal
    .clone()
    .applyQuaternion(qSpine)
    .add(new Vector3(0, DIM.spineY, 0))
    .applyQuaternion(qRoot)
    .add(new Vector3(rootPos[0], rootPos[1], rootPos[2]));

  // descanso: braço pendurado levemente à frente
  const restW = shWorld.clone().add(new Vector3(0.03, -(DIM.upper + DIM.fore) * 0.97, 0.05));
  const reachT = smoothstep(rangeT(f, F_WALK_END, F_REACH_END - 2));
  const target = restW.clone().lerp(wristW, reachT);

  // resolve no quadro da coluna
  const qFrame = qRoot.clone().multiply(qSpine);
  const t = target.sub(shWorld).applyQuaternion(qFrame.clone().invert());
  const ik = ik2(DIM.upper, DIM.fore, t.z, t.y, false);
  const abd = Math.max(-1.2, Math.min(1.2, Math.atan2(t.x, Math.max(0.02, -t.y))));
  const w = reachT;
  p.shR = [p.shR[0] + (abd - p.shR[0]) * w, p.shR[1] + (ik.root - p.shR[1]) * w, p.shR[2] + (0.15 - p.shR[2]) * w];
  p.elR = p.elR + (ik.mid - p.elR) * w;

  // ——— punho: orientação da mão COMPENSADA em tempo real ———
  // A mão é travada no mundo (GRIP_BASIS) enquanto o braço/IK se movem:
  // a preensão não gira nem se solta durante o puxão.
  const qForeTorso = new Quaternion()
    .setFromEuler(new Euler(0, 0, p.shR[0]))
    .multiply(new Quaternion().setFromEuler(new Euler(p.shR[1], 0, 0)))
    .multiply(new Quaternion().setFromEuler(new Euler(p.elR, 0, 0)));
  const qForeWorld = qFrame.clone().multiply(qForeTorso);
  const qGripWrist = qForeWorld.clone().invert().multiply(GRIP_BASIS);
  // transição suave: repouso → preensão no mesmo janela do reachT
  const qRest = new Quaternion().setFromEuler(new Euler(p.wrR[0], p.wrR[1], p.wrR[2]));
  const qFinal = qRest.clone().slerp(qGripWrist, w);
  const eul = new Euler().setFromQuaternion(qFinal, "XYZ");
  p.wrR = [eul.x, eul.y, eul.z];
};

// ————— Câmera —————
type Shot = { pos: Vec3; tgt: Vec3 };
const CAM_KEYS: [number, Shot][] = [
  [0, { pos: [-0.62, 1.16, 1.42], tgt: [-1.7, 1.02, 0.24] }],
  [85, { pos: [-0.55, 1.22, 1.48], tgt: [-1.55, 1.06, 0.34] }],
  [120, { pos: [-0.15, 1.32, 1.9], tgt: [-1.1, 1.0, 0.55] }],
  [140, { pos: [0.1, 1.45, 2.1], tgt: [-1.0, 0.85, 0.55] }],
];
// Puxão: perfil sul → mão na cortina + janela (contexto do contato)
const K4: Shot = { pos: [1.7, 1.42, 2.12], tgt: [2.2, 1.34, 0.85] };
// Plano final: rosto 3/4 iluminado pela janela (expressão cansado→preocupado)
const K5: Shot = { pos: [2.3, 1.55, 1.4], tgt: [2.0, 1.62, 0.6] };

const lerpShot = (a: Shot, b: Shot, t: number): Shot => ({
  pos: [a.pos[0] + (b.pos[0] - a.pos[0]) * t, a.pos[1] + (b.pos[1] - a.pos[1]) * t, a.pos[2] + (b.pos[2] - a.pos[2]) * t],
  tgt: [a.tgt[0] + (b.tgt[0] - a.tgt[0]) * t, a.tgt[1] + (b.tgt[1] - a.tgt[1]) * t, a.tgt[2] + (b.tgt[2] - a.tgt[2]) * t],
});

const camAt = (f: number, body: Vec3): Shot => {
  // Perseguição sudoeste em 3/4, altura quase no nível do olhar (corpo inteiro)
  const follow = (): Shot => {
    const pos: Vec3 = [body[0] - 1.9, body[1] + 0.5, body[2] + 1.5];
    pos[0] = Math.max(pos[0], -2.4);
    pos[2] = Math.min(pos[2], 2.1);
    return { pos, tgt: [body[0], 1.0, body[2]] };
  };
  const keys = CAM_KEYS;
  if (f <= 140) {
    if (f <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (f <= keys[i + 1][0]) {
        return lerpShot(keys[i][1], keys[i + 1][1], smoothstep(rangeT(f, keys[i][0], keys[i + 1][0])));
      }
    }
  }
  if (f <= 175) return lerpShot(keys[3][1], follow(), smoothstep(rangeT(f, 140, 175)));
  if (f <= F_WALK_END) return follow();
  if (f <= 305) return lerpShot(follow(), K4, smoothstep(rangeT(f, F_WALK_END, 305)));
  return lerpShot(K4, K5, smoothstep(rangeT(f, 305, 445)));
};

// ————— Avaliador completo —————
export type ViewModel = BryanView & {
  gripL: number;
  gripR: number;
  hairJiggle: number;
  curtainLen: number;
  camPos: Vec3;
  camTarget: Vec3;
};

export const computeView = (f: number): ViewModel => {
  const frame = Math.max(0, Math.min(TEST_FRAMES - 1, Math.round(f)));
  const root = rootAt(frame);
  const pose = poseAt(frame);
  // v2: balanço do cabelo — passos, reação ao puxão e vida sutil
  const leanW2 =
    smoothstep(rangeT(frame, 158, 180)) * (1 - smoothstep(rangeT(frame, 255, 272)));
  const pullShake =
    frame > 300
      ? Math.sin((frame - 300) * 0.55) * 0.04 * Math.max(0, 1 - (frame - 300) / 50)
      : 0;
  const hairJiggle =
    Math.sin(frame * 0.72) * 0.03 * leanW2 +
    pullShake +
    Math.sin(frame * 0.31) * 0.008;

  // Pés: sono → transição → ciclo de passagem plantada no mundo
  let footL: FootState;
  let footR: FootState;
  if (frame < F_SIT) {
    footL = { target: bedL, roll: 0.08 };
    footR = { target: bedR, roll: 0.1 };
  } else if (frame < F_SIT_END) {
    const t = smoothstep(rangeT(frame, F_SIT, F_SIT_END));
    const lift = 0.05 * Math.sin(Math.PI * t);
    footL = {
      target: [bedL[0] + (standL[0] - bedL[0]) * t, bedL[1] + (standL[1] - bedL[1]) * t + lift, bedL[2] + (standL[2] - bedL[2]) * t],
      roll: 0.08 * (1 - t),
    };
    footR = {
      target: [bedR[0] + (standR[0] - bedR[0]) * t, bedR[1] + (standR[1] - bedR[1]) * t + lift, bedR[2] + (standR[2] - bedR[2]) * t],
      roll: 0.1 * (1 - t),
    };
  } else {
    footL = gaitFoot(frame, "L");
    footR = gaitFoot(frame, "R");
  }

  applyReachIK(pose, frame, root.pos, root.yaw, root.pitch);
  const grip = gripCurl(frame);
  const pull = pullAmount(frame);
  const cam = camAt(frame, root.pos);

  return {
    rootPos: root.pos,
    rootYaw: root.yaw,
    rootPitch: root.pitch,
    pose,
    footL,
    footR,
    gripL: 0,
    gripR: grip,
    hairJiggle,
    curtainLen: curtainLenAt(pull),
    camPos: cam.pos,
    camTarget: cam.tgt,
  };
};

export const WALK_SPEED = WALK_SPEED_OK;
void F_WAKE;
