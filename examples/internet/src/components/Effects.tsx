import { useFrame, useThree } from "@react-three/fiber";
import { BloomEffect, DepthOfFieldEffect, EffectComposer, EffectPass, KernelSize, RenderPass, VignetteEffect } from "postprocessing";
import { useEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { cameraPoseAt } from "./CameraController";

// Pós-processamento do diorama (etapas 6 e 8).
//
// Usa a biblioteca `postprocessing` direto, sem o wrapper de React: o wrapper traria uma
// segunda cópia de @react-three/fiber para o bundle e o contexto do Canvas se parte
// ("Hooks can only be used within the Canvas component"). Aqui o composer é criado com o
// renderer/cena/câmera do próprio canvas e assume o desenho do frame (useFrame com
// prioridade 1 desliga o render automático do R3F).
//
// DEPTH OF FIELD: `dof.target` recebe o alvo da câmera daquele frame. A trilha de câmera é
// função pura do frame, então foco e bokeh acompanham o herói de cada cena sem keyframe
// extra. `focusRange` 5,2 unidades ≈ a profundidade do assunto em close; `resolutionScale`
// 0,5 mantém o custo baixo no render em CPU (swangle).
//
// BLOOM: limiar alto (0,85) para só o emissivo estourar — janelas, pacotes, anéis do globo,
// telas e fios energizados — sem lavar o mapa.
//
// VIGNETTE: fecha as bordas do quadro vertical.

export const DOF = { focusRange: 5.2, bokehScale: 2.0, resolutionScale: 0.25 } as const;
export const BLOOM = { luminanceThreshold: 0.9, intensity: 0.45 } as const;

export const Effects: React.FC = () => {
  const frame = useCurrentFrame();
  const pose = cameraPoseAt(frame);
  const { gl, scene, camera, size } = useThree();

  const rig = useMemo(() => {
    const composer = new EffectComposer(gl, { frameBufferType: THREE.HalfFloatType });
    const renderPass = new RenderPass(scene, camera);
    const dof = new DepthOfFieldEffect(camera, {
      focusDistance: 12,
      focusRange: DOF.focusRange,
      bokehScale: DOF.bokehScale,
      resolutionScale: DOF.resolutionScale,
    });
    const bloom = new BloomEffect({
      luminanceThreshold: BLOOM.luminanceThreshold,
      intensity: BLOOM.intensity,
      mipmapBlur: true,
      kernelSize: KernelSize.LARGE,
    });
    const vignette = new VignetteEffect({ offset: 0.28, darkness: 0.5 });
    const effectPass = new EffectPass(camera, dof, bloom, vignette);
    composer.addPass(renderPass);
    composer.addPass(effectPass);
    const focusTarget = new THREE.Vector3();
    return { composer, dof, focusTarget };
  }, [gl, scene, camera]);

  useEffect(() => {
    rig.composer.setSize(size.width, size.height);
  }, [rig, size.width, size.height]);

  useEffect(() => () => rig.composer.dispose(), [rig]);

  useFrame((_state, delta) => {
    rig.focusTarget.set(pose.target[0], pose.target[1], pose.target[2]);
    rig.dof.target = rig.focusTarget;
    rig.composer.render(delta);
  }, 1);

  return null;
};
