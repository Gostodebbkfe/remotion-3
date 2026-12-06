import { useLayoutEffect } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { track } from "../data/scenes";
import { City } from "./City";
import { HeadPieces } from "./HeadPieces";
import { Interior } from "./Interior";
import { Mountain } from "./Mountain";
import { Night } from "./Night";
import { Railway } from "./Railway";
import { Scaffold } from "./Scaffold";
import { Statue, EnableLocalClipping } from "./Statue";
import { Studio } from "./Studio";

// O diorama inteiro numa cena Three.js só: morro, trilho, cidade, estátua em todas as fases, interior,
// cabeça em 50 peças, andaimes, a oficina (acima, no céu) e a noite. Todas as peças leem trilhas no
// frame GLOBAL (via data/scenes.ts), então a transição entre cenas é apenas mover a câmera.

const FOG = new THREE.Fog("#c9dcea", 70, 220);
const FOG_DAY = new THREE.Color("#c9dcea");
const FOG_NIGHT = new THREE.Color("#0e1a36");

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = track("cut.reveal", frame);
  const night = Math.min(1, Math.max(0, track("night.amount", frame)));
  useLayoutEffect(() => {
    FOG.color.copy(FOG_DAY).lerp(FOG_NIGHT, night);
  }, [night]);
  return (
    <group>
      <EnableLocalClipping />
      <Mountain />
      <City frame={frame} drift={track("clouds.drift", frame)} night={night} />
      <Railway />
      <Statue />
      <Interior />
      <HeadPieces />
      <Scaffold />
      <Studio />
      <Night />
      {/* chão de referência no corte */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} visible={cut > 0.001}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#6c8f62" transparent opacity={0.9} />
      </mesh>
      <primitive object={FOG} attach="fog" />
    </group>
  );
};
