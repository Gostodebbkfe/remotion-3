import { useLayoutEffect, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { LIGHTING } from "../theme";

// Iluminação central do diorama: céu/chão suave, luz-chave com sombras macias e preenchimento frio.
// A trilha "night.amount" (0 = dia, 1 = noite) leva o mesmo setup para a noite: lua fria, ambiente baixo.
// Os braseiros e fogueiras têm luzes pontuais próprias (Fase 2, componente Fire) — a chama quente é o
// único contraponto à lua.

const NIGHT_LIT_KEY = new THREE.Color("#ffe2b8");
const DAY = {
  ambient: LIGHTING.ambient,
  hemiSky: new THREE.Color(LIGHTING.hemisphere.sky),
  hemiGround: new THREE.Color(LIGHTING.hemisphere.ground),
  hemiIntensity: LIGHTING.hemisphere.intensity,
  key: LIGHTING.key.intensity,
  keyColor: new THREE.Color(LIGHTING.key.color),
  fill: LIGHTING.fill.intensity,
  rim: LIGHTING.rim.intensity,
};
const NIGHT = {
  ambient: 0.26,
  hemiSky: new THREE.Color("#4a66aa"),
  hemiGround: new THREE.Color("#141826"),
  hemiIntensity: 0.65,
  key: 0.7,
  keyColor: new THREE.Color("#a9c1ff"),
  fill: 0.18,
  rim: 0.3,
};

export const Lighting: React.FC<{ shadowExtent?: number }> = ({ shadowExtent = 80 }) => {
  const frame = useCurrentFrame();
  const night = Math.min(1, Math.max(0, track("night.amount", frame, 0))); // vídeo 4: de DIA (sem trilha night.amount)
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  useLayoutEffect(() => {
    const n = night;
    if (ambient.current) ambient.current.intensity = THREE.MathUtils.lerp(DAY.ambient, NIGHT.ambient, n);
    if (hemi.current) {
      hemi.current.intensity = THREE.MathUtils.lerp(DAY.hemiIntensity, NIGHT.hemiIntensity, n);
      hemi.current.color.copy(DAY.hemiSky).lerp(NIGHT.hemiSky, n);
      hemi.current.groundColor.copy(DAY.hemiGround).lerp(NIGHT.hemiGround, n);
    }
    if (key.current) {
      key.current.intensity = THREE.MathUtils.lerp(DAY.key, NIGHT.key, n);
      key.current.color.copy(DAY.keyColor).lerp(NIGHT.keyColor, n).lerp(NIGHT_LIT_KEY, 0);
    }
    if (fill.current) fill.current.intensity = THREE.MathUtils.lerp(DAY.fill, NIGHT.fill, n);
    if (rim.current) rim.current.intensity = THREE.MathUtils.lerp(DAY.rim, NIGHT.rim, n);
  }, [night]);
  return (
    <>
      <ambientLight ref={ambient} intensity={LIGHTING.ambient} />
      <hemisphereLight ref={hemi} args={[LIGHTING.hemisphere.sky, LIGHTING.hemisphere.ground, LIGHTING.hemisphere.intensity]} />
      <directionalLight
        ref={key}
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
        shadow-camera-far={260}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      <directionalLight ref={fill} position={LIGHTING.fill.position} intensity={LIGHTING.fill.intensity} color={LIGHTING.fill.color} />
      <directionalLight ref={rim} position={LIGHTING.rim.position} intensity={LIGHTING.rim.intensity} color={LIGHTING.rim.color} />
    </>
  );
};
