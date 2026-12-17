import { Environment, Lightformer } from "@react-three/drei";
import React from "react";
import { useCurrentFrame } from "remotion";
import { rangeT, smoothstep } from "../ep01-3d/math";

// ————— Luzes v2 —————
// Rig da v1 (frames 0–360 → 1–4) + acréscimos:
//  · Environment com lightformers (reflexos suaves em pele/olhos/vidro)
//  · key window com penumbra ampliada, rim quente de contraluz
//  · floor bounce (fill azulado frio) para sombras trabalhadas

export const LightsV2: React.FC = () => {
  const frame = useCurrentFrame();
  const k = smoothstep(rangeT(frame, 360, 450)) * 0.7;
  const wob = Math.sin(frame * 0.09) * 0.12;
  return (
    <>
      <hemisphereLight color="#dfe7f0" groundColor="#3a3730" intensity={0.5} />
      <ambientLight intensity={0.27} color="#dfe4ec" />
      <directionalLight
        castShadow
        position={[5.5, 6.5, 1.5]}
        intensity={1.55}
        color="#fff0d8"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={5.5}
        shadow-camera-bottom={-5.5}
        shadow-camera-near={0.1}
        shadow-camera-far={30}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {/* luz fria da janela (lado sul) */}
      <directionalLight position={[-1.5, 3.2, -5]} intensity={0.55} color="#a9c6e8" />
      {/* floor bounce frio */}
      <directionalLight position={[0.5, -2.5, 2.5]} intensity={0.16} color="#8fa8c8" />
      {/* preenchimento frio vindo do quarto (ilumina cortina e rosto voltado p/ leste) */}
      <directionalLight position={[-3.5, 2.2, 1.0]} intensity={0.34} color="#cfe0f4" />
      {/* contraluz quente do lado oposto à janela */}
      <directionalLight position={[-4.5, 3, 5.5]} intensity={0.26} color="#ffd9a8" />
      {/* luz de frente (preenche o rosto na caminhada e na janela) */}
      <directionalLight
        position={[1.5 + wob, 2.2, 6.5]}
        intensity={0.42 + k * 0.55}
        color="#ffeed8"
      />
      {/* reflexos ambientes suaves (pele, olhos, vidro, metal) */}
      <Environment resolution={128}>
        <Lightformer intensity={1.6} position={[0, 4, -3]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 3, 1]} color="#cfe0f4" />
        <Lightformer intensity={1.0} position={[4, 1.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 3, 1]} color="#ffe6c4" />
        <Lightformer intensity={0.7} position={[-3, 1, 3]} rotation={[0, Math.PI / 2, 0]} scale={[3, 3, 1]} color="#9db8d8" />
        <Lightformer intensity={0.5} position={[0, -2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[5, 5, 1]} color="#6b675c" />
      </Environment>
    </>
  );
};
