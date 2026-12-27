import { interpolateColors, useCurrentFrame } from "remotion";
import { LIGHTING } from "../theme";
import { nightAt } from "../utils/sky";

// Iluminação central do diorama: céu/chão suave, luz-chave com sombras macias e preenchimento frio.
// A noite da cena 8 não é só um filtro no céu: a chave cai para ~38%, muda de dourado para
// azul-luar e o preenchimento fica mais frio — é o que faz o plano noturno existir.
export const Lighting: React.FC<{ shadowExtent?: number }> = ({ shadowExtent = 10 }) => {
  const frame = useCurrentFrame();
  const night = nightAt(frame);
  const keyColor = interpolateColors(night, [0, 1], [LIGHTING.key.color, "#8fb2e8"]);
  const fillColor = interpolateColors(night, [0, 1], [LIGHTING.fill.color, "#3f6bb0"]);
  return (
    <>
      <ambientLight intensity={LIGHTING.ambient * (1 - 0.3 * night)} />
      <hemisphereLight args={[LIGHTING.hemisphere.sky, LIGHTING.hemisphere.ground, LIGHTING.hemisphere.intensity * (1 - 0.42 * night)]} />
      <directionalLight
        position={LIGHTING.key.position}
        intensity={LIGHTING.key.intensity * (1 - 0.62 * night)}
        color={keyColor}
        castShadow
        shadow-mapSize-width={LIGHTING.shadowMapSize}
        shadow-mapSize-height={LIGHTING.shadowMapSize}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0007}
        shadow-normalBias={0.055}
        shadow-radius={4}
      />
      <directionalLight position={LIGHTING.fill.position} intensity={LIGHTING.fill.intensity * (1 + 0.5 * night)} color={fillColor} />
      <directionalLight position={LIGHTING.rim.position} intensity={LIGHTING.rim.intensity * (1 - 0.4 * night)} color={LIGHTING.rim.color} />
    </>
  );
};
