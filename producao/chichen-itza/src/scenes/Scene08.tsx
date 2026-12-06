import { project, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";

// Cena 8 · fecho: em "Ela aguentou mil anos" um halo quente sobre a pirâmide (projetado no centro dela).
export const FechoScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, frame } = useSceneClock(scene);
    const glow = clamp(track("final.glow", frame, 0), 0, 1);
    const mid = project([0, 14, 0], pose);
    if (glow <= 0.002 || !mid.visible) return null;
    return <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse 60% 50% at ${mid.x}px ${mid.y}px, rgba(255,214,120,${0.3 * glow}) 0%, rgba(255,214,120,0) 70%)` }} />;
  },
};
