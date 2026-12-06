import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { LIGHTING } from "../theme";

// Iluminação central do diorama: céu/chão suave, luz-chave com sombras macias e preenchimento frio.
// Vídeo 2: a trilha "night.amount" (0→1) leva o mesmo setup para a noite — lua fria, ambiente baixo.
// A estátua (superfícies lisas) ganha uma luz de recorte própria para se destacar do cenário low-poly.

/** Com os refletores acesos, a luz-chave da noite esquenta (o morro e a estátua recebem a luz dos refletores). */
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
  statueRim: 1.15,
};
const NIGHT = {
  ambient: 0.14,
  hemiSky: new THREE.Color("#4a5f96"),
  hemiGround: new THREE.Color("#1a1e2c"),
  hemiIntensity: 0.45,
  key: 0.42,
  keyColor: new THREE.Color("#a9c1ff"),
  fill: 0.16,
  rim: 0.3,
  statueRim: 0.28,
};
/** Alvo da luz de recorte: o centro da estátua. */
export const STATUE_FOCUS: [number, number, number] = [0, 26.2, 0];

export const Lighting: React.FC<{ shadowExtent?: number }> = ({ shadowExtent = 10 }) => {
  const frame = useCurrentFrame();
  const night = Math.min(1, Math.max(0, track("night.amount", frame)));
  const lit = Math.min(1, Math.max(0, track("lights.on", frame)));
  const ambient = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.DirectionalLight>(null);
  const statueRim = useRef<THREE.DirectionalLight>(null);
  const statueTarget = useMemo(() => new THREE.Object3D(), []);
  useLayoutEffect(() => {
    const n = night;
    if (ambient.current) ambient.current.intensity = THREE.MathUtils.lerp(DAY.ambient, NIGHT.ambient, n);
    if (hemi.current) {
      hemi.current.intensity = THREE.MathUtils.lerp(DAY.hemiIntensity, NIGHT.hemiIntensity, n);
      hemi.current.color.copy(DAY.hemiSky).lerp(NIGHT.hemiSky, n);
      hemi.current.groundColor.copy(DAY.hemiGround).lerp(NIGHT.hemiGround, n);
    }
    if (key.current) {
      key.current.intensity = THREE.MathUtils.lerp(DAY.key, NIGHT.key, n) + (NIGHT.key * 0.7) * lit * n;
      key.current.color.copy(DAY.keyColor).lerp(NIGHT.keyColor, n).lerp(NIGHT_LIT_KEY, 0.65 * lit * n);
    }
    if (fill.current) fill.current.intensity = THREE.MathUtils.lerp(DAY.fill, NIGHT.fill, n);
    if (rim.current) rim.current.intensity = THREE.MathUtils.lerp(DAY.rim, NIGHT.rim, n);
    // recorte do Cristo: de trás/cima, desenha o contorno da estátua contra o céu (à noite os refletores assumem)
    if (statueRim.current) statueRim.current.intensity = THREE.MathUtils.lerp(DAY.statueRim, NIGHT.statueRim, n);
  }, [night, lit]);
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
        shadow-camera-far={60}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={4}
      />
      <directionalLight ref={fill} position={LIGHTING.fill.position} intensity={LIGHTING.fill.intensity} color={LIGHTING.fill.color} />
      <directionalLight ref={rim} position={LIGHTING.rim.position} intensity={LIGHTING.rim.intensity} color={LIGHTING.rim.color} />
      <primitive object={statueTarget} position={STATUE_FOCUS} />
      <directionalLight ref={statueRim} position={[-9, 36, -15]} intensity={DAY.statueRim} color="#fff3dc" target={statueTarget} />
    </>
  );
};
