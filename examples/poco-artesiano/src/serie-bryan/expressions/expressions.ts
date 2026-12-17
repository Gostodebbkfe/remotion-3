// ————— EXPRESSIONS (Etapa 1): neutro · sono/cansaço · bocejo · preocupado —————
// Expressão = Pose facial completa sobre a base de pé + olhar (eyeYaw/eyePitch).
import { P_STAND, EX_NEUTRO, EX_CANSADO, EX_PREOCUPADO } from "../../ep01-3d/poses";
import type { BryanPose } from "../model/bryan-model";

export type ExprId = "neutro" | "sono" | "bocejo" | "preocupado";

export const EXPRESSIONS: Record<ExprId, BryanPose> = {
  neutro: { ...P_STAND, ...EX_NEUTRO, eyeYaw: 0, eyePitch: 0 },
  sono: { ...P_STAND, ...EX_CANSADO, eyeYaw: 0, eyePitch: 0.05 },
  // bocejo: boca máxima + pálpebras semicerradas + sobrancelhas erguidas
  bocejo: {
    ...P_STAND,
    ...EX_NEUTRO,
    mouthOpen: 1,
    mouthWide: 0.3,
    lidL: 0.85,
    lidR: 0.85,
    browInner: 0.35,
    browOuter: 0.2,
    eyeWide: -0.05,
    headPitch: -0.08,
    eyeYaw: 0,
    eyePitch: -0.05,
  },
  // olhar desviado ao canto + sobrancelhas internas erguidas = preocupação
  preocupado: { ...P_STAND, ...EX_PREOCUPADO, eyeYaw: 0.2, eyePitch: 0.04 },
};

export const EXPRESSION_LABELS: Record<ExprId, string> = {
  neutro: "Neutro",
  sono: "Sono / cansaço",
  bocejo: "Bocejo",
  preocupado: "Preocupado",
};
