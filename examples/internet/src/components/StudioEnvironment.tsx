import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import * as THREE from "three";
import { studioEnv } from "./studio";

// Tone mapping + shadow map do diorama. O environment PBR em si vive em `studio.ts` e é
// aplicado por material (só metal/vidro), porque o IBL em toda a cena custa caro no render
// em CPU e a maior parte da tela é o tabuleiro fosco.

export const StudioEnvironment: React.FC<{ exposure?: number }> = ({ exposure = 0.9 }) => {
  const { gl, scene } = useThree();

  useLayoutEffect(() => {
    scene.environment = null;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
    // garante o env pronto antes dos materiais pedirem
    studioEnv(gl);
  }, [gl, scene, exposure]);

  return null;
};
