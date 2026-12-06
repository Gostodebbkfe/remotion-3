import { PALETTE } from "../theme";
import { DimLine, LocationCard, window01, useSceneClock, type SceneProps } from "./common";
import { track } from "../data/scenes";
import { clamp } from "../utils/animation";
import { CENOTE_CENTER, CENOTE_R, CENOTE_WATER_Y } from "../components/siteConstants";

// Cena 2 · água: cotas do cenote na vista de fora (60 m de boca, na borda; ~20 m até a água, na parede oposta — a câmera
// olha o poço do nordeste com depressão suficiente para ver a água no fundo) e a ficha do nome "Chichén Itzá" enquanto a
// câmera está dentro do poço, acima da água.
export const AguaScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, end, frame } = useSceneClock(scene);
    const name = clamp(track("nameCard.on", frame, 0), 0, 1);
    const cz = CENOTE_CENTER[2];
    const k = Math.SQRT1_2;
    const dims = vis(at(22), end - 6);
    return (
      <>
        <DimLine pose={pose} a={[0, 0.6, cz - CENOTE_R]} b={[0, 0.6, cz + CENOTE_R]} text="60 m" appear={dims} />
        {/* profundidade: na parede sudoeste (a oposta à câmera), da borda até a linha d'água */}
        <DimLine pose={pose} a={[-CENOTE_R * k, 0.6, cz + CENOTE_R * k]} b={[-CENOTE_R * 0.9 * k, CENOTE_WATER_Y, cz + CENOTE_R * 0.9 * k]} text="~20 m" appear={dims} color={PALETTE.positive} offset={[120, 0]} />
        <LocationCard label="CHICHÉN ITZÁ" sub="«na boca do poço dos Itzá»" opacity={name * window01(frame, at(11), at(21))} y={400} />
      </>
    );
  },
};
