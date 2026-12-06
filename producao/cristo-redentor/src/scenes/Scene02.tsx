import { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { scenes, track } from "../data/scenes";
import { PALETTE } from "../theme";
import { WorldLabel } from "../components/WorldLabel";
import { STATION, TRACK } from "../components/Railway";
import { DimLine, useSceneClock, type SceneProps } from "./common";

/** Início global da cena 2 (o Stage roda dentro de <Sequence>, com frame local). */
const SCENE2_START = scenes[1].startFrame;

// Cena 2 · acesso: o Trem do Corcovado sobe o trilho com cremalheira (1884). O Stage desenha o
// "dente" da cremalheira em detalhe quando citado; o Overlay ancora os rótulos no trem e no topo.

const TEETH = 40;
/** Dentes da cremalheira no trecho do trilho visível no plano do trem; brilham quando a palavra é citada. */
const RackTeeth: React.FC = () => {
  const frame = useCurrentFrame() + SCENE2_START;
  const glow = track("railway.glow", frame);
  const ref = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8c15a", emissive: PALETTE.accent, emissiveIntensity: 0, roughness: 0.5, metalness: 0.4 }), []);
  useLayoutEffect(() => {
    mat.emissiveIntensity = glow * 1.1;
  }, [glow, mat]);
  useLayoutEffect(() => {
    const im = ref.current;
    if (!im) return;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const u0 = 0.3;
    const u1 = 0.8;
    for (let i = 0; i < im.count; i++) {
      const u = u0 + ((u1 - u0) * i) / (im.count - 1);
      const p = TRACK.getPointAt(u).addScaledVector(up, 0.14);
      const tan = TRACK.getTangentAt(u);
      const look = new THREE.Matrix4().lookAt(p, p.clone().add(tan), up);
      q.setFromRotationMatrix(look);
      im.setMatrixAt(i, m.compose(p, q, new THREE.Vector3(1, 1, 1)));
    }
    im.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, TEETH]} material={mat} castShadow>
      <boxGeometry args={[0.05, 0.09, 0.2]} />
    </instancedMesh>
  );
};

export const TremScene = {
  Stage: () => <RackTeeth />,
  Overlay: ({ scene }: SceneProps) => {
    const { frame, pose, at, vis } = useSceneClock(scene);
    const progress = track("train.progress", frame);
    const up = new THREE.Vector3(0, 1, 0);
    const trainPos: [number, number, number] = (() => {
      const u = Math.min(1, Math.max(0, progress));
      const p = TRACK.getPointAt(u).addScaledVector(up, 0.9);
      return [p.x, p.y, p.z];
    })();
    const aTrem = vis(at(16) - 2, at(20) + 30);
    const aRack = vis(at(20) - 2, at(25) + 20);
    const a1884 = vis(at(25) - 2);
    const aPieces = vis(at(31) - 4);
    return (
      <>
        <WorldLabel pose={pose} point={trainPos} text="TREM DO CORCOVADO" appear={aTrem} offset={[0, -120]} accent={PALETTE.info} size={34} />
        <WorldLabel pose={pose} point={[trainPos[0], trainPos[1] - 0.3, trainPos[2]]} text="cremalheira" appear={aRack} offset={[-150, 70]} accent={PALETTE.accent} size={30} />
        <WorldLabel pose={pose} point={trainPos} text="1884" appear={a1884} offset={[150, -40]} accent={PALETTE.warning} size={48} />
        <DimLine pose={pose} a={[STATION.x, STATION.y + 0.4, STATION.z]} b={[trainPos[0], trainPos[1], trainPos[2]]} text="peças sobem de trem" appear={aPieces} color={PALETTE.positive} offset={[0, 60]} />
      </>
    );
  },
};
