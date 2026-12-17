import { LIGHTING } from "../theme";

// Iluminação noturna equilibrada: luar prateado/azulado, preenchimento quente de poste e rim light.
export const Lighting: React.FC<{ shadowExtent?: number }> = ({ shadowExtent = 13 }) => (
  <>
    <ambientLight intensity={LIGHTING.ambient} />
    <hemisphereLight args={[LIGHTING.hemisphere.sky, LIGHTING.hemisphere.ground, LIGHTING.hemisphere.intensity]} />
    <directionalLight
      position={LIGHTING.key.position}
      intensity={LIGHTING.key.intensity}
      color={LIGHTING.key.color}
      castShadow
      shadow-mapSize-width={LIGHTING.shadowMapSize}
      shadow-mapSize-height={LIGHTING.shadowMapSize}
      shadow-camera-left={-shadowExtent}
      shadow-camera-right={shadowExtent}
      shadow-camera-top={shadowExtent}
      shadow-camera-bottom={-shadowExtent}
      shadow-camera-near={1}
      shadow-camera-far={65}
      shadow-bias={-0.0004}
      shadow-normalBias={0.03}
      shadow-radius={3}
    />
    <directionalLight position={LIGHTING.fill.position} intensity={LIGHTING.fill.intensity} color={LIGHTING.fill.color} />
    <directionalLight position={LIGHTING.rim.position} intensity={LIGHTING.rim.intensity} color={LIGHTING.rim.color} />
  </>
);
