import { useLayoutEffect, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { isVisible, track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";

// Noite (cenas 7–8): pontinhos de luz na cidade, refletores de 1931 (cones de luz + 4 luzes pontuais em
// volta da base) que acendem com a trilha lights.on e inundam a estátua inteira de luz quente, a fileira de
// LEDs da cena 8 e o tom verde-amarelo breve (lights.tint). Tudo esquemático.

const CITY_LIGHTS = 520;
const UP = new THREE.Vector3(0, 1, 0);
const STATUE_MID = new THREE.Vector3(0, 26.5, 0);

const cityGeometry = (() => {
  const arr = new Float32Array(CITY_LIGHTS * 3);
  for (let i = 0; i < CITY_LIGHTS; i++) {
    const deg = 95 + rand(`nl-a-${i}`) * 230;
    const a = (deg * Math.PI) / 180;
    const r = 14.5 + rand(`nl-r-${i}`) * 17;
    arr.set([r * Math.sin(a), 0.15 + rand(`nl-y-${i}`) * 1.5, r * Math.cos(a)], i * 3);
  }
  return new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(arr, 3));
})();

/** Refletores de 1931 em volta da base: fixture + cone de luz apontado para a estátua. */
const FLOODS = [38, 142, 218, 322].map((deg) => {
  const a = (deg * Math.PI) / 180;
  const pos = new THREE.Vector3(2.7 * Math.sin(a), 20.35, 2.7 * Math.cos(a));
  const dir = STATUE_MID.clone().sub(pos).normalize();
  const h = 8.0;
  const center = pos.clone().addScaledVector(dir, h / 2 + 0.2);
  return { pos, q: new THREE.Quaternion().setFromUnitVectors(UP, dir), center, h, deg };
});

/** Fileira de LEDs (cena 8): 24 fixtures num arco na frente da base. */
const LEDS = Array.from({ length: 24 }, (_, i) => {
  const deg = -68 + (136 * i) / 23;
  const a = (deg * Math.PI) / 180;
  return new THREE.Vector3(2.95 * Math.sin(a), 20.28, 2.95 * Math.cos(a));
});

const WARM = new THREE.Color("#ffd9a0");
const TINT = new THREE.Color("#d8ff7a");
const CONE_WARM = new THREE.Color("#ffe2a8");
const CONE_LED = new THREE.Color("#e6f6ff");

export const Night: React.FC = () => {
  const frame = useCurrentFrame();
  const night = clamp(track("night.amount", frame), 0, 1);
  const on = clamp(track("lights.on", frame), 0, 1);
  const tint = clamp(track("lights.tint", frame), 0, 1);
  const led = isVisible("ledRow", frame);
  const ptsMat = useMemo(() => new THREE.PointsMaterial({ size: 0.34, color: "#ffd27a", transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true }), []);
  const coneMat = useMemo(() => new THREE.MeshBasicMaterial({ color: CONE_WARM.clone(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), []);
  const fixtureMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3f46", flatShading: true, roughness: 0.8 }), []);
  const ledMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#dfe8ee", emissive: "#dff4ff", emissiveIntensity: 0 }), []);
  // uma luz pontual por refletor (sem cone duro): cobre da base ao topo da cabeça e às pontas dos braços
  const floods = useMemo(
    () => FLOODS.map((f) => new THREE.PointLight("#ffd9a0", 0, 26, 1.35).translateX(f.pos.x * 1.25).translateY(f.pos.y + 0.35).translateZ(f.pos.z * 1.25)),
    [],
  );
  useLayoutEffect(() => {
    ptsMat.opacity = night * 0.95;
    coneMat.color.copy(led ? CONE_LED : CONE_WARM);
    coneMat.opacity = on * (led ? 0.13 : 0.2);
    ledMat.emissiveIntensity = led ? 1.6 : 0;
    for (const s of floods) {
      s.intensity = on * 13;
      s.color.copy(WARM).lerp(TINT, tint);
    }
  }, [night, on, tint, led, ptsMat, coneMat, ledMat, floods]);
  if (night <= 0.002) return null;
  return (
    <group>
      <points geometry={cityGeometry} material={ptsMat} />
      {!led
        ? FLOODS.map((f, i) => (
            <group key={i}>
              <mesh position={f.pos} material={fixtureMat} castShadow>
                <boxGeometry args={[0.22, 0.16, 0.22]} />
              </mesh>
              <mesh position={f.center} quaternion={f.q} material={coneMat} visible={on > 0.01}>
                <coneGeometry args={[1.1, f.h, 10, 1, true]} />
              </mesh>
            </group>
          ))
        : LEDS.map((p, i) => (
            <mesh key={i} position={p} material={ledMat} castShadow>
              <boxGeometry args={[0.14, 0.1, 0.1]} />
            </mesh>
          ))}
      {led ? FLOODS.slice(0, 2).map((f, i) => (
        <mesh key={`c${i}`} position={f.center} quaternion={f.q} material={coneMat} visible={on > 0.01}>
          <coneGeometry args={[0.8, f.h, 10, 1, true]} />
        </mesh>
      )) : null}
      {floods.map((s, i) => (
        <primitive key={i} object={s} />
      ))}
    </group>
  );
};
