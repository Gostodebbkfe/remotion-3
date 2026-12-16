import { Composition } from "remotion";
import { MainSequence } from "./MainSequence";
import { Ep01Main } from "./ep01/Ep01Main";
import { BryanTeste3D } from "./ep01-3d/BryanTeste3D";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="BryanTeste3D" component={BryanTeste3D} durationInFrames={450} fps={30} width={1080} height={1920} />
      <Composition id="Ep01Bryan" component={Ep01Main} durationInFrames={2415} fps={30} width={1080} height={1920} />
      <Composition id="PocoArtesiano" component={MainSequence} durationInFrames={1350} fps={30} width={1080} height={1920} />
    </>
  );
};
