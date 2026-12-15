import { Composition } from "remotion";
import { MainSequenceV8 } from "./MainSequenceV8";
import { ThumbnailStill8 } from "./ThumbnailV8";
import { FPS, HEIGHT, WIDTH } from "./utils/timing";
import { VIDEO } from "./data/scenes";

// v8 — "A jornada de uma pedra": único par de composições registradas.
// As composições legadas (TajShort/Thumbnail/MachuShort6/MachuShort7/Thumbnail6) foram
// DESREGISTRADAS na revisão de 2026-12-15: elas liam o vo.json novo (timing v8) com planos de
// cena antigos e produziam Sequences com durationInFrames negativa (-9), o que crashava o
// Studio ao abrir (o player avalia a 1ª composição registrada). Os módulos v5/v6/v7 permanecem
// no repositório como referência, sem registro ativo.
// Capa: scripts/thumbnail.mjs (COMP=Thumbnail8, FRAME= troca o quadro).
const THUMB_FRAME = 1250; // cena 4: cut-away da trincheira com a pedra-herói no trenó (sem badge)

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="MachuShort8" component={MainSequenceV8} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Thumbnail8" component={ThumbnailStill8} defaultProps={{ frame: THUMB_FRAME }} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
    </>
  );
};
