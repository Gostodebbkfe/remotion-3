import { LIGHTING } from "../theme";

// Luz principal vinda do lado do Sol (direita/atrás), preenchimento frio da esquerda e rim.
// O Sol fica em -y? Não: o Sol é desenhado em (-0.9, 4.6, -2.2) para caber no quadro vertical.

export const Lighting: React.FC = () => (
  <>
    <ambientLight intensity={LIGHTING.ambient} />
    <hemisphereLight args={[LIGHTING.hemisphere.sky, LIGHTING.hemisphere.ground, LIGHTING.hemisphere.intensity]} />
    <directionalLight position={LIGHTING.key.position} intensity={LIGHTING.key.intensity} color={LIGHTING.key.color} />
    <directionalLight position={LIGHTING.fill.position} intensity={LIGHTING.fill.intensity} color={LIGHTING.fill.color} />
    <directionalLight position={LIGHTING.rim.position} intensity={LIGHTING.rim.intensity} color={LIGHTING.rim.color} />
  </>
);
