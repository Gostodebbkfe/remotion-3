// Matemática da animação — IK de 2 ossos (pernas/braços), interpolação e easing.
// Tudo determinístico por frame (sem estado externo), adequado ao render do Remotion.

export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smoothstep = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

// Interpolação com easing entre dois frames.
export const rangeT = (f: number, a: number, b: number): number => smoothstep((f - a) / (b - a));

// Resultado do IK de 2 ossos em plano sagital.
// alvo é dado no espaço do osso raiz: {fwd = frente (+z), up = altura (+y)}.
// A cadeia parte apontando para -y (para baixo). Retorna rotações em radianos.
export type IkResult = { root: number; mid: number };

export const ik2 = (
  l1: number,
  l2: number,
  fwd: number,
  up: number,
  kneeForward: boolean
): IkResult => {
  // Distância até o alvo (com folga numérica para não esticar por completo).
  const maxReach = (l1 + l2) * 0.999;
  const minReach = Math.abs(l1 - l2) + 1e-4;
  const d = clamp(Math.hypot(fwd, up), minReach, maxReach);
  // Ângulo da direção alvo em relação à cadeia estendida (-y).
  const dirAng = Math.atan2(fwd, -up); // 0 = para baixo; positivo = para frente
  // Lei dos cossenos: ângulo entre (raiz→alvo) e (osso1).
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const a = Math.acos(cosA);
  // Lei dos cossenos no joelho: ângulo interno; flexão = π - interno.
  const cosK = clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1);
  const flex = Math.PI - Math.acos(cosK);
  // Cadeia aponta -y; rotação.x negativa move para +z (frente).
  const root = kneeForward ? -(dirAng + a) : -(dirAng - a);
  const mid = kneeForward ? flex : -flex;
  return { root, mid };
};

// Ponto no arco de balanço: do anterior ao próximo plant, com elevação.
export const swingArc = (t: number, lift: number): number => Math.sin(Math.PI * clamp(t, 0, 1)) * lift;

export type Vec3 = [number, number, number];

export const v3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];

export const len = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);

export const norm = (a: Vec3): Vec3 => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

// Yaw (rotação em y) para o corpo olhar na direção dada no plano xz.
export const yawTo = (dir: Vec3): number => Math.atan2(dir[0], dir[2]);
