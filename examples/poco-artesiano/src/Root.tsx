import { Composition } from "remotion";
import { BryanTeste3D } from "./ep01-3d/BryanTeste3D";
import { BryanTeste3DV2 } from "./BryanTeste3DV2";
import { BryanTeste3DV3 } from "./BryanTeste3DV3";
import { BryanTeste3DV4 } from "./BryanTeste3DV4";
import { BryanBasePreview } from "./serie-bryan/preview/BryanBasePreview";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="BryanTeste3D" component={BryanTeste3D} durationInFrames={450} fps={30} width={1080} height={1920} />
      <Composition id="BryanTeste3DV2" component={BryanTeste3DV2} durationInFrames={450} fps={30} width={1080} height={1920} />
      <Composition id="BryanTeste3DV3" component={BryanTeste3DV3} durationInFrames={450} fps={30} width={1080} height={1920} />
      <Composition id="BryanTeste3DV4" component={BryanTeste3DV4} durationInFrames={450} fps={30} width={1080} height={1920} />
      <Composition id="BryanBasePreview" component={BryanBasePreview} durationInFrames={1} fps={30} width={1080} height={1920} defaultProps={{ shot: "turn-front" }} />
    </>
  );
};
