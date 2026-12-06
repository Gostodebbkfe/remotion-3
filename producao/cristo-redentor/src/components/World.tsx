import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { track } from "../data/scenes";
import { City } from "./City";
import { Mountain } from "./Mountain";
import { Railway } from "./Railway";
import { Statue, EnableLocalClipping } from "./Statue";
import { Storm, StormLight } from "./Storm";

// O diorama inteiro numa cena Three.js só: morro, trilho, cidade, estátua em todas as fases e tempestade.
// Todas as peças leem trilhas no frame GLOBAL (via data/scenes.ts), então a transição entre cenas é
// apenas mover a câmera — o mundo nunca é desmontado.

const FOG = new THREE.Fog("#c9dcea", 70, 220);

export const World: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = track("cut.reveal", frame);
  return (
    <group>
      <EnableLocalClipping />
      <Mountain />
      <City frame={frame} drift={track("clouds.drift", frame)} />
      <Railway />
      <Statue />
      <Storm amount={track("storm.cover", frame)} frame={frame} />
      <StormLight amount={track("storm.cover", frame)} frame={frame} />
      {/* chão de referência no corte */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} visible={cut > 0.001}>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#6c8f62" transparent opacity={0.9} />
      </mesh>
      <primitive object={FOG} attach="fog" />
    </group>
  );
};
