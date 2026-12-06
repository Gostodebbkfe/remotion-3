import { useLayoutEffect } from "react";
import { useCurrentFrame } from "remotion";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { track } from "../data/scenes";
import { Capital } from "./Capital";
import { Caravan } from "./Caravan";
import { Gate } from "./Gate";
import { People } from "./People";
import { Ridge } from "./Ridge";
import { Sea } from "./Sea";
import { Carriers, Forms, RammerCrew, Trail } from "./Site";
import { Towers } from "./Towers";
import { Wall } from "./Wall";

// O diorama inteiro numa cena Three.js só: cordilheira low-poly na crista da qual corre a MURALHA (objeto herói:
// tijolo ↔ terra socada, ameias, 5 torres com braseiros), fortaleza-portão no leste com o mar atrás, capital
// low-poly ao sul, horda na estepe ao norte, trabalhadores com pilões no muro de terra, trilha com carregadores
// e burros na encosta sul, formas de madeira do hangtu e a caravana no portão (v2, tudo de dia). Todas as peças leem trilhas no frame GLOBAL (via data/scenes.ts): a troca de cena é só a câmera.
// Céu, estrelas e lua são 2D (components/Background.tsx), atrás do canvas transparente.

const FOG = new THREE.Fog("#0e1a36", 70, 260);
const FOG_DAY = new THREE.Color("#c9d8e4");
const FOG_NIGHT = new THREE.Color("#0e1a36");

/** O recorte local (corte transversal da muralha, cena 6) precisa deste flag no renderer. */
export const EnableLocalClipping: React.FC = () => {
  const gl = useThree((st) => st.gl);
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);
  return null;
};

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const night = Math.min(1, Math.max(0, track("night.amount", frame, 1)));
  useLayoutEffect(() => {
    FOG.color.copy(FOG_DAY).lerp(FOG_NIGHT, night);
  }, [night]);
  return (
    <group>
      <EnableLocalClipping />
      <Ridge />
      <Sea />
      <Wall />
      <Towers />
      <Gate />
      <Capital />
      <People />
      <Trail />
      <Carriers />
      <Forms />
      <RammerCrew />
      <Caravan />
      <primitive object={FOG} attach="fog" />
    </group>
  );
};
