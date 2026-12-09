// Machu Picchu — mundo 3D (v0: massas gerais para validar câmeras; detalhamento na Fase 1b-2).
// Um canvas só: a crista, o cânion do Urubamba, os terraços, o setor urbano e a água vivem aqui e
// leem as trilhas globais via track()/isVisible(). 1 u3d = 1 m; y = 0 no platô (ver siteConstants).
import { track } from "../data/scenes";
import { CITY, HUAYNA, MACHU_MTN, RIVER_Y, TERRACES_S } from "./siteConstants";

const Ridge: React.FC = () => (
  <group>
    {/* platô da crista */}
    <mesh position={[0, -14, 0]}>
      <boxGeometry args={[300, 28, 420]} />
      <meshStandardMaterial color="#7a8f5a" roughness={1} />
    </mesh>
    {/* Huayna Picchu (norte) e montanha Machu (sul) */}
    <mesh position={[HUAYNA.x, HUAYNA.y / 2 - 20, HUAYNA.z]}>
      <coneGeometry args={[HUAYNA.r, HUAYNA.y + 20, 7]} />
      <meshStandardMaterial color="#5d7a48" roughness={1} />
    </mesh>
    <mesh position={[MACHU_MTN.x, MACHU_MTN.y / 2 - 20, MACHU_MTN.z]}>
      <coneGeometry args={[MACHU_MTN.r, MACHU_MTN.y + 20, 7]} />
      <meshStandardMaterial color="#54713f" roughness={1} />
    </mesh>
    {/* paredes do cânion + rio Urubamba lá embaixo */}
    <mesh position={[0, RIVER_Y / 2 - 20, 0]}>
      <boxGeometry args={[700, 460, 760]} />
      <meshStandardMaterial color="#4c5f3c" roughness={1} />
    </mesh>
    <mesh position={[0, RIVER_Y + 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[900, 900]} />
      <meshStandardMaterial color="#3f7f8c" roughness={0.4} />
    </mesh>
  </group>
);

const Terraces: React.FC = () => {
  const build = track("terraces.build", 0, 1);
  const n = TERRACES_S.n;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const p = Math.min(1, Math.max(0, build * n - i));
        if (p <= 0.01) return null;
        const z = TERRACES_S.z0 + ((i + 0.5) * (TERRACES_S.z1 - TERRACES_S.z0)) / n;
        return (
          <mesh key={i} position={[0, -1 - i * 2.2, z]} scale={[1, Math.max(0.01, p), 1]}>
            <boxGeometry args={[240 - i * 10, 2.6, (TERRACES_S.z1 - TERRACES_S.z0) / n]} />
            <meshStandardMaterial color={i % 2 ? "#6f8a52" : "#79955b"} roughness={1} />
          </mesh>
        );
      })}
    </group>
  );
};

const City: React.FC = () => {
  const rise = track("city.rise", 0, 1);
  if (rise <= 0.01) return null;
  return (
    <group scale={[1, Math.max(0.01, rise), 1]}>
      <mesh position={[0, 2, -20]}>
        <boxGeometry args={[CITY.x1 - CITY.x0, 4, CITY.z1 - CITY.z0]} />
        <meshStandardMaterial color="#b9b2a4" roughness={0.9} />
      </mesh>
    </group>
  );
};

export const World: React.FC = () => (
  <group>
    <Ridge />
    <Terraces />
    <City />
  </group>
);
