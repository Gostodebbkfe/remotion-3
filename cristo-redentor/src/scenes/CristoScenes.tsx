import { useCurrentFrame } from "remotion";
import { cameraPoseAt } from "../components/CameraController";
import { WorldLabel } from "../components/WorldLabel";
import { track, type ScenePlan } from "../data/scenes";
import { PALETTE } from "../theme";
import { clamp, EASE, progress } from "../utils/animation";
import { wordLocal } from "../utils/timing";
import type { SceneModule } from "./types";

// Janela de presença suave 0->1->0 em frames locais
const windowAlpha = (localFrame: number, enterStart: number, exitStart: number, fadeFrames = 14) => {
  if (localFrame < enterStart) return 0;
  const aIn = progress(localFrame, enterStart, enterStart + fadeFrames, EASE.out);
  const aOut = localFrame >= exitStart ? 1 - clamp((localFrame - exitStart) / fadeFrames, 0, 1) : 1;
  return aIn * aOut;
};

// Cena 1: Gancho — altitude de 710 m do Corcovado
const Scene01Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const pose = cameraPoseAt(scene.startFrame + local);
  return (
    <>
      <WorldLabel
        pose={pose}
        point={[1.15, 0.05, 0.35]}
        text="710 m DE ALTITUDE"
        appear={windowAlpha(local, wordLocal("s1", 9), scene.durationInFrames - 24)}
        offset={[155, 68]}
        accent={PALETTE.warning}
        size={29}
      />
    </>
  );
};

// Cena 2: Logística — Estrada de Ferro do Corcovado
const Scene02Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const pose = cameraPoseAt(scene.startFrame + local);
  return (
    <>
      <WorldLabel
        pose={pose}
        point={[-2.25, -0.78, 0.92]}
        text="TRILHO DENTADO"
        appear={windowAlpha(local, wordLocal("s2", 19) + 12, scene.durationInFrames - 20)}
        offset={[-135, -78]}
        accent={PALETTE.positive}
        size={29}
      />
    </>
  );
};

// Cena 3: Fundação no Granito + Pedestal de 8 m
const Scene03Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const pose = cameraPoseAt(scene.startFrame + local);
  return (
    <>
      <WorldLabel
        pose={pose}
        point={[0.85, -1.05, 0.1]}
        text="MACIÇO DE GRANITO"
        appear={windowAlpha(local, wordLocal("s3", 6), scene.durationInFrames - 18)}
        offset={[160, 74]}
        accent={PALETTE.accent}
        size={28}
      />
      <WorldLabel
        pose={pose}
        point={[-0.95, 0.68, 0.1]}
        text="PEDESTAL (8 m)"
        appear={windowAlpha(local, wordLocal("s3", 17), scene.durationInFrames - 18)}
        offset={[-155, -62]}
        accent={PALETTE.positive}
        size={29}
      />
    </>
  );
};

// Cena 4: Esqueleto Oco — 4 Pilares + 12 Platôs
const Scene04Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const pose = cameraPoseAt(scene.startFrame + local);
  return (
    <>
      <WorldLabel
        pose={pose}
        point={[-0.35, 3.15, 0.1]}
        text="4 PILARES"
        appear={windowAlpha(local, wordLocal("s4", 24), scene.durationInFrames - 18)}
        offset={[-185, -36]}
        accent={PALETTE.positive}
        size={30}
      />
      <WorldLabel
        pose={pose}
        point={[0.38, 2.35, 0.1]}
        text="12 ANDARES INTERNOS"
        appear={windowAlpha(local, wordLocal("s4", 27), scene.durationInFrames - 18)}
        offset={[195, 48]}
        accent={PALETTE.accent}
        size={28}
      />
    </>
  );
};

// Cena 5: Braços em balanço — 28 m de envergadura
const Scene05Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const pose = cameraPoseAt(scene.startFrame + local);
  return (
    <>
      <WorldLabel
        pose={pose}
        point={[0, 4.16, 0.15]}
        text="28 m DE ENVERGADURA"
        appear={windowAlpha(local, wordLocal("s5", 5), wordLocal("s5", 19))}
        offset={[0, 128]}
        accent={PALETTE.warning}
        size={30}
      />
      <WorldLabel
        pose={pose}
        point={[0, 4.22, 0.15]}
        text="TRELIÇA OMBRO A OMBRO"
        appear={windowAlpha(local, wordLocal("s5", 21), scene.durationInFrames - 18)}
        offset={[0, 128]}
        accent={PALETTE.positive}
        size={29}
      />
    </>
  );
};

// Cena 6: Pedra-sabão em pastilhas triangulares
const Scene06Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const pose = cameraPoseAt(scene.startFrame + local);
  return (
    <>
      <WorldLabel
        pose={pose}
        point={[0.48, 3.18, 0.88]}
        text={"PASTILHAS\nTRIANGULARES"}
        appear={windowAlpha(local, wordLocal("s6", 27), scene.durationInFrames - 28)}
        offset={[-210, -110]}
        accent={PALETTE.positive}
        size={27}
      />
    </>
  );
};

// Cena 7: Para-raios + Cabo de aterramento
const Scene07Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const pose = cameraPoseAt(scene.startFrame + local);
  return (
    <>
      <WorldLabel
        pose={pose}
        point={[0.18, 5.52, 0]}
        text="COROA CAPTORA"
        appear={windowAlpha(local, wordLocal("s7", 34), scene.durationInFrames - 18)}
        offset={[175, -28]}
        accent={PALETTE.positive}
        size={28}
      />
      <WorldLabel
        pose={pose}
        point={[-0.92, 0.22, 0.36]}
        text="ATERRAMENTO NA ROCHA"
        appear={windowAlpha(local, wordLocal("s7", 43), scene.durationInFrames - 18)}
        offset={[-145, 76]}
        accent={PALETTE.accent}
        size={27}
      />
    </>
  );
};

// Cena 8: Coração no 8º nível + Escotilha técnica no ombro
const Scene08Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const pose = cameraPoseAt(scene.startFrame + local);
  return (
    <>
      <WorldLabel
        pose={pose}
        point={[0.04, 3.38, 0.08]}
        text="CORAÇÃO (8º NÍVEL)"
        appear={windowAlpha(local, wordLocal("s8", 12), scene.durationInFrames - 28)}
        offset={[-185, 42]}
        accent="#ff7b7b"
        size={27}
      />
      <WorldLabel
        pose={pose}
        point={[0.62, 4.52, -0.05]}
        text="ESCOTILHA TÉCNICA"
        appear={windowAlpha(local, wordLocal("s8", 18) + 8, scene.durationInFrames - 24)}
        offset={[165, -55]}
        accent={PALETTE.positive}
        size={28}
      />
    </>
  );
};

// Cena 9: Resumo panorâmico das 5 soluções da engenharia invisível
const Scene09Overlay: React.FC<{ scene: ScenePlan }> = ({ scene }) => {
  const local = useCurrentFrame();
  const globalFrame = scene.startFrame + local;
  const pose = cameraPoseAt(globalFrame);
  const baseOpacity = track("finalLabels.opacity", globalFrame, 0);
  const pulse = track("summary.pulse", globalFrame, 0);

  return (
    <>
      <WorldLabel
        pose={pose}
        point={[0.85, 0.15, 0.2]}
        text="FUNDAÇÃO NO GRANITO"
        appear={baseOpacity * clamp(pulse / 0.6, 0, 1)}
        offset={[175, 62]}
        accent={PALETTE.accent}
        size={26}
      />
      <WorldLabel
        pose={pose}
        point={[-0.55, 2.35, 0.15]}
        text="ESQUELETO OCO"
        appear={baseOpacity * clamp((pulse - 0.8) / 0.6, 0, 1)}
        offset={[-178, 18]}
        accent={PALETTE.positive}
        size={26}
      />
      <WorldLabel
        pose={pose}
        point={[-1.55, 4.16, 0.05]}
        text="BALANÇO DE 28 m"
        appear={baseOpacity * clamp((pulse - 1.8) / 0.6, 0, 1)}
        offset={[-125, -82]}
        accent={PALETTE.positive}
        size={26}
      />
      <WorldLabel
        pose={pose}
        point={[0.65, 3.15, 0.25]}
        text="PEDRA-SABÃO"
        appear={baseOpacity * clamp((pulse - 2.8) / 0.6, 0, 1)}
        offset={[180, -10]}
        accent={PALETTE.warning}
        size={26}
      />
      <WorldLabel
        pose={pose}
        point={[0.15, 5.52, -0.05]}
        text="PARA-RAIOS"
        appear={baseOpacity * clamp((pulse - 3.8) / 0.6, 0, 1)}
        offset={[165, -52]}
        accent={PALETTE.accent}
        size={26}
      />
    </>
  );
};

export const CRISTO_MODULES: Record<string, SceneModule> = {
  "scene-01-gancho": { Overlay: Scene01Overlay },
  "scene-02-logistica-trem": { Overlay: Scene02Overlay },
  "scene-03-fundacao-granito": { Overlay: Scene03Overlay },
  "scene-04-esqueleto-concreto": { Overlay: Scene04Overlay },
  "scene-05-bracos-balanco": { Overlay: Scene05Overlay },
  "scene-06-pedra-sabao": { Overlay: Scene06Overlay },
  "scene-07-para-raios": { Overlay: Scene07Overlay },
  "scene-08-acesso-interno": { Overlay: Scene08Overlay },
  "scene-09-consagracao-final": { Overlay: Scene09Overlay },
};
