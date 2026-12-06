import type { ScenePlan } from "../data/scenes";

/** Cada cena fornece a camada 2D (rótulos projetados, fichas, mapas, contagens). */
export type SceneProps = { scene: ScenePlan };

/**
 * O 3D inteiro vive em components/World.tsx (um canvas só, cenário persistente) e cada componente
 * lê as trilhas globais via track()/isVisible(); por isso as cenas só exportam Overlay.
 */
export type SceneModule = {
  Overlay?: React.FC<SceneProps>;
};
