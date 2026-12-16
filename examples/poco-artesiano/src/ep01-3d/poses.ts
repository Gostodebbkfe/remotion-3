// Poses articuladas (ângulos em radianos) e expressões faciais do Bryan.
// Canal = caminho do osso; lerpPose interpola entre poses para transições fluidas.

export type Pose = {
  // transporte/raiz
  rootY: number; // altura do quadril (transporte vertical extra)
  rootPitch: number; // inclinação do tronco no mundo (sentar/deitar)
  // coluna
  spine: number; // flexão frente (-) / trás (+)
  spineYaw: number;
  spineRoll: number;
  neck: number;
  headPitch: number;
  headYaw: number;
  headRoll: number;
  // braços (FK): ombro [abdução(-), rotação x(frente+), rotação z]
  shL: [number, number, number];
  shR: [number, number, number];
  elL: number; // cotovelo (flexão, negativa = dobra para frente)
  elR: number;
  wrL: [number, number, number];
  wrR: [number, number, number];
  // pernas usadas como sobreposição (IK é a base na caminhada)
  hipL: [number, number, number];
  hipR: [number, number, number];
  kneeL: number;
  kneeR: number;
  ankleL: [number, number, number];
  ankleR: [number, number, number];
  // face
  browInner: number; // + = interno para cima (preocupado)
  browOuter: number; // + = externo para cima (surpreso)
  browFurrow: number; // + = para baixo/frente (concentrado)
  lidL: number; // 0 = aberto, 1 = fechado
  lidR: number;
  eyeWide: number; // + = mais abertos (medo/surpresa)
  mouthFrown: number; // + = canto para baixo
  mouthOpen: number; // 0..1 abertura
  mouthWide: number; // + = mais largo
  cheek: number;
};

export const POSE_KEYS: (keyof Pose)[] = [
  "rootY", "rootPitch", "spine", "spineYaw", "spineRoll", "neck",
  "headPitch", "headYaw", "headRoll",
  "shL", "shR", "elL", "elR", "wrL", "wrR",
  "hipL", "hipR", "kneeL", "kneeR", "ankleL", "ankleR",
  "browInner", "browOuter", "browFurrow", "lidL", "lidR", "eyeWide",
  "mouthFrown", "mouthOpen", "mouthWide", "cheek",
];

const zeros = (): Pose => ({
  rootY: 0, rootPitch: 0,
  spine: 0, spineYaw: 0, spineRoll: 0,
  neck: 0, headPitch: 0, headYaw: 0, headRoll: 0,
  shL: [0, 0, 0], shR: [0, 0, 0], elL: 0, elR: 0,
  wrL: [0, 0, 0], wrR: [0, 0, 0],
  hipL: [0, 0, 0], hipR: [0, 0, 0], kneeL: 0, kneeR: 0,
  ankleL: [0, 0, 0], ankleR: [0, 0, 0],
  browInner: 0, browOuter: 0, browFurrow: 0,
  lidL: 0, lidR: 0, eyeWide: 0,
  mouthFrown: 0, mouthOpen: 0, mouthWide: 0, cheek: 0,
});

const withPose = (p: Partial<Pose>): Pose => ({ ...zeros(), ...p });

// ————— Pose base —————

// Dormindo de costas, corpo ao longo de +z (cabeça no fim sul da cama),
// respiração leve. Pés apoiados no colchão (IK para a superfície da cama).
export const P_LIE = withPose({
  rootPitch: -Math.PI / 2 + 0.06,
  spine: 0.1,
  neck: -0.12,
  headPitch: 0.1,
  headRoll: 0.12,
  shL: [0.35, 0.15, 0.32], shR: [0.3, -0.1, -0.3],
  elL: -0.5, elR: -0.55,
  hipL: [0.12, 0.06, 0.1], hipR: [0.1, -0.05, -0.1],
  kneeL: -0.35, kneeR: -0.3,
  lidL: 1, lidR: 1,
});

// Sentado na beirada da cama, olhando para a janela (+x), pés no chão.
export const P_SIT = withPose({
  rootPitch: 0.14,
  spine: 0.16,
  neck: -0.06,
  headPitch: -0.04,
  shL: [0.3, 0.5, 0.18], shR: [0.32, -0.42, -0.2],
  elL: -1.15, elR: -1.2,
  wrL: [0.2, 0, 0], wrR: [0.2, 0, 0],
  hipL: [1.35, 0.1, 0.12], hipR: [1.35, -0.08, -0.12],
  kneeL: -1.45, kneeR: -1.45,
  ankleL: [0.12, 0, 0], ankleR: [0.12, 0, 0],
  browInner: 0.18, browOuter: -0.1, lidL: 0.35, lidR: 0.35,
  mouthFrown: 0.12,
});

// De pé, idle natural (base para a caminhada — pernas viram IK por cima).
export const P_STAND = withPose({
  spine: 0.03,
  shL: [0.1, 0.06, 0.14], shR: [0.1, -0.05, -0.14],
  elL: -0.28, elR: -0.28,
  browInner: 0.1, lidL: 0.12, lidR: 0.12,
});

// Alcançando com a mão direita para a cortina (peso passa para a frente).
export const P_REACH = withPose({
  spine: 0.08, spineYaw: -0.18,
  neck: 0.05, headYaw: -0.12, headPitch: -0.05,
  shR: [1.15, -0.75, -0.55], elR: -0.35, wrR: [0, 0.2, -0.15],
  shL: [0.15, 0.1, 0.18], elL: -0.4,
  browInner: 0.05,
});

// Puxando a cortina — braço direito acompanhando a borda, tronco girando.
export const P_PULL = withPose({
  spine: 0.05, spineYaw: -0.32, spineRoll: -0.05,
  neck: 0.08, headYaw: -0.25, headPitch: -0.08,
  shR: [1.05, -0.35, -0.85], elR: -0.75, wrR: [0, 0.35, -0.1],
  shL: [0.12, 0.05, 0.15], elL: -0.35,
  browOuter: 0.12, mouthOpen: 0.06,
});

// ————— Expressões (canais faciais) —————

export const EX_CANSADO: Partial<Pose> = {
  browInner: 0.22, browOuter: -0.18, lidL: 0.4, lidR: 0.4, mouthFrown: 0.16, eyeWide: -0.08,
};

export const EX_PREOCUPADO: Partial<Pose> = {
  browInner: 0.55, browOuter: -0.12, browFurrow: 0.2, lidL: 0.12, lidR: 0.12,
  mouthFrown: 0.42, eyeWide: 0.16,
};

export const EX_NEUTRO: Partial<Pose> = {
  browInner: 0.05, lidL: 0.1, lidR: 0.1, mouthFrown: 0.05,
};

const lerpNum = (a: number, b: number, t: number): number => a + (b - a) * t;

const lerpArr = (a: number[], b: number[], t: number): number[] =>
  a.map((v, i) => lerpNum(v, b[i] ?? v, t));

// Interpola todas as chaves de Pose (arrays incluídos).
export const lerpPose = (a: Pose, b: Pose, t: number): Pose => {
  const out = zeros();
  for (const k of POSE_KEYS) {
    const av = a[k];
    const bv = b[k];
    if (typeof av === "number" && typeof bv === "number") {
      (out[k] as number) = lerpNum(av, bv, t);
    } else if (Array.isArray(av) && Array.isArray(bv)) {
      (out[k] as number[]) = lerpArr(av, bv, t);
    }
  }
  return out;
};

// Soma parcial de expressão sobre uma pose (canais faciais).
export const applyExpr = (base: Pose, ex: Partial<Pose>): Pose => ({ ...base, ...ex });
