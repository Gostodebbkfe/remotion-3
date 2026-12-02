import { CorcovadoMountain } from "./CorcovadoMountain";
import { CristoMonument } from "./CristoMonument";
import { WeatherEffects } from "./WeatherEffects";

// Mundo 3D único e persistente: o Morro do Corcovado + Cristo Redentor evoluem continuamente
// do frame 0 ao fim do vídeo, mantendo escala, posição e todas as soluções já instaladas.
export const World: React.FC = () => {
  return (
    <group>
      <CorcovadoMountain />
      <CristoMonument />
      <WeatherEffects />
    </group>
  );
};
