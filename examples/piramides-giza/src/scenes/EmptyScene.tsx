import type { SceneProps } from "./types";

/** Cenas cuja informação vem só dos badges e da legenda não têm camada 2D própria. */
export const EmptyScene: React.FC<SceneProps> = () => null;
