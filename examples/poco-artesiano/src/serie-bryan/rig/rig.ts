// ————— RIG · poses estáticas de referência e utilitários (Etapa 2) —————
// O rig real = Pose (ep01-3d/poses.ts) → IK de pernas/pés (bryan-model) +
// IK do braço (solveArm) + grip (GRIP_BASIS) + face canais. Este módulo fixa
// poses-base usadas nos previews de validação (turnaround, T-pose, alcance).
import { P_STAND, P_REACH } from "../../ep01-3d/poses";
import type { Pose } from "../../ep01-3d/poses";
import type { BryanView, FootState } from "../../ep01-3d/bryan";

export const FOOT_STAND_L: FootState = { target: [0.095, 0.075, -0.04], roll: 0 };
export const FOOT_STAND_R: FootState = { target: [-0.085, 0.075, 0.02], roll: 0 };

/** Pé no chão, olhos frontais — base do turnaround. */
// rootPos y = 0.875 = altura do quadril de pé NOVA (proporções cartoon:
// pernas curtas DIM local thigh0.40+shin0.395). y=0 explodiria as pernas.
export const staticView = (pose: Pose, rootPos: [number, number, number] = [0, 0.875, 0], rootYaw = 0): BryanView => ({
  rootPos,
  rootYaw,
  rootPitch: 0,
  pose,
  footL: FOOT_STAND_L,
  footR: FOOT_STAND_R,
});

/** Turnaround: de pé, braços caídos naturalmente (ombros levemente abertos). */
export const POSE_TURNA: Pose = { ...P_STAND };

/** T-pose de rigging: braços horizontais (sentidos confirmados no preview). */
export const POSE_T: Pose = {
  ...P_STAND,
  shL: [1.5, -0.05, 0],
  elL: -0.05,
  wrL: [0, 0, 0],
  shR: [-1.5, 0.05, 0],
  elR: -0.05,
  wrR: [0, 0, 0],
};

/** Alcance de janela (pose provada na v4) para a cena com cortina. */
export const POSE_CORTINA: Pose = { ...P_REACH };
