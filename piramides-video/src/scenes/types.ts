import type React from "react";
import type { CamKey } from "../three/CameraRig";
import type { BadgeDef } from "../overlay/Badge";
import type { CaptionDef } from "../overlay/Caption";

export type StageProps = { t: number };

export type SceneDef = {
  id: string;
  /** Início e fim em segundos globais: [from, to). */
  from: number;
  to: number;
  sky: readonly string[];
  /** Quadros-chave da câmera, em segundos locais da cena. */
  camera: CamKey[];
  Stage: React.FC<StageProps>;
  captions: CaptionDef[];
  badges: BadgeDef[];
  note?: string;
};
