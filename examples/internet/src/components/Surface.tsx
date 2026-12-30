import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { studioEnv } from "./studio";

// Material PBR com o contorno do cel shading preservado.
//
// A etapa "PBR materials" troca o MeshToonMaterial por MeshStandardMaterial/
// MeshPhysicalMaterial: cor + roughness + metalness + emissivo reagem à luz-chave, ao
// environment map procedural (StudioEnvironment) e ao tone mapping ACES. O contorno segue
// sendo o clássico inverted hull (cópia maior, BackSide, cor da paleta), então o low-poly
// continua com o mesmo desenho de antes — só que agora com reflexo, brilho especular e
// sombra próprios de material físico.

export type SurfaceProps = {
  color: string;
  /** 0 = espelho, 1 = fosco. */
  roughness?: number;
  metalness?: number;
  /** Brilho próprio (etapa "emissive materials"). */
  emissive?: string;
  emissiveIntensity?: number;
  emissiveMap?: THREE.Texture | null;
  map?: THREE.Texture | null;
  roughnessMap?: THREE.Texture | null;
  /** Verniz (só no MeshPhysicalMaterial): telas, vidro, água. */
  clearcoat?: number;
  clearcoatRoughness?: number;
  envMapIntensity?: number;
  /** Pede o environment PBR (caro no render em CPU: só metal e vidro). */
  env?: boolean;
  opacity?: number;
  /** Espessura do contorno como fração da escala (0 desliga). */
  outline?: number;
  outlineColor?: string;
  doubleSide?: boolean;
  visible?: boolean;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children: React.ReactNode;
};

export const Surface: React.FC<SurfaceProps> = ({
  color,
  roughness = 0.6,
  metalness = 0,
  emissive,
  emissiveIntensity = 0,
  emissiveMap = null,
  map = null,
  roughnessMap = null,
  clearcoat,
  clearcoatRoughness = 0.2,
  envMapIntensity = 0.9,
  env = false,
  opacity = 1,
  outline = 0.02,
  outlineColor = "#071624",
  doubleSide = false,
  visible = true,
  position,
  rotation,
  scale,
  castShadow = true,
  receiveShadow = true,
  children,
}) => {
  const gl = useThree((st) => st.gl);
  if (!visible) return null;
  const envMap = env ? studioEnv(gl) : null;
  const common = {
    color,
    roughness,
    metalness,
    envMapIntensity,
    envMap,
    transparent: opacity < 1,
    opacity,
    emissive: emissive ?? "#000000",
    emissiveIntensity,
    emissiveMap,
    map,
    roughnessMap,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  } as const;
  return (
    <>
      <mesh position={position} rotation={rotation} scale={scale} castShadow={castShadow} receiveShadow={receiveShadow}>
        {clearcoat === undefined ? (
          <meshStandardMaterial {...common} flatShading />
        ) : (
          <meshPhysicalMaterial {...common} clearcoat={clearcoat} clearcoatRoughness={clearcoatRoughness} flatShading />
        )}
        {children}
      </mesh>
      {outline > 0 ? (
        <group position={position} rotation={rotation} scale={1 + outline}>
          <mesh scale={scale} castShadow={false} receiveShadow={false}>
            <meshBasicMaterial color={outlineColor} side={THREE.BackSide} transparent={opacity < 1} opacity={opacity} />
            {children}
          </mesh>
        </group>
      ) : null}
    </>
  );
};
