import { ENGINE, FIRING } from "../data/scenes";

// Cinemática pura do motor boxer — só função do ângulo do virabrequim, sem estado.
//
// Eixos do mundo (espaço LOCAL do motor, que é inclinado em Z no World):
//   • virabrequim gira em torno de Z (aponta para o observador);
//   • os cilindros se estendem em ±X (bancos opostos = boxer);
//   • os dois pares ficam em planos diferentes de Z (±bankOffset), então um par fica à frente.
//
// Para o pino no ângulo a: (R·cos a, R·sen a, z). O pistão do banco B (lado +X) fica em
// x = +s(a) e o do banco A (lado −X) em x = −s(a), com s(a) = R·cos a + √(ℓ² − R²·sen²a)
// (lei dos cossenos da biela). Assim, quando um pistão do par vai para fora, o outro também —
// e o par oposto, defasado 180°, vai para o lado contrário: é o "um sobe, o outro desce".

/** Raio da manivela (curso = 2R). */
export const R = ENGINE.crankRadius;
/** Comprimento da biela entre centros. */
export const ROD = 1.45;
/** Altura do virabrequim (o motor é desenhado em torno de y = 0). */
export const CRANK_Y = 0;

/** Banco do pistão: 0/1 = A (−X), 2/3 = B (+X). */
export const bankOf = (index: 0 | 1 | 2 | 3): "A" | "B" => (index < 2 ? "A" : "B");
/** +1 para o banco B (+X), −1 para o banco A (−X). */
export const bankSign = (index: 0 | 1 | 2 | 3): 1 | -1 => (bankOf(index) === "B" ? 1 : -1);
/** Plano Z do par: pistões 0/2 no plano −bankOffset, 1/3 no plano +bankOffset. */
export const pairZ = (index: 0 | 1 | 2 | 3): number => (index === 0 || index === 2 ? -ENGINE.bankOffset : ENGINE.bankOffset);
/** O par oposto de cada pistão (mesmo pino). */
export const opposite = (index: 0 | 1 | 2 | 3): 0 | 1 | 2 | 3 => (((index + 2) % 4) as 0 | 1 | 2 | 3);

/** Fase do pino em radianos (pares opostos: 0/2 em 0°, 1/3 em 180°). */
export const pinPhase = (index: 0 | 1 | 2 | 3): number => {
  const keys = ["p1", "p2", "p3", "p4"] as const;
  return (FIRING[keys[index]] * Math.PI) / 180;
};

/** Ângulo do pino do pistão no frame. */
export const pinAngle = (theta: number, index: 0 | 1 | 2 | 3): number => theta + pinPhase(index);

/** Distância do centro do pistão ao eixo do virabrequim (sempre positiva). */
export const pistonTravel = (theta: number, index: 0 | 1 | 2 | 3): number => {
  const a = pinAngle(theta, index);
  return R * Math.cos(a) + Math.sqrt(Math.max(0.0001, ROD * ROD - (R * Math.sin(a)) ** 2));
};

/** 1 no ponto morto superior (mais longe do eixo), 0 no inferior. */
export const pistonTopness = (theta: number, index: 0 | 1 | 2 | 3): number => {
  const a = pinAngle(theta, index);
  return (Math.cos(a) + 1) / 2;
};

/** Centro do pistão no mundo (a coroa é o topo do cilindro, em ±X). */
export const pistonPosition = (theta: number, index: 0 | 1 | 2 | 3): [number, number, number] => [
  bankSign(index) * pistonTravel(theta, index),
  CRANK_Y,
  pairZ(index),
];

/** Distância do eixo ao topo do pistão (para desenhar a cota do curso). */
export const strokeAt = (theta: number, index: 0 | 1 | 2 | 3) => pistonTravel(theta, index);

/** Pino de manivela no mundo. */
export const pinPosition = (theta: number, index: 0 | 1 | 2 | 3): [number, number, number] => {
  const a = pinAngle(theta, index);
  return [R * Math.cos(a), CRANK_Y + R * Math.sin(a), pairZ(index)];
};

/** Biela: centro, comprimento e ângulo no plano XY (rotação em Z). */
export const rodPose = (theta: number, index: 0 | 1 | 2 | 3) => {
  const pin = pinPosition(theta, index);
  const piston = pistonPosition(theta, index);
  const dx = piston[0] - pin[0];
  const dy = piston[1] - pin[1];
  return {
    center: [0, 0, 0] as [number, number, number],
    midpoint: [(pin[0] + piston[0]) / 2, (pin[1] + piston[1]) / 2, pin[2]] as [number, number, number],
    length: Math.hypot(dx, dy),
    angle: Math.atan2(dy, dx),
    pin,
    piston,
  };
};
