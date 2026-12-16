import React from "react";

// ————— Rig de luz: janela fria (lua) + luminária quente + preenchimentos —————
// Ajustado após stills: leitura "sombria cinematográfica" com rosto/chão visíveis.
export const Lighting: React.FC = () => (
  <>
    {/* preenchimento ambiente (levanta o preto sem matar o clima) */}
    <ambientLight intensity={0.38} color="#343c4a" />
    <hemisphereLight args={["#3d5a86", "#2f2a24", 0.6]} />

    {/* lua / janela leste — chave fria */}
    <directionalLight
      position={[8, 4.6, 0.6]}
      intensity={2.9}
      color="#a8c4ee"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-4}
      shadow-camera-right={4}
      shadow-camera-top={4}
      shadow-camera-bottom={-4}
      shadow-camera-near={0.5}
      shadow-camera-far={20}
      shadow-bias={-0.0006}
      target-position={[0.2, 1, 0.2]}
    />

    {/* luminária de mesa — acento quente (coerência com o desenho oficial) */}
    <pointLight position={[-2.1, 0.95, -0.35]} intensity={3.6} distance={5} decay={2} color="#ffb46a" castShadow />
    <pointLight position={[-1.9, 0.5, 0.9]} intensity={0.7} distance={4} decay={2} color="#46557a" />

    {/* preenchimento frio do lado da câmera (rosto legível em todos os planos) */}
    <directionalLight position={[-2.4, 2.4, 2.8]} intensity={0.95} color="#5b6c8e" />
    <pointLight position={[0.6, 1.9, 1.4]} intensity={0.7} distance={6} decay={2} color="#3f4a63" />

    {/* rebote junto à janela: face interna da cortina + mão na hora do contato */}
    <pointLight position={[1.85, 1.6, 0.7]} intensity={1.7} distance={5.5} decay={2} color="#9db2d6" />
    <pointLight position={[1.9, 1.1, -0.2]} intensity={0.7} distance={3.5} decay={2} color="#7f93b8" />
  </>
);
