import { useCurrentFrame } from "remotion";
import { cameraPoseAt } from "../components/CameraController";
import { WorldLabel } from "../components/WorldLabel";
import { track } from "../data/scenes";
import { PALETTE } from "../theme";
import { clamp, progress } from "../utils/animation";
import { wordLocal } from "../utils/timing";
import type { SceneModule, SceneProps } from "./types";

// Rótulos 2D ancorados em pontos 3D, nas cenas em que o roteiro os prevê.
// useCurrentFrame() aqui é LOCAL à cena; some scene.startFrame para a pose global.

const CaminhoIncaOverlay: React.FC<SceneProps> = ({ scene }) => {
  const local = useCurrentFrame();
  const frame = local + scene.startFrame;
  const appear = progress(local, wordLocal("s3", 7), wordLocal("s3", 7) + 12);
  return <WorldLabel pose={cameraPoseAt(frame)} point={[-3.7, 1.5, 2.3]} text="CAMINHO INCA" appear={appear} offset={[150, -110]} accent={PALETTE.positive} />;
};
export const CaminhoIncaScene: SceneModule = { Overlay: CaminhoIncaOverlay };

const EncaixeOverlay: React.FC<SceneProps> = ({ scene }) => {
  const local = useCurrentFrame();
  const frame = local + scene.startFrame;
  const appear = progress(local, wordLocal("s6", 5), wordLocal("s6", 5) + 12);
  return <WorldLabel pose={cameraPoseAt(frame)} point={[1.9, 2.95, 0.55]} text={"ENCAIXE SECO\n(sem argamassa)"} appear={appear} offset={[-215, -120]} accent={PALETTE.positive} />;
};
export const EncaixeScene: SceneModule = { Overlay: EncaixeOverlay };

const TerracosOverlay: React.FC<SceneProps> = ({ scene }) => {
  const local = useCurrentFrame();
  const frame = local + scene.startFrame;
  const pose = cameraPoseAt(frame);
  return (
    <>
      <WorldLabel pose={pose} point={[-1.4, 2.35, 1.45]} text="TERRAÇO" appear={progress(local, wordLocal("s8", 3), wordLocal("s8", 3) + 12)} offset={[-60, -130]} accent={PALETTE.positive} />
      <WorldLabel pose={pose} point={[1.4, 2.0, 2.45]} text="MURO DE CONTENÇÃO" appear={progress(local, wordLocal("s8", 7), wordLocal("s8", 7) + 12)} offset={[-95, -140]} accent={PALETTE.info} />
      <WorldLabel pose={pose} point={[0.3, 1.2, 3.6]} text="DRENAGEM" appear={progress(local, wordLocal("s8", 9), wordLocal("s8", 9) + 12)} offset={[185, 105]} accent={PALETTE.accent} />
    </>
  );
};
export const TerracosScene: SceneModule = { Overlay: TerracosOverlay };

const FinalOverlay: React.FC<SceneProps> = ({ scene }) => {
  const local = useCurrentFrame();
  const frame = local + scene.startFrame;
  const pose = cameraPoseAt(frame);
  const labels = track("final.labels", frame);
  const at = (i: number) => clamp(labels * 1.9 - i * 0.28, 0, 1);
  return (
    <>
      <WorldLabel pose={pose} point={[-4.6, 4.0, -3.0]} text="HUAYNA PICCHU" appear={at(0)} offset={[135, -35]} accent={PALETTE.accent} />
      <WorldLabel pose={pose} point={[0.5, 3.7, -0.9]} text="CIDADE" appear={at(1)} offset={[185, -135]} accent={PALETTE.positive} />
      <WorldLabel pose={pose} point={[1.9, 1.45, 2.9]} text="TERRAÇOS" appear={at(2)} offset={[205, 85]} accent={PALETTE.positive} />
      <WorldLabel pose={pose} point={[-3.5, 1.75, 2.4]} text="CAMINHO INCA" appear={at(3)} offset={[175, 65]} accent={PALETTE.positive} />
    </>
  );
};
export const FinalScene: SceneModule = { Overlay: FinalOverlay };
