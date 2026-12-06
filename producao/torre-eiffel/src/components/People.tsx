import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { isVisible, sceneAt, track } from "../data/scenes";
import { clamp, rand } from "../utils/animation";
import { MATTE, PALETTE } from "../theme";
import { SCENE_FRAMES } from "../utils/timing";
import { LEVEL1_Y } from "./towerConstants";
import { FigureSet, type FigurePose } from "./Figure";

// Figuras do diorama: multidão da Exposição de 1889 (e turistas de hoje, trilhas fair.on / city.modern) no tapete da
// torre, na aléia central e no 1º andar; operários da obra no terreno (cenas 4–6) e no pátio (cena 5); e a TURMA DE
// REBITES em close (fim da cena 6): andaime de madeira na borda leste do 1º andar, fornalha, o que aquece, o que segura
// a tenaz contra a cabeça do rebite e os dois que martelam — braços animados por matriz, função pura do frame.

const CREW_Y = LEVEL1_Y + 0.5; // piso do andaime (23,3), logo abaixo do bordo do 1º andar
const GIRDER_Y = LEVEL1_Y + 0.85; // viga de bordo sendo rebitada (23,65)
const GIRDER_X = 14.4;

const RivetCrew: React.FC<{ frame: number }> = ({ frame }) => {
  const glow = clamp(track("rivet.glow", frame, 0), 0, 1);
  const heat = 0.55 + 0.45 * glow;
  const swing = Math.sin((frame * Math.PI * 2) / 26);
  const swing2 = Math.sin((frame * Math.PI * 2) / 26 + Math.PI);
  const poses = useMemo<FigurePose[]>(() => [
    // o que segura a tenaz contra a cabeça do rebite, por dentro da plataforma
    { x: 13.4, y: LEVEL1_Y + 1.0, z: 3.5, yaw: Math.PI / 2, robe: 3, hat: 1, bend: 0.35, rArm: 1.35, rTool: 2, lArm: 1.1 },
    // os dois que martelam, no andaime por fora
    { x: 15.5, y: CREW_Y, z: 2.8, yaw: -Math.PI / 2 + 0.1, robe: 0, hat: 1, bend: 0.15 + 0.25 * swing, rArm: 2.3 - 1.25 * swing, rTool: 1, lArm: 1.2 },
    { x: 15.5, y: CREW_Y, z: 4.0, yaw: -Math.PI / 2 - 0.1, robe: 5, hat: 1, bend: 0.15 + 0.25 * swing2, rArm: 2.3 - 1.25 * swing2, rTool: 1, lArm: 1.2 },
    // o que aquece os rebites na fornalha (tenaz)
    { x: 15.3, y: CREW_Y, z: 4.75, yaw: -Math.PI / 2 - 0.5, robe: 1, hat: 1, bend: 0.2, rArm: 1.0 + 0.15 * swing, rTool: 2, lArm: 0.5 },
  ], [swing, swing2]);
  const mats = useMemo(
    () => ({
      wood: new THREE.MeshStandardMaterial({ color: PALETTE.wood, ...MATTE }),
      dark: new THREE.MeshStandardMaterial({ color: PALETTE.woodDark, ...MATTE }),
      iron: new THREE.MeshStandardMaterial({ color: PALETTE.ironDark, roughness: 0.6, metalness: 0.3, flatShading: true }),
      furnace: new THREE.MeshStandardMaterial({ color: "#5a4a44", roughness: 0.9, flatShading: true }),
      coal: new THREE.MeshStandardMaterial({ color: "#ff7a1f", emissive: new THREE.Color("#ff6a00"), emissiveIntensity: 1.4, flatShading: true }),
      rivet: new THREE.MeshStandardMaterial({ color: "#ffb347", emissive: new THREE.Color("#ff8c1a"), emissiveIntensity: 2, flatShading: true }),
      smoke: new THREE.MeshBasicMaterial({ color: PALETTE.smoke, transparent: true, opacity: 0.3, depthWrite: false }),
    }),
    [],
  );
  const rivetPos: [number, number, number] = [GIRDER_X + 0.25, GIRDER_Y, 3.5];
  return (
    <group>
      {/* andaime provisório na borda leste: pranchão, esteias e corrimão */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i}>
          <mesh position={[15.75, CREW_Y - 1.0, 0.5 + i * 1.6]} material={mats.dark} castShadow><boxGeometry args={[0.14, 2.0, 0.14]} /></mesh>
          <mesh position={[15.75, CREW_Y - 0.9, 0.5 + i * 1.6]} rotation={[0, 0, -0.75]} material={mats.wood}><boxGeometry args={[0.1, 2.2, 0.1]} /></mesh>
        </group>
      ))}
      <mesh position={[15.45, CREW_Y - 0.07, 3.7]} material={mats.wood} castShadow receiveShadow><boxGeometry args={[1.3, 0.14, 8.6]} /></mesh>
      <mesh position={[16.05, CREW_Y + 0.8, 3.7]} material={mats.dark}><boxGeometry args={[0.08, 0.08, 8.6]} /></mesh>
      {/* viga do bordo do 1º andar sendo rebitada + rebite ao rubro */}
      <mesh position={[GIRDER_X, GIRDER_Y, 3.7]} material={mats.iron} castShadow><boxGeometry args={[0.4, 0.4, 8.4]} /></mesh>
      <mesh position={rivetPos} material={mats.rivet}><sphereGeometry args={[0.1, 8, 6]} /></mesh>
      <pointLight position={rivetPos} color="#ff9a3a" intensity={1.4 * heat} distance={4} decay={2} />
      {/* fornalha de rebites (estufa a carvão) */}
      <group position={[15.8, CREW_Y, 5.35]}>
        <mesh position={[0, 0.26, 0]} material={mats.furnace} castShadow><cylinderGeometry args={[0.24, 0.28, 0.52, 10]} /></mesh>
        <mesh position={[0, 0.53, 0]} material={mats.coal}><cylinderGeometry args={[0.18, 0.18, 0.04, 10]} /></mesh>
        <pointLight position={[0, 0.9, 0]} color="#ff8a2a" intensity={1.6} distance={4} decay={2} />
        {[0, 1, 2].map((i) => {
          const u = ((frame / 30) * 0.35 + i / 3) % 1;
          const s = 0.1 + u * 0.32;
          return (
            <mesh key={i} position={[0.15 * u, 0.62 + u * 1.4, -0.1 * u]} material={mats.smoke} scale={[s, s, s]}>
              <sphereGeometry args={[1, 6, 5]} />
            </mesh>
          );
        })}
      </group>
      <FigureSet poses={poses} />
    </group>
  );
};

export const People: React.FC = () => {
  const frame = useCurrentFrame();
  const fair = clamp(track("fair.on", frame, 0), 0, 1);
  const modern = clamp(track("city.modern", frame, 0), 0, 1);
  const crowdK = Math.max(fair, modern * 0.9);
  const scene = sceneAt(frame).id;
  const build = clamp(track("tower.build", frame, 1), 0, 1);
  const crewOn = frame >= SCENE_FRAMES[5].from && frame < SCENE_FRAMES[6].from + 8;
  const siteOn = (scene === "scene-04-bases" || scene === "scene-06-montagem") && build < 0.98;
  const yardOn = isVisible("yard", frame);

  const crowd = useMemo<FigurePose[]>(() => {
    const out: FigurePose[] = [];
    for (let i = 0; i < 70; i++) {
      const a = rand(`ca:${i}`) * Math.PI * 2;
      const r = 27 + rand(`cr:${i}`) * 14;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x) < 6 && z > 30) continue;
      out.push({ x, y: 0, z, yaw: rand(`cy:${i}`) * Math.PI * 2, scale: 0.95 + rand(`cs:${i}`) * 0.15, robe: Math.floor(rand(`cb:${i}`) * 10), hat: rand(`ch:${i}`) > 0.45 ? 2 : 0 });
    }
    for (let i = 0; i < 26; i++) out.push({ x: (rand(`ia:${i}`) - 0.5) * 9, y: 0, z: 36 + i * 3.2 + rand(`iz:${i}`) * 2, yaw: Math.PI + (rand(`iy:${i}`) - 0.5), scale: 0.95, robe: Math.floor(rand(`ib:${i}`) * 10), hat: rand(`ih:${i}`) > 0.5 ? 2 : 0 });
    for (let i = 0; i < 28; i++) {
      const side = i % 4;
      const t = -13 + rand(`f1t:${i}`) * 26;
      const [x, z] = side === 0 ? [t, -13.4] : side === 1 ? [t, 13.4] : side === 2 ? [-13.4, t] : [13.4, t];
      out.push({ x, y: LEVEL1_Y + 1.0, z, yaw: rand(`f1y:${i}`) * Math.PI * 2, scale: 0.95, robe: Math.floor(rand(`f1b:${i}`) * 10), hat: rand(`f1h:${i}`) > 0.5 ? 2 : 0 });
    }
    return out;
  }, []);
  const crowdPoses = useMemo<FigurePose[]>(() => (crowdK <= 0.002 ? [] : crowd.map((p, i) => ({ ...p, scale: (p.scale ?? 1) * crowdK, x: p.x + Math.sin(frame / 37 + i) * 0.4, z: p.z + Math.cos(frame / 41 + i * 1.7) * 0.4 }))), [crowd, crowdK, frame]);
  const site = useMemo<FigurePose[]>(() => {
    if (!siteOn) return [];
    const out: FigurePose[] = [];
    for (let i = 0; i < 12; i++) {
      const a = rand(`sa:${i}`) * Math.PI * 2, r = 30 + rand(`sr:${i}`) * 12;
      out.push({ x: Math.cos(a) * r + Math.sin(frame / 30 + i) * 0.6, y: 0, z: Math.sin(a) * r, yaw: rand(`sy:${i}`) * 6.28, robe: Math.floor(rand(`sb:${i}`) * 6), hat: 1, rArm: 0.4, lArm: 0.3, rTool: i % 3 === 0 ? 3 : 0 });
    }
    return out;
  }, [siteOn, frame]);
  const yardCrew = useMemo<FigurePose[]>(() => {
    if (!yardOn) return [];
    return [
      { x: -6.6, y: 0, z: 84.9, yaw: 0.15, robe: 1, hat: 2, bend: 0.5, rArm: 1.2, lArm: 0.9 },
      { x: -4.1, y: 0, z: 86.3, yaw: -1.65, robe: 3, hat: 2, rArm: 1.5, lArm: 0.3 },
      { x: -11.5, y: 0, z: 74.5, yaw: 1.2, robe: 5, hat: 1, rArm: 0.6, lArm: 0.6 },
      { x: -9.5, y: 0, z: 82, yaw: -1.6, robe: 0, hat: 1, bend: 0.4, rArm: 1.2, rTool: 3 },
      { x: 1.5, y: 0, z: 82.5, yaw: 3.0, robe: 4, hat: 1, rArm: 0.5, lArm: 0.5 },
      { x: 9, y: 0, z: 66, yaw: -0.4, robe: 2, hat: 1, rArm: 0.9, lArm: 0.8 },
      { x: -1.5, y: 0, z: 73.5, yaw: 1.9, robe: 6, hat: 2, rArm: 1.9, lArm: 0.2 },
      { x: -17, y: 0, z: 62.5, yaw: 0.3, robe: 8, hat: 1, rArm: 0.4, lArm: 0.4, rTool: 3 },
    ];
  }, [yardOn]);

  return (
    <group>
      {crewOn ? <RivetCrew frame={frame} /> : null}
      <FigureSet poses={crowdPoses} />
      <FigureSet poses={site} />
      <FigureSet poses={yardCrew} />
    </group>
  );
};
