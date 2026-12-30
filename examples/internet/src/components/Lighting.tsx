import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { LIGHTING } from "../theme";
import { cameraPoseAt } from "./CameraController";

// Shadow mapping (etapa 5): a luz-chave carrega a sombra do diorama, mas o volume de sombra
// NÃO é fixo — ele acompanha o alvo da câmera daquele frame. Um ortho de ±9 unidades em
// 2048² dá ~114 texels por unidade no assunto (antes eram ±18 num tabuleiro de 15 × 9,4:
// sombra serrilhada e sumindo nas laterais). O bias e o normalBias estão calibrados para
// placas finas (as camadas da torre TCP/IP) sem "peter-panning".
//
// PCFSoftShadowMap vem do StudioEnvironment (gl.shadowMap.type); aqui ficam a luz, o
// volume e o preenchimento frio/rim que separam o assunto do fundo.

const KEY_OFFSET: [number, number, number] = [7.5, 11.5, 6.5];
const EXTENT = 9;

export const Lighting: React.FC<{ shadowExtent?: number }> = ({ shadowExtent = EXTENT }) => {
  const frame = useCurrentFrame();
  const pose = cameraPoseAt(frame);
  const light = useRef<THREE.DirectionalLight>(null);
  const { scene } = useThree();

  // o alvo da luz precisa estar na cena para o three atualizar a matriz dele
  useLayoutEffect(() => {
    if (light.current) scene.add(light.current.target);
  }, [scene]);

  useLayoutEffect(() => {
    const l = light.current;
    if (!l) return;
    l.target.position.set(pose.target[0], pose.target[1], pose.target[2]);
    l.target.updateMatrixWorld();
    l.position.set(pose.target[0] + KEY_OFFSET[0], pose.target[1] + KEY_OFFSET[1], pose.target[2] + KEY_OFFSET[2]);
    l.shadow.camera.updateProjectionMatrix();
  }, [pose]);

  return (
    <>
      <ambientLight intensity={LIGHTING.ambient} />
      <hemisphereLight args={[LIGHTING.hemisphere.sky, LIGHTING.hemisphere.ground, LIGHTING.hemisphere.intensity]} />
      <directionalLight
        ref={light}
        castShadow
        intensity={LIGHTING.key.intensity}
        color={LIGHTING.key.color}
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={1}
        shadow-camera-far={48}
        shadow-bias={-0.0004}
        shadow-normalBias={0.035}
        shadow-radius={3}
      />
      <directionalLight position={LIGHTING.fill.position} intensity={LIGHTING.fill.intensity} color={LIGHTING.fill.color} />
    </>
  );
};
