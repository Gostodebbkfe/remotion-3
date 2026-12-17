// ————— LUZES DA SÉRIE (noite azulada + quente âmbar) —————
// Derived from ep01-3d-v4/lights-v4 (aprovado nos testes EP01). Não apagar v4.
import { Environment, Lightformer } from "@react-three/drei";
import React from "react";
import { useCurrentFrame } from "remotion";
import { rangeT, smoothstep } from "../../ep01-3d/math";

// ————— Luzes v3 — direção LOW POLY com contraste cinematográfico —————
//  · azul noturno frio vindo da janela (key + sombras definidas)
//  · luzes QUENTES das luminárias (mesa/canto) como acentos
//  · rebatimento quente atrás (rim) separando o personagem do fundo frio
//  · base ambiente baixa → contraste alto, cores harmoniosas

export const LightsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const k = smoothstep(rangeT(frame, 360, 450)) * 0.7;
  const wob = Math.sin(frame * 0.09) * 0.12;
  return (
    <>
      {/* azul noturno ambiente */}
      <hemisphereLight color="#3a4a6b" groundColor="#33281d" intensity={0.72} />
      <ambientLight intensity={0.26} color="#46577d" />
      {/* KEY: lua azul pela janela (leste) — sombras bem definidas */}
      <directionalLight
        castShadow
        position={[6.5, 5.5, 0.8]}
        intensity={2.35}
        color="#96bbff"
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
      {/* fill frio suave do sul */}
      <directionalLight position={[-1.0, 3.0, 6.0]} intensity={0.55} color="#7d9cd0" />
      {/* rim QUENTE atrás (oeste) — separa o personagem das paredes frias */}
      <directionalLight position={[-5.0, 2.6, -2.0]} intensity={0.62} color="#ff9d5c" />
      {/* preenchimento frontal suave sob a janela (fase final) */}
      <directionalLight
        position={[2.0 + wob, 2.2, 6.5]}
        intensity={0.5 + k * 0.55}
        color="#cfe0ff"
      />
      {/* reflexos ambientes (olhos, vidro, metal) */}
      <Environment resolution={96}>
        <Lightformer intensity={1.4} position={[0, 4, -3]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 3, 1]} color="#9dbcff" />
        <Lightformer intensity={0.9} position={[4, 1.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[4, 3, 1]} color="#ffcf9a" />
        <Lightformer intensity={0.5} position={[-3, 1, 3]} rotation={[0, Math.PI / 2, 0]} scale={[3, 3, 1]} color="#6f8fc4" />
        <Lightformer intensity={0.35} position={[0, -2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[5, 5, 1]} color="#4a4438" />
      </Environment>
    </>
  );
};
