import * as THREE from "three";
import { TOON_STEPS } from "../theme";

// Cel shading + low poly: todas as superfícies usam MeshToonMaterial com um gradientMap
// de 4 degraus (bandas chapadas em vez de gradiente suave) e flatShading (uma cor por
// faceta). O contorno vem do clássico "inverted hull": uma cópia da malha um pouco maior,
// virada para dentro (BackSide) e pintada de marrom escuro.

let gradient: THREE.DataTexture | null = null;

/** Textura 1D de 4 degraus compartilhada por todos os materiais. */
export const toonGradient = (): THREE.DataTexture => {
  if (!gradient) {
    const data = new Uint8Array(TOON_STEPS.map((v) => Math.round(v * 255)));
    gradient = new THREE.DataTexture(data, TOON_STEPS.length, 1, THREE.RedFormat);
    gradient.minFilter = THREE.NearestFilter;
    gradient.magFilter = THREE.NearestFilter;
    gradient.generateMipmaps = false;
    gradient.needsUpdate = true;
  }
  return gradient;
};

export type ToonProps = {
  color: string;
  /** Espessura do contorno (fração da escala). 0 desliga. */
  outline?: number;
  /** Cor do contorno (padrão: marrom da paleta). */
  outlineColor?: string;
  opacity?: number;
  /** Emissivo para realces (brilho de granito, revestimento). */
  emissive?: string;
  emissiveIntensity?: number;
  /** Textura (juntas de bloco etc.). A cor do material multiplica a textura. */
  map?: THREE.Texture;
  /** Faces internas visíveis (usado no corte da pirâmide). */
  doubleSide?: boolean;
  visible?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children: React.ReactNode;
};

/** Malha cel shading com contorno; a geometria vem como filho (boxGeometry, coneGeometry...). */
export const Toon: React.FC<ToonProps> = ({
  color,
  outline = 0.03,
  outlineColor = "#3a2313",
  opacity = 1,
  emissive,
  emissiveIntensity = 0,
  map,
  doubleSide = false,
  visible = true,
  position,
  rotation,
  scale,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  if (!visible) return null;
  return (
    <>
      <mesh position={position} rotation={rotation} scale={scale} castShadow={castShadow} receiveShadow={receiveShadow}>
        <meshToonMaterial
          {...({ flatShading: true } as object)}
          color={color}
          gradientMap={toonGradient()}
          transparent={opacity < 1}
          opacity={opacity}
          emissive={emissive ?? "#000000"}
          emissiveIntensity={emissiveIntensity}
          map={map ?? null}
          side={doubleSide ? THREE.DoubleSide : THREE.FrontSide}
        />
        {children}
      </mesh>
      {outline > 0 ? (
        <group position={position} rotation={rotation} scale={1 + outline}>
          <mesh scale={scale} castShadow={false} receiveShadow={false}>
            <meshBasicMaterial color={outlineColor} side={THREE.BackSide} />
            {children}
          </mesh>
        </group>
      ) : null}
    </>
  );
};
