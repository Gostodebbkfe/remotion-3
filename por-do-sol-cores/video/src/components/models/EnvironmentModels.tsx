import type React from "react";
import { PALETTE } from "../../theme";
import { rand } from "../../utils/animation";

// Elementos do diorama noturno low-poly:
// - Pedestal em camadas (grama / sub-base / rocha) + estrada reta (+x, z=+3.2) com curva 90° à esquerda em x=+4.5 (-z)
// - Postes de luz com cone volumétrico e poça dourada no chão
// - Árvores multicamadas, casas detalhadas com janelas iluminadas/chaminé/cerca
// - Montanhas com cumes iluminados pelo luar, nuvens fofas e estrelas 3D

/** Enrola x continuamente dentro de [-half, +half] para efeito de parallax scroll suave. */
export const wrapX = (baseX: number, offset: number, halfSpan = 10.2) => {
  const span = halfSpan * 2;
  return ((((baseX - offset) + halfSpan) % span) + span) % span - halfSpan;
};

export const PedestalAndRoad: React.FC<{
  showRoad?: boolean;
  scrollOffset?: number;
  layerHighlight?: number;
  glow?: number;
}> = ({ showRoad = true, scrollOffset = 0, layerHighlight = 0, glow = 0 }) => {
  // Faixas tracejadas deslizam durante o tracking
  const dashCount = 13;
  const dashes = Array.from({ length: dashCount }, (_, i) => wrapX(-9.2 + i * 1.6, scrollOffset, 9.6));

  return (
    <group>
      {/* ==================== PEDESTAL EM 3 CAMADAS ==================== */}
      {/* Rocha escura inferior */}
      <mesh position={[0, -0.82, -0.3]} receiveShadow>
        <boxGeometry args={[21.4, 0.92, 13.8]} />
        <meshStandardMaterial color={PALETTE.pedestalDeep} roughness={0.96} flatShading />
      </mesh>
      {/* Sub-base intermediária de concreto/terra */}
      <mesh position={[0, -0.24, -0.3]} receiveShadow>
        <boxGeometry args={[21.8, 0.28, 14.2]} />
        <meshStandardMaterial color={PALETTE.pedestalSub} roughness={0.92} flatShading />
      </mesh>
      {/* Tampo de grama noturna */}
      <mesh position={[0, -0.05, -0.3]} receiveShadow>
        <boxGeometry args={[22.0, 0.12, 14.4]} />
        <meshStandardMaterial color={PALETTE.pedestalTop} roughness={0.92} flatShading />
      </mesh>
      {/* Filete luminoso sutil na borda do pedestal (acende no fechamento) */}
      {glow > 0.02 ? (
        <mesh position={[0, -0.11, 6.92]}>
          <boxGeometry args={[22.05, 0.08, 0.06]} />
          <meshBasicMaterial color="#4fdcff" transparent opacity={0.45 * glow} />
        </mesh>
      ) : null}

      {/* Faixas sutis de profundidade no gramado (destacam-se na s6 — 3 camadas de paralaxe!) */}
      <mesh position={[0, 0.015, 0.25]} receiveShadow>
        <boxGeometry args={[21.8, 0.015, 2.3]} />
        <meshStandardMaterial
          color={PALETTE.pedestalGrassAlt}
          emissive={PALETTE.rayPost}
          emissiveIntensity={0.28 * layerHighlight}
          roughness={0.92}
          flatShading
        />
      </mesh>
      <mesh position={[0, 0.015, -2.55]} receiveShadow>
        <boxGeometry args={[21.8, 0.015, 3.1]} />
        <meshStandardMaterial
          color="#1d3538"
          emissive={PALETTE.rayHouse}
          emissiveIntensity={0.24 * layerHighlight}
          roughness={0.92}
          flatShading
        />
      </mesh>
      <mesh position={[0, 0.015, -5.6]} receiveShadow>
        <boxGeometry args={[21.8, 0.015, 3.1]} />
        <meshStandardMaterial
          color="#1a2c3d"
          emissive={PALETTE.rayMountain}
          emissiveIntensity={0.26 * layerHighlight}
          roughness={0.92}
          flatShading
        />
      </mesh>

      {showRoad ? (
        <group>
          {/* ==================== ESTRADA RETA (+x, z=+3.2) ==================== */}
          <mesh position={[0, 0.025, 3.2]} receiveShadow>
            <boxGeometry args={[22.0, 0.04, 2.65]} />
            <meshStandardMaterial color={PALETTE.asphalt} roughness={0.9} flatShading />
          </mesh>
          {/* Bordas sutis de sarjeta */}
          <mesh position={[0, 0.046, 1.92]} receiveShadow>
            <boxGeometry args={[22.0, 0.01, 0.1]} />
            <meshStandardMaterial color={PALETTE.asphaltEdge} roughness={0.85} flatShading />
          </mesh>
          <mesh position={[0, 0.046, 4.48]} receiveShadow>
            <boxGeometry args={[22.0, 0.01, 0.1]} />
            <meshStandardMaterial color={PALETTE.asphaltEdge} roughness={0.85} flatShading />
          </mesh>

          {/* Calçada frontal (z = +4.95) com lajotas */}
          <mesh position={[0, 0.06, 5.05]} receiveShadow>
            <boxGeometry args={[22.0, 0.11, 1.05]} />
            <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0, 0.075, 4.56]} receiveShadow>
            <boxGeometry args={[22.0, 0.12, 0.12]} />
            <meshStandardMaterial color={PALETTE.sidewalkCurb} roughness={0.84} flatShading />
          </mesh>

          {/* Calçada traseira (z = +1.45), interrompida na esquina da curva 90° (x ∈ [3.35, 5.65]) */}
          <mesh position={[-3.82, 0.06, 1.45]} receiveShadow>
            <boxGeometry args={[14.35, 0.11, 0.92]} />
            <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.88} flatShading />
          </mesh>
          <mesh position={[-3.82, 0.075, 1.88]} receiveShadow>
            <boxGeometry args={[14.35, 0.12, 0.12]} />
            <meshStandardMaterial color={PALETTE.sidewalkCurb} roughness={0.84} flatShading />
          </mesh>
          <mesh position={[8.32, 0.06, 1.45]} receiveShadow>
            <boxGeometry args={[5.35, 0.11, 0.92]} />
            <meshStandardMaterial color={PALETTE.sidewalk} roughness={0.88} flatShading />
          </mesh>
          <mesh position={[8.32, 0.075, 1.88]} receiveShadow>
            <boxGeometry args={[5.35, 0.12, 0.12]} />
            <meshStandardMaterial color={PALETTE.sidewalkCurb} roughness={0.84} flatShading />
          </mesh>

          {/* Faixas amarelas tracejadas da pista reta */}
          {dashes.map((dx, i) =>
            Math.abs(dx - 4.5) < 1.1 && scrollOffset === 0 ? null : (
              <mesh key={`d-${i}`} position={[dx, 0.049, 3.2]}>
                <boxGeometry args={[0.85, 0.008, 0.11]} />
                <meshStandardMaterial color={PALETTE.roadStripe} emissive="#f8c815" emissiveIntensity={0.18} roughness={0.7} />
              </mesh>
            ),
          )}

          {/* ==================== RAMO DA CURVA 90° (x=+4.5, rumo a -z) ==================== */}
          <mesh position={[4.5, 0.028, -1.65]} receiveShadow>
            <boxGeometry args={[2.3, 0.04, 7.2]} />
            <meshStandardMaterial color={PALETTE.asphalt} roughness={0.9} flatShading />
          </mesh>
          {/* Meio-fio lateral do ramo -z */}
          {[-1.22, 1.22].map((ox, i) => (
            <mesh key={`mc-${i}`} position={[4.5 + ox, 0.065, -2.0]} receiveShadow>
              <boxGeometry args={[0.16, 0.11, 6.2]} />
              <meshStandardMaterial color={PALETTE.sidewalkCurb} roughness={0.84} flatShading />
            </mesh>
          ))}
          {/* Faixas tracejadas do ramo -z */}
          {[0.8, -0.6, -2.0, -3.4, -4.6].map((dz, i) => (
            <mesh key={`dz-${i}`} position={[4.5, 0.051, dz]}>
              <boxGeometry args={[0.11, 0.008, 0.78]} />
              <meshStandardMaterial color={PALETTE.roadStripe} emissive="#f8c815" emissiveIntensity={0.18} roughness={0.7} />
            </mesh>
          ))}
          {/* Faixa de pedestres discreta antes da curva */}
          {[-0.75, -0.37, 0, 0.37, 0.75].map((cz, i) => (
            <mesh key={`cw-${i}`} position={[2.8, 0.05, 3.2 + cz]}>
              <boxGeometry args={[0.58, 0.008, 0.2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
            </mesh>
          ))}

          {/* ==================== MOBILIÁRIO URBANO (dá vida e escala no gancho!) ==================== */}
          {/* Banco de madeira perto do walkerA (x=-4.1, z=+1.42) */}
          <group position={[-4.1, 0.11, 1.38]}>
            <mesh position={[0, 0.28, 0]} castShadow>
              <boxGeometry args={[1.15, 0.06, 0.34]} />
              <meshStandardMaterial color="#8c5a3c" roughness={0.88} flatShading />
            </mesh>
            <mesh position={[0, 0.5, -0.14]} rotation={[-0.18, 0, 0]} castShadow>
              <boxGeometry args={[1.15, 0.26, 0.055]} />
              <meshStandardMaterial color="#9e6847" roughness={0.88} flatShading />
            </mesh>
            {[-0.45, 0.45].map((lx, i) => (
              <mesh key={i} position={[lx, 0.14, 0]} castShadow>
                <boxGeometry args={[0.08, 0.28, 0.32]} />
                <meshStandardMaterial color="#2c3545" roughness={0.75} flatShading />
              </mesh>
            ))}
          </group>

          {/* Hidrante vermelho na calçada perto do gancho (x=-1.1, z=+1.65) */}
          <group position={[-1.1, 0.11, 1.66]}>
            <mesh position={[0, 0.19, 0]} castShadow>
              <cylinderGeometry args={[0.075, 0.095, 0.38, 7]} />
              <meshStandardMaterial color="#d63842" roughness={0.72} flatShading />
            </mesh>
            <mesh position={[0, 0.4, 0]} castShadow>
              <coneGeometry args={[0.09, 0.1, 7]} />
              <meshStandardMaterial color="#ef476f" roughness={0.7} flatShading />
            </mesh>
            <mesh position={[0, 0.26, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.032, 0.032, 0.22, 6]} />
              <meshStandardMaterial color="#cbd5e1" roughness={0.5} flatShading />
            </mesh>
          </group>

          {/* Lixeira metálica urbana (x=-3.2, z=+1.56) */}
          <group position={[-3.2, 0.11, 1.56]}>
            <mesh position={[0, 0.26, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.11, 0.52, 8]} />
              <meshStandardMaterial color="#475569" roughness={0.75} flatShading />
            </mesh>
            <mesh position={[0, 0.54, 0]}>
              <torusGeometry args={[0.14, 0.02, 5, 8]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.5} flatShading />
            </mesh>
          </group>

          {/* Placa amarela de curva 90° na esquina (x=+5.95, z=+1.5) */}
          <group position={[5.95, 0.11, 1.52]}>
            <mesh position={[0, 0.72, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.045, 1.44, 6]} />
              <meshStandardMaterial color="#94a3b8" roughness={0.6} flatShading />
            </mesh>
            <mesh position={[0, 1.42, 0]} rotation={[0, 0, Math.PI / 4]} castShadow>
              <boxGeometry args={[0.42, 0.42, 0.045]} />
              <meshStandardMaterial color="#f8c815" emissive="#f8c815" emissiveIntensity={0.22} roughness={0.65} flatShading />
            </mesh>
            {/* Seta preta desenhada na placa */}
            <mesh position={[0.03, 1.38, 0.028]}>
              <boxGeometry args={[0.06, 0.16, 0.01]} />
              <meshBasicMaterial color="#111827" />
            </mesh>
            <mesh position={[-0.03, 1.45, 0.028]}>
              <boxGeometry args={[0.16, 0.06, 0.01]} />
              <meshBasicMaterial color="#111827" />
            </mesh>
          </group>
        </group>
      ) : null}
    </group>
  );
};

export const LampPostModel: React.FC<{
  position: [number, number, number];
  hero?: boolean;
  highlight?: number;
  withLight?: boolean;
}> = ({ position, hero = false, highlight = 0, withLight = false }) => (
  <group position={position}>
    {/* Anel pulsante no chão quando o poste herói é foco (s5–s6) */}
    {hero && highlight > 0.02 ? (
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.62, 18]} />
        <meshBasicMaterial color={PALETTE.rayPost} transparent opacity={0.8 * highlight} side={2} />
      </mesh>
    ) : null}

    {/* Base octogonal de concreto */}
    <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.14, 0.2, 0.32, 8]} />
      <meshStandardMaterial color={PALETTE.lampDark} roughness={0.85} flatShading />
    </mesh>
    {/* Anel decorativo */}
    <mesh position={[0, 0.34, 0]}>
      <cylinderGeometry args={[0.12, 0.15, 0.08, 8]} />
      <meshStandardMaterial color={PALETTE.lampSteel} roughness={0.65} flatShading />
    </mesh>
    {/* Mastro cônico */}
    <mesh position={[0, 1.48, 0]} castShadow>
      <cylinderGeometry args={[0.055, 0.095, 2.24, 7]} />
      <meshStandardMaterial color={hero ? "#8494aa" : PALETTE.lampSteel} roughness={0.62} flatShading />
    </mesh>
    {/* Faixa refletiva vermelha no poste herói */}
    {hero ? (
      <mesh position={[0, 1.15, 0]}>
        <cylinderGeometry args={[0.088, 0.092, 0.22, 7]} />
        <meshStandardMaterial
          color={PALETTE.rayPost}
          emissive={PALETTE.rayPost}
          emissiveIntensity={0.35 + highlight * 0.8}
          roughness={0.5}
          flatShading
        />
      </mesh>
    ) : null}
    {/* Braço superior voltado para a pista (+z) */}
    <mesh position={[0, 2.58, 0.24]} rotation={[Math.PI / 2 - 0.16, 0, 0]} castShadow>
      <cylinderGeometry args={[0.04, 0.05, 0.62, 6]} />
      <meshStandardMaterial color={PALETTE.lampSteel} roughness={0.62} flatShading />
    </mesh>
    {/* Cúpula da luminária */}
    <mesh position={[0, 2.56, 0.56]} castShadow>
      <coneGeometry args={[0.24, 0.16, 7]} />
      <meshStandardMaterial color={PALETTE.lampDark} roughness={0.7} flatShading />
    </mesh>
    {/* Lâmpada quente brilhante */}
    <mesh position={[0, 2.46, 0.56]}>
      <dodecahedronGeometry args={[0.135, 0]} />
      <meshStandardMaterial
        color="#fff6cc"
        emissive={PALETTE.lampGlow}
        emissiveIntensity={2.1}
        roughness={0.2}
        flatShading
      />
    </mesh>
    {/* Cone volumétrico de luz amarela suave */}
    <mesh position={[0, 1.24, 0.58]}>
      <coneGeometry args={[1.08, 2.38, 12, 1, true]} />
      <meshBasicMaterial color={PALETTE.lampGlow} transparent opacity={0.11} depthWrite={false} side={2} />
    </mesh>
    {/* Poça de luz no asfalto */}
    <mesh position={[0, 0.018, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[1.08, 14]} />
      <meshBasicMaterial color={PALETTE.lampGlow} transparent opacity={0.16} depthWrite={false} />
    </mesh>
    {withLight ? <pointLight position={[0, 2.25, 0.65]} color="#ffd480" intensity={1.9} distance={7.5} decay={1.6} /> : null}
  </group>
);

export const TreeModel: React.FC<{
  position: [number, number, number];
  scale?: number;
  variant?: "pine" | "round";
}> = ({ position, scale = 1, variant = "round" }) => (
  <group position={position} scale={scale}>
    {/* Sombra no chão */}
    <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.72, 12]} />
      <meshBasicMaterial color="#071018" transparent opacity={0.35} depthWrite={false} />
    </mesh>
    {/* Tronco com base alargada */}
    <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.11, 0.19, 0.92, 6]} />
      <meshStandardMaterial color={PALETTE.treeBark} roughness={0.95} flatShading />
    </mesh>
    {variant === "pine" ? (
      <>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <coneGeometry args={[0.78, 1.05, 7]} />
          <meshStandardMaterial color={PALETTE.treeLeaf1} roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0, 1.62, 0]} rotation={[0, 0.45, 0]} castShadow>
          <coneGeometry args={[0.6, 0.9, 7]} />
          <meshStandardMaterial color={PALETTE.treeLeaf2} roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0, 2.1, 0]} rotation={[0, 0.9, 0]} castShadow>
          <coneGeometry args={[0.4, 0.72, 7]} />
          <meshStandardMaterial color={PALETTE.treeLeaf3} roughness={0.86} flatShading />
        </mesh>
      </>
    ) : (
      <>
        <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.66, 0]} />
          <meshStandardMaterial color={PALETTE.treeLeaf1} roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.36, 1.12, 0.18]} castShadow>
          <dodecahedronGeometry args={[0.44, 0]} />
          <meshStandardMaterial color={PALETTE.treeLeaf2} roughness={0.88} flatShading />
        </mesh>
        <mesh position={[-0.34, 1.18, -0.15]} castShadow>
          <dodecahedronGeometry args={[0.46, 0]} />
          <meshStandardMaterial color={PALETTE.treeLeaf2} roughness={0.88} flatShading />
        </mesh>
        <mesh position={[0.04, 1.68, 0.05]} castShadow>
          <dodecahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color={PALETTE.treeLeaf3} roughness={0.86} flatShading />
        </mesh>
      </>
    )}
  </group>
);

export const HouseModel: React.FC<{
  position: [number, number, number];
  scale?: number;
  wallColor?: string;
  roofColor?: string;
  hero?: boolean;
  highlight?: number;
}> = ({
  position,
  scale = 1,
  wallColor = PALETTE.houseWallA,
  roofColor = PALETTE.houseRoofA,
  hero = false,
  highlight = 0,
}) => (
  <group position={position} scale={scale}>
    {hero && highlight > 0.02 ? (
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.25, 1.5, 20]} />
        <meshBasicMaterial color={PALETTE.rayHouse} transparent opacity={0.75 * highlight} side={2} />
      </mesh>
    ) : null}
    {/* Fundação de pedra */}
    <mesh position={[0, 0.1, 0]} receiveShadow>
      <boxGeometry args={[2.02, 0.2, 1.58]} />
      <meshStandardMaterial color="#253247" roughness={0.94} flatShading />
    </mesh>
    {/* Corpo da casa */}
    <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.88, 1.22, 1.44]} />
      <meshStandardMaterial
        color={wallColor}
        emissive={hero ? PALETTE.rayHouse : "#000000"}
        emissiveIntensity={hero ? 0.18 * highlight : 0}
        roughness={0.88}
        flatShading
      />
    </mesh>
    {/* Telhado de duas águas com beirais */}
    <mesh position={[0, 1.72, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1.12, 0.75, 0.88]} castShadow receiveShadow>
      <coneGeometry args={[1.48, 1.15, 4]} />
      <meshStandardMaterial color={roofColor} roughness={0.84} flatShading />
    </mesh>
    {/* Chaminé */}
    <mesh position={[0.52, 1.92, -0.24]} castShadow>
      <boxGeometry args={[0.24, 0.56, 0.24]} />
      <meshStandardMaterial color="#59414a" roughness={0.92} flatShading />
    </mesh>
    <mesh position={[0.52, 2.22, -0.24]}>
      <boxGeometry args={[0.3, 0.07, 0.3]} />
      <meshStandardMaterial color="#3b2b33" roughness={0.9} flatShading />
    </mesh>
    {/* Porta frontal + degrau + toldo + luz de varanda */}
    <mesh position={[0, 0.48, 0.735]}>
      <boxGeometry args={[0.38, 0.62, 0.04]} />
      <meshStandardMaterial color="#6e4736" roughness={0.86} flatShading />
    </mesh>
    <mesh position={[0, 0.14, 0.84]}>
      <boxGeometry args={[0.52, 0.12, 0.24]} />
      <meshStandardMaterial color="#64748b" roughness={0.9} flatShading />
    </mesh>
    <mesh position={[0, 0.85, 0.86]} rotation={[0.3, 0, 0]} castShadow>
      <boxGeometry args={[0.58, 0.06, 0.28]} />
      <meshStandardMaterial color={roofColor} roughness={0.82} flatShading />
    </mesh>
    <mesh position={[0.26, 0.72, 0.75]}>
      <sphereGeometry args={[0.04, 6, 6]} />
      <meshBasicMaterial color="#ffe599" />
    </mesh>
    {/* 2 janelas frontais iluminadas com moldura e cruz */}
    {[-0.55, 0.55].map((wx, i) => (
      <group key={`wf-${i}`} position={[wx, 0.84, 0.73]}>
        <mesh>
          <boxGeometry args={[0.42, 0.44, 0.03]} />
          <meshStandardMaterial color={PALETTE.houseTrim} roughness={0.75} flatShading />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <boxGeometry args={[0.33, 0.35, 0.02]} />
          <meshStandardMaterial
            color="#fff2bd"
            emissive={PALETTE.windowWarm}
            emissiveIntensity={1.25}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0, 0.028]}>
          <boxGeometry args={[0.33, 0.03, 0.01]} />
          <meshBasicMaterial color={PALETTE.houseTrim} />
        </mesh>
        <mesh position={[0, 0, 0.028]}>
          <boxGeometry args={[0.03, 0.35, 0.01]} />
          <meshBasicMaterial color={PALETTE.houseTrim} />
        </mesh>
      </group>
    ))}
    {/* Arbustinhos na frente */}
    {[-0.78, 0.78].map((bx, i) => (
      <mesh key={`bu-${i}`} position={[bx, 0.22, 0.84]} castShadow>
        <dodecahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color={PALETTE.treeLeaf2} roughness={0.9} flatShading />
      </mesh>
    ))}
  </group>
);

export const MountainPeak: React.FC<{
  position: [number, number, number];
  radius: number;
  height: number;
  color: string;
  rotationY?: number;
  snow?: boolean;
  highlight?: number;
}> = ({ position, radius, height, color, rotationY = 0, snow = true, highlight = 0 }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
      <coneGeometry args={[radius, height, 6]} />
      <meshStandardMaterial
        color={color}
        emissive={PALETTE.rayMountain}
        emissiveIntensity={0.2 * highlight}
        roughness={0.95}
        flatShading
      />
    </mesh>
    {snow ? (
      <mesh position={[0, height * 0.82, 0]}>
        <coneGeometry args={[radius * 0.38, height * 0.38, 6]} />
        <meshStandardMaterial
          color={PALETTE.mountainSnow}
          emissive="#c7daf5"
          emissiveIntensity={0.14}
          roughness={0.86}
          flatShading
        />
      </mesh>
    ) : null}
  </group>
);

export const CloudCluster: React.FC<{
  position: [number, number, number];
  scale?: number;
  opacity?: number;
}> = ({ position, scale = 1, opacity = 0.94 }) => (
  <group position={position} scale={scale}>
    {[
      [0, 0.14, 0, 0.82, PALETTE.cloudTop],
      [-0.72, -0.02, 0.08, 0.62, PALETTE.cloudBot],
      [0.74, 0.0, -0.04, 0.64, PALETTE.cloudBot],
      [-0.28, -0.1, 0.28, 0.54, PALETTE.cloudBot],
      [0.34, 0.22, 0.12, 0.56, PALETTE.cloudTop],
    ].map(([x, y, z, r, col], i) => (
      <mesh key={i} position={[x as number, y as number, z as number]} scale={[1.15, 0.68, 0.85]}>
        <icosahedronGeometry args={[r as number, 0]} />
        <meshStandardMaterial
          color={col as string}
          emissive="#6f8fc2"
          emissiveIntensity={0.14}
          roughness={0.95}
          transparent={opacity < 1}
          opacity={opacity}
          flatShading
        />
      </mesh>
    ))}
  </group>
);

const STARS_3D = Array.from({ length: 110 }, (_, i) => ({
  pos: [
    (rand(`s3x-${i}`) - 0.5) * 62,
    -6 + rand(`s3y-${i}`) * 34,
    -18 - rand(`s3z-${i}`) * 36,
  ] as [number, number, number],
  r: 0.055 + rand(`s3r-${i}`) * 0.11,
  phase: rand(`s3p-${i}`) * Math.PI * 2,
  color: i % 6 === 0 ? "#ffe5a3" : i % 4 === 0 ? "#bae6fd" : "#ffffff",
}));

export const StarField3D: React.FC<{ frame: number; boost?: number }> = ({ frame, boost = 0.6 }) => (
  <group>
    {STARS_3D.map((st, i) => {
      const tw = 0.65 + 0.35 * Math.sin(frame * 0.08 + st.phase);
      const sc = st.r * (0.75 + 0.55 * boost) * tw;
      return (
        <mesh key={i} position={st.pos} scale={sc}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color={st.color} transparent opacity={Math.min(1, (0.45 + 0.55 * boost) * tw)} />
        </mesh>
      );
    })}
  </group>
);
