import { useCurrentFrame } from "remotion";
import type { SceneLabel } from "../data/scenes";
import { EARTH, MOON, track } from "../data/scenes";
import { clamp, progress } from "../utils/animation";
import { moonPosition } from "../world/World";
import { WorldLabel } from "./WorldLabel";

// Resolve os rótulos de uma cena (frames locais) em posições do mundo e delega ao WorldLabel.
// Âncoras dinâmicas: "moon-near"/"moon-far" seguem a Lua na órbita (lado próximo/oposto à Terra).

export const SceneLabels: React.FC<{ labels: SceneLabel[]; startFrame: number }> = ({ labels, startFrame }) => {
  const local = useCurrentFrame();
  const frame = local + startFrame;
  const orbit = track("moon.orbitAngle", frame);
  const radius = track("moon.orbitRadius", frame, 2.35);
  const moon = moonPosition(orbit, radius);

  return (
    <>
      {labels.map((l, i) => {
        const disappearAt = l.disappearAt ?? Number.POSITIVE_INFINITY;
        if (local < l.appearAt || local >= disappearAt) return null;
        const appear = clamp(progress(local, l.appearAt, l.appearAt + 10, (t) => t), 0, 1);
        let point: [number, number, number];
        if (l.anchor === "moon-far") {
          const away = Math.atan2(moon[1] - EARTH.y, moon[0]) + Math.PI;
          point = [moon[0] + Math.cos(away) * MOON.radius * 1.08, moon[1] + Math.sin(away) * MOON.radius * 1.08, 0.1];
        } else if (l.anchor === "moon-near") {
          point = [moon[0], moon[1] + MOON.radius * 1.12, 0.1];
        } else {
          point = l.point;
        }
        return (
          <WorldLabel key={i} point={point} text={l.text} appear={appear} frame={frame} offset={l.offset ?? [0, -84]} accent={l.accent} size={l.size} />
        );
      })}
    </>
  );
};
