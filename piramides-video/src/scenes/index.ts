import { sec } from "../timeline";
import { gancho } from "./1-gancho";
import { pedreira } from "./2-pedreira";
import { barco } from "./3-barco";
import { areia } from "./4-areia";
import { rampas } from "./5-rampas";
import { assentamento } from "./6-assentamento";
import { final } from "./7-final";
import type { SceneDef } from "./types";

export const SCENES: SceneDef[] = [gancho, pedreira, barco, areia, rampas, assentamento, final];

/** Cena ativa no quadro e o tempo local (s) dentro dela. */
export function sceneAt(frame: number): { scene: SceneDef; local: number } {
  const t = frame / 24;
  const scene = SCENES.find((s) => t >= s.from && t < s.to) ?? SCENES[SCENES.length - 1];
  return { scene, local: t - scene.from };
}

export const CUT_FRAMES = SCENES.slice(1).map((s) => sec(s.from));
