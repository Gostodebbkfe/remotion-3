import { useCurrentFrame } from "remotion";
import type { SceneLabel } from "../data/scenes";
import { clamp, progress } from "../utils/animation";
import { WorldLabel } from "./WorldLabel";

// Rótulos 2D ancorados em pontos fixos do mundo do motor (frames locais da cena).

export const SceneLabels: React.FC<{ labels: SceneLabel[]; startFrame: number }> = ({ labels, startFrame }) => {
  const local = useCurrentFrame();
  const frame = local + startFrame;

  return (
    <>
      {labels.map((l, i) => {
        const disappearAt = l.disappearAt ?? Number.POSITIVE_INFINITY;
        if (local < l.appearAt || local >= disappearAt) return null;
        const appear = clamp(progress(local, l.appearAt, l.appearAt + 10, (t) => t), 0, 1);
        return (
          <WorldLabel
            key={i}
            point={l.point}
            text={l.text}
            appear={appear}
            frame={frame}
            offset={l.offset ?? [0, -84]}
            accent={l.accent}
            size={l.size}
          />
        );
      })}
    </>
  );
};
