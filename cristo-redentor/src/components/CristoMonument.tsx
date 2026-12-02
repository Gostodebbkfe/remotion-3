import { useMemo } from "react";
import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { useCurrentFrame } from "remotion";
import { isVisible, track } from "../data/scenes";
import { MATTE, METAL, PALETTE } from "../theme";
import { clamp, lerp } from "../utils/animation";
import { Arrow3D } from "./Arrow3D";

// Monumento Cristo Redentor construído camada por camada no mesmo sistema de coordenadas:
// y = 0.00 -> topo da rocha de granito
// y = 0.00 .. 1.15 -> pedestal octogonal de 8 m (com chumbadores descendo até y = -1.0)
// y = 1.15 .. 5.35 -> estátua de 30 m (4 pilares, 12 platôs, coração no 8º, braços em y = 4.15 com 3.92 u de envergadura = 28 m)

export const CristoMonument: React.FC = () => {
  const frame = useCurrentFrame();

  // Cena 1: estátua maciça ingênua que pesa demais e racha
  const dummyDrop = track("dummy.drop", frame, 0);
  const dummyCrack = clamp(track("dummy.crack", frame, 0), 0, 1);
  const dummyTilt = (track("dummy.tilt", frame, 0) * Math.PI) / 180;
  const dummyFade = clamp(track("dummy.fade", frame, 1), 0, 1);

  // Cena 3: fundação direta na rocha + pedestal de 8 m
  const anchorsDrive = clamp(track("anchors.drive", frame, 0), 0, 1);
  const pedestalRise = clamp(track("pedestal.rise", frame, 0), 0, 1.15);
  const loadArrows = clamp(track("loadArrows.opacity", frame, 0), 0, 1);

  // Cena 4: esqueleto oco (4 pilares + 12 platôs + túnica raio-X)
  const pillarsGrow = clamp(track("pillars.grow", frame, 0), 0, 1);
  const decksReveal = clamp(track("decks.reveal", frame, 0), 0, 12);
  const tunicXray = clamp(track("tunic.xray", frame, 0), 0, 1);

  // Cena 5: braços de 28 m, viga-treliça em balanço, cabeça e mãos
  const windTorque = clamp(track("windTorque.show", frame, 0), 0, 1);
  const armTruss = clamp(track("armTruss.extend", frame, 0), 0, 1.15);
  const headHands = clamp(track("headHands.mount", frame, 0), 0, 1.15);
  const balanceGlow = clamp(track("balanceArrows.glow", frame, 0), 0, 1);

  // Cena 6: estresse térmico no concreto nu -> mosaico de pedra-sabão + lupa de triângulos
  const heatStress = clamp(track("heat.stress", frame, 0), 0, 1);
  const mosaicCover = clamp(track("mosaic.cover", frame, 0), 0, 1);
  const tileCallout = clamp(track("tileCallout.scale", frame, 0), 0, 1.15);

  // Cena 7: para-raios e aterramento
  const spdaInstall = clamp(track("spda.install", frame, 0), 0, 1.15);
  const bolt2 = clamp(track("bolt2.conduct", frame, 0), 0, 1);

  // Cena 8: corte lateral de manutenção, escadaria iluminada e escotilha técnica no ombro
  const maintCutaway = clamp(track("maint.cutaway", frame, 0), 0, 1);
  const stairsPath = clamp(track("stairs.pathProgress", frame, 0), 0, 1);
  const hatchOpen = clamp(track("hatch.open", frame, 0), 0, 1.15);
  const repairSparkle = clamp(track("repair.sparkle", frame, 0), 0, 1);

  // Cena 9: pulsos de síntese nas 5 soluções
  const summaryPulse = track("summary.pulse", frame, 0);
  const pulseAt = (idx: number) => {
    const d = summaryPulse - idx;
    return d > 0 && d < 1 ? Math.sin(d * Math.PI) * 0.48 : 0;
  };

  // Cabos de descida do para-raios até a rocha
  const cableCurves = useMemo(() => {
    const leftCable = new CatmullRomCurve3([
      new Vector3(-0.08, 5.45, -0.04),
      new Vector3(-0.34, 4.46, 0.14),
      new Vector3(-1.85, 4.39, 0.08),
      new Vector3(-0.62, 3.88, 0.24),
      new Vector3(-0.76, 1.35, 0.42),
      new Vector3(-1.02, 0.08, 0.56),
    ]);
    const rightCable = new CatmullRomCurve3([
      new Vector3(0.08, 5.45, -0.04),
      new Vector3(0.34, 4.46, 0.14),
      new Vector3(1.85, 4.39, 0.08),
      new Vector3(0.62, 3.88, 0.24),
      new Vector3(0.76, 1.35, 0.42),
      new Vector3(1.02, 0.08, 0.56),
    ]);
    return {
      leftGeo: new TubeGeometry(leftCable, 64, 0.017, 6, false),
      rightGeo: new TubeGeometry(rightCable, 64, 0.017, 6, false),
      leftCurve: leftCable,
      rightCurve: rightCable,
    };
  }, []);

  const pillarPositions: Array<[number, number]> = [
    [-0.24, -0.18],
    [0.24, -0.18],
    [-0.24, 0.18],
    [0.24, 0.18],
  ];

  const shellOpacity = mosaicCover > 0.01
    ? lerp(tunicXray, 1 - maintCutaway * 0.68, mosaicCover)
    : tunicXray;

  return (
    <group>
      {/* 1. TENTATIVA INGÊNUA (Cena 1): Estátua de pedra maciça que trinca no vento */}
      {isVisible("solidStatueDummy", frame) && dummyDrop > 0.001 && dummyFade > 0.001 ? (
        <group
          position={[0, (1 - Math.min(1, dummyDrop)) * 3.4 + 0.06, -0.1]}
          rotation={[0, 0, -dummyTilt]}
          scale={Math.min(1, dummyDrop * 1.2) * dummyFade}
        >
          {/* Bloco pesado bruto */}
          <mesh position={[0, 1.85, 0]} castShadow>
            <boxGeometry args={[1.35, 3.6, 1.05]} />
            <meshStandardMaterial color="#7b8088" transparent={dummyFade < 0.99} opacity={dummyFade} {...MATTE} />
          </mesh>
          <mesh position={[0, 3.15, 0]} castShadow>
            <boxGeometry args={[3.7, 0.62, 0.68]} />
            <meshStandardMaterial color="#7b8088" transparent={dummyFade < 0.99} opacity={dummyFade} {...MATTE} />
          </mesh>
          <mesh position={[0, 3.98, 0]} castShadow>
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#7b8088" transparent={dummyFade < 0.99} opacity={dummyFade} {...MATTE} />
          </mesh>
          {/* Fissuras vermelhas luminosas na base e nos braços */}
          {dummyCrack > 0.02 ? (
            <group>
              {[
                { pos: [0.15, 0.55, 0.54] as [number, number, number], rot: 0.42, h: 1.1 },
                { pos: [-0.22, 0.95, 0.54] as [number, number, number], rot: -0.35, h: 0.95 },
                { pos: [0.85, 3.12, 0.36] as [number, number, number], rot: 0.25, h: 0.62 },
                { pos: [-0.88, 3.12, 0.36] as [number, number, number], rot: -0.28, h: 0.62 },
              ].map((cr, idx) => (
                <mesh key={idx} position={cr.pos} rotation={[0, 0, cr.rot]} scale={[1, dummyCrack, 1]}>
                  <boxGeometry args={[0.07, cr.h, 0.05]} />
                  <meshStandardMaterial
                    color={PALETTE.negative}
                    emissive={PALETTE.dangerGlow}
                    emissiveIntensity={1.1}
                    {...MATTE}
                  />
                </mesh>
              ))}
            </group>
          ) : null}
        </group>
      ) : null}

      {/* 2. CHUMBADORES NA ROCHA DE GRANITO (Cena 3+) */}
      {isVisible("anchorRods", frame) && anchorsDrive > 0.01 ? (
        <group>
          {[-0.65, -0.22, 0.22, 0.65].map((ax, i) => {
            const h = 1.05 * anchorsDrive;
            return (
              <mesh key={i} position={[ax, 0.08 - h / 2, 0.08]} castShadow>
                <cylinderGeometry args={[0.055, 0.045, h, 8]} />
                <meshStandardMaterial
                  color={PALETTE.rebar}
                  emissive={PALETTE.copper}
                  emissiveIntensity={0.22 + pulseAt(0)}
                  {...METAL}
                />
              </mesh>
            );
          })}
        </group>
      ) : null}

      {/* Setas de dissipação de carga na rocha (Cena 3) */}
      {isVisible("loadArrows", frame) && loadArrows > 0.01 ? (
        <group>
          <Arrow3D from={[-0.55, 0.05, 0.22]} dir={[-0.25, -0.96, 0]} length={1.15} radius={0.055} color={PALETTE.positive} scale={loadArrows} />
          <Arrow3D from={[0, 0.05, 0.22]} dir={[0, -1, 0]} length={1.25} radius={0.055} color={PALETTE.positive} scale={loadArrows} />
          <Arrow3D from={[0.55, 0.05, 0.22]} dir={[0.25, -0.96, 0]} length={1.15} radius={0.055} color={PALETTE.positive} scale={loadArrows} />
        </group>
      ) : null}

      {/* 3. PEDESTAL OCTOGONAL DE CONCRETO ARMADO (8 METROS = 1.15 u3d) */}
      {isVisible("pedestal", frame) && pedestalRise > 0.01 ? (
        <group position={[0, 0.04, -0.1]} scale={[1, Math.min(1, pedestalRise), 1]}>
          {/* Base escalonada + corpo octogonal */}
          <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.18, 1.28, 0.28, 8]} />
            <meshStandardMaterial
              color={PALETTE.concreteDark}
              emissive={PALETTE.positive}
              emissiveIntensity={pulseAt(0)}
              {...MATTE}
            />
          </mesh>
          <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.92, 1.08, 0.82, 8]} />
            <meshStandardMaterial
              color={mosaicCover > 0.5 ? PALETTE.soapstone : PALETTE.concrete}
              emissive={PALETTE.positive}
              emissiveIntensity={pulseAt(0)}
              {...MATTE}
            />
          </mesh>
          {/* Porta da capela na base (1,60 m proporcional) */}
          <mesh position={[0, 0.42, 0.96]}>
            <boxGeometry args={[0.28, 0.42, 0.08]} />
            <meshStandardMaterial color={PALETTE.graniteDark} {...MATTE} />
          </mesh>
        </group>
      ) : null}

      {/* 4. ESQUELETO INTERNO OCO: 4 PILARES + CONTRAVENTAMENTOS + 12 PLATÔS + CORAÇÃO */}
      {isVisible("fourPillars", frame) && pillarsGrow > 0.01 ? (
        <group position={[0, 1.12, -0.1]}>
          {pillarPositions.map(([px, pz], idx) => {
            const h = 3.55 * pillarsGrow;
            return (
              <mesh key={idx} position={[px, h / 2, pz]} castShadow>
                <boxGeometry args={[0.11, h, 0.11]} />
                <meshStandardMaterial
                  color={PALETTE.concrete}
                  emissive={PALETTE.accent}
                  emissiveIntensity={0.14 + pulseAt(1)}
                  {...MATTE}
                />
              </mesh>
            );
          })}

          {/* Vigas diagonais de contraventamento */}
          {Array.from({ length: 6 }, (_, bi) => {
            const threshold = (bi + 1) / 6;
            if (pillarsGrow < threshold * 0.85) return null;
            const by = 0.3 + bi * 0.54;
            return (
              <mesh key={bi} position={[0, by, 0.18]} rotation={[0, 0, bi % 2 === 0 ? 0.62 : -0.62]}>
                <boxGeometry args={[0.58, 0.045, 0.045]} />
                <meshStandardMaterial color={PALETTE.rebar} {...METAL} />
              </mesh>
            );
          })}
        </group>
      ) : null}

      {/* 12 Platôs internos + escadaria metálica em zigue-zague + Coração no 8º nível */}
      {isVisible("twelveDecks", frame) && decksReveal > 0.05 ? (
        <group position={[0, 1.15, -0.1]}>
          {Array.from({ length: 12 }, (_, di) => {
            const active = clamp(decksReveal - di, 0, 1);
            if (active <= 0.01) return null;
            const dy = 0.24 + di * 0.275;
            const stairGlow = stairsPath > 0.01 && di / 11 <= stairsPath ? 0.75 : 0;
            return (
              <group key={di} position={[0, dy, 0]} scale={[active, 1, active]}>
                {/* Laje/platô interno */}
                <mesh>
                  <boxGeometry args={[0.66, 0.045, 0.5]} />
                  <meshStandardMaterial
                    color={stairGlow > 0 ? "#5ef28c" : PALETTE.concreteDark}
                    emissive={stairGlow > 0 ? "#5ef28c" : PALETTE.accent}
                    emissiveIntensity={stairGlow * 0.6 + pulseAt(1) * 0.5}
                    {...MATTE}
                  />
                </mesh>
                {/* Lance de escada metálica ligando os platôs */}
                {di < 11 ? (
                  <mesh
                    position={[di % 2 === 0 ? 0.06 : -0.06, 0.135, 0.08]}
                    rotation={[0, 0, di % 2 === 0 ? 0.68 : -0.68]}
                  >
                    <boxGeometry args={[0.36, 0.03, 0.12]} />
                    <meshStandardMaterial
                      color={stairGlow > 0 ? PALETTE.warning : PALETTE.copper}
                      emissive={PALETTE.warning}
                      emissiveIntensity={stairGlow * 0.7}
                      {...METAL}
                    />
                  </mesh>
                ) : null}
              </group>
            );
          })}

          {/* Coração esculpido no 8º platô (índice 7 -> dy ≈ 2.16 acima do pedestal) */}
          {decksReveal >= 8 ? (
            <mesh position={[0.04, 2.24, 0.16]} scale={0.16 + 0.02 * Math.sin(frame * 0.18)}>
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial
                color={PALETTE.soapstoneWarm}
                emissive="#ff6b6b"
                emissiveIntensity={0.55 + (stairsPath > 0.6 ? 0.45 : 0)}
                {...MATTE}
              />
            </mesh>
          ) : null}
        </group>
      ) : null}

      {/* 5. VIGA-TRELIÇA HORIZONTAL EM BALANÇO DOS BRAÇOS (28 m = 3.92 u3d) */}
      {isVisible("armCantileverTruss", frame) && armTruss > 0.01 ? (
        <group position={[0, 4.16, -0.1]} scale={[Math.min(1, armTruss), 1, 1]}>
          {/* Banzo superior e inferior de ombro a ombro até as mãos */}
          <mesh position={[0, 0.11, 0]} castShadow>
            <boxGeometry args={[3.72, 0.075, 0.18]} />
            <meshStandardMaterial
              color={PALETTE.rebar}
              emissive={PALETTE.positive}
              emissiveIntensity={0.28 + balanceGlow * 0.4 + pulseAt(2)}
              {...METAL}
            />
          </mesh>
          <mesh position={[0, -0.11, 0]} castShadow>
            <boxGeometry args={[3.52, 0.075, 0.18]} />
            <meshStandardMaterial
              color={PALETTE.rebar}
              emissive={PALETTE.positive}
              emissiveIntensity={0.28 + balanceGlow * 0.4 + pulseAt(2)}
              {...METAL}
            />
          </mesh>
          {/* Diagonais da treliça metálica/concreto */}
          {Array.from({ length: 12 }, (_, ti) => {
            const tx = -1.65 + ti * 0.3;
            return (
              <mesh key={ti} position={[tx, 0, 0]} rotation={[0, 0, ti % 2 === 0 ? 0.68 : -0.68]}>
                <boxGeometry args={[0.34, 0.045, 0.12]} />
                <meshStandardMaterial color={PALETTE.copper} {...METAL} />
              </mesh>
            );
          })}
        </group>
      ) : null}

      {/* Setas de torção do vento vs. equilíbrio dos braços (Cena 5) */}
      {isVisible("torsionArrows", frame) ? (
        <group position={[0, 4.16, 0.25]}>
          {windTorque > 0.01 ? (
            <>
              <Arrow3D from={[-1.78, 0.35, 0]} dir={[0, -1, 0.25]} length={0.95} radius={0.06} color={PALETTE.negative} scale={windTorque} />
              <Arrow3D from={[1.78, -0.35, 0]} dir={[0, 1, -0.25]} length={0.95} radius={0.06} color={PALETTE.negative} scale={windTorque} />
            </>
          ) : null}
          {balanceGlow > 0.01 ? (
            <>
              <Arrow3D from={[-1.55, 0.38, 0]} dir={[1, 0, 0]} length={1.25} radius={0.055} color={PALETTE.positive} scale={balanceGlow} />
              <Arrow3D from={[1.55, 0.38, 0]} dir={[-1, 0, 0]} length={1.25} radius={0.055} color={PALETTE.positive} scale={balanceGlow} />
            </>
          ) : null}
        </group>
      ) : null}

      {/* 6. SILHUETA ART DÉCO DO CRISTO (Raio-X -> Concreto Nu -> Mosaico de Pedra-Sabão) */}
      {(isVisible("tunicShell", frame) || isVisible("soapstoneMosaic", frame)) && (tunicXray > 0.01 || mosaicCover > 0.01) ? (
        <CristoBodyShell
          frame={frame}
          opacity={shellOpacity}
          mosaicCover={mosaicCover}
          heatStress={heatStress}
          maintCutaway={maintCutaway}
          headHands={Math.max(headHands, mosaicCover)}
          soapstoneGlow={pulseAt(3)}
        />
      ) : null}

      {/* Cabeça e mãos sempre visíveis após a montagem da Cena 5 (exceto quando já desenhadas na casca 100% revestida) */}
      {headHands > 0.01 && mosaicCover < 0.95 ? (
        <HeadAndHandsSolid scale={Math.min(1, headHands)} color={mosaicCover > 0.35 ? PALETTE.soapstoneWarm : PALETTE.concrete} />
      ) : null}

      {/* Lupa 3D de pastilhas triangulares de pedra-sabão (Cena 6) */}
      {isVisible("zoomCalloutTile", frame) && tileCallout > 0.01 ? (
        <SoapstoneZoomCallout scale={tileCallout} />
      ) : null}

      {/* 7. COROA DE PARA-RAIOS + CABOS DE ATERRAMENTO + DESCARGAS (Cena 7+) */}
      {isVisible("lightningCrown", frame) && spdaInstall > 0.01 ? (
        <group scale={[1, Math.min(1, spdaInstall), 1]}>
          {/* Coroa de hastes captoras na cabeça */}
          {[-0.22, -0.11, 0, 0.11, 0.22].map((hx, hi) => (
            <mesh key={hi} position={[hx, 5.52 + (2 - Math.abs(hi - 2)) * 0.03, -0.08]}>
              <cylinderGeometry args={[0.014, 0.02, 0.26, 6]} />
              <meshStandardMaterial
                color={PALETTE.copper}
                emissive={bolt2 > 0.02 ? PALETTE.lightning : PALETTE.copper}
                emissiveIntensity={0.35 + (bolt2 > 0.02 ? 0.9 : 0) + pulseAt(4)}
                {...METAL}
              />
            </mesh>
          ))}
          {/* Captores ao longo da linha superior dos braços */}
          {[-1.85, -1.35, -0.85, 0.85, 1.35, 1.85].map((ax, ai) => (
            <mesh key={ai} position={[ax, 4.46, -0.08]}>
              <cylinderGeometry args={[0.013, 0.018, 0.22, 6]} />
              <meshStandardMaterial
                color={PALETTE.copper}
                emissive={bolt2 > 0.02 ? PALETTE.lightning : PALETTE.copper}
                emissiveIntensity={0.35 + (bolt2 > 0.02 ? 0.9 : 0) + pulseAt(4)}
                {...METAL}
              />
            </mesh>
          ))}
          {/* Cabos condutores descendo até o aterramento na rocha */}
          <mesh geometry={cableCurves.leftGeo}>
            <meshStandardMaterial
              color={PALETTE.copper}
              emissive={bolt2 > 0.02 ? PALETTE.lightning : PALETTE.copper}
              emissiveIntensity={0.25 + (bolt2 > 0.02 ? 0.95 : 0) + pulseAt(4)}
              {...METAL}
            />
          </mesh>
          <mesh geometry={cableCurves.rightGeo}>
            <meshStandardMaterial
              color={PALETTE.copper}
              emissive={bolt2 > 0.02 ? PALETTE.lightning : PALETTE.copper}
              emissiveIntensity={0.25 + (bolt2 > 0.02 ? 0.95 : 0) + pulseAt(4)}
              {...METAL}
            />
          </mesh>
          {/* Pulso energético descendo pelos cabos até o solo */}
          {bolt2 > 0.02 && bolt2 < 0.99 ? (
            <>
              <mesh position={cableCurves.leftCurve.getPointAt(bolt2)}>
                <icosahedronGeometry args={[0.16, 1]} />
                <meshStandardMaterial color="#ffffff" emissive={PALETTE.lightning} emissiveIntensity={2.2} />
              </mesh>
              <mesh position={cableCurves.rightCurve.getPointAt(bolt2)}>
                <icosahedronGeometry args={[0.16, 1]} />
                <meshStandardMaterial color="#ffffff" emissive={PALETTE.lightning} emissiveIntensity={2.2} />
              </mesh>
            </>
          ) : null}
        </group>
      ) : null}

      {/* 8. ESCOTILHA TÉCNICA NO OMBRO E REPARO SEGURO (Cena 8) */}
      {isVisible("shoulderHatch", frame) && hatchOpen > 0.01 ? (
        <group position={[0.62, 4.42, -0.05]}>
          {/* Moldura da escotilha */}
          <mesh>
            <boxGeometry args={[0.34, 0.06, 0.3]} />
            <meshStandardMaterial color={PALETTE.graniteDark} {...METAL} />
          </mesh>
          {/* Tampa articulada abrindo */}
          <group position={[-0.16, 0.03, 0]} rotation={[0, 0, Math.min(1.15, hatchOpen * 1.05)]}>
            <mesh position={[0.16, 0.02, 0]}>
              <boxGeometry args={[0.32, 0.04, 0.28]} />
              <meshStandardMaterial color={PALETTE.soapstoneWarm} emissive={PALETTE.positive} emissiveIntensity={0.35} {...MATTE} />
            </mesh>
          </group>
          {/* Capacete/sinal luminoso de inspeção técnica segura */}
          <mesh position={[0.04, 0.22 * Math.min(1, hatchOpen), 0.02]} scale={Math.min(1, hatchOpen)}>
            <sphereGeometry args={[0.13, 10, 8]} />
            <meshStandardMaterial
              color={PALETTE.warning}
              emissive={repairSparkle > 0.05 ? "#5ef28c" : PALETTE.warning}
              emissiveIntensity={0.55 + repairSparkle * 0.8}
              {...MATTE}
            />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

// Casca escultórica Art Déco do Cristo Redentor (túnica plissada, mangas, peito, cabeça inclinada e mãos)
const CristoBodyShell: React.FC<{
  frame: number;
  opacity: number;
  mosaicCover: number;
  heatStress: number;
  maintCutaway: number;
  headHands: number;
  soapstoneGlow: number;
}> = ({ opacity, mosaicCover, heatStress, maintCutaway, headHands, soapstoneGlow }) => {
  const isTransparent = opacity < 0.97;
  const baseColor = mosaicCover > 0.45 ? PALETTE.soapstone : heatStress > 0.25 ? "#c98b78" : PALETTE.concrete;
  const emissiveColor = soapstoneGlow > 0.01 ? PALETTE.positive : heatStress > 0.2 ? PALETTE.negative : "#ffffff";
  const emissiveInt = soapstoneGlow > 0.01 ? soapstoneGlow : heatStress * 0.32 + mosaicCover * 0.06;

  return (
    <group position={[0, 0, -0.1]}>
      {/* Túnica Art Déco facetada (8 faces low-poly afunilando suavemente da base aos ombros) */}
      <mesh position={[0, 2.75, 0]} castShadow={!isTransparent} receiveShadow>
        <cylinderGeometry args={[0.56, 0.78, 3.25, 8, 1, maintCutaway > 0.15, 0, maintCutaway > 0.15 ? Math.PI * 1.45 : Math.PI * 2]} />
        <meshStandardMaterial
          color={baseColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveInt}
          transparent={isTransparent}
          opacity={opacity}
          depthWrite={!isTransparent}
          {...MATTE}
        />
      </mesh>

      {/* Manto transversal no peito (detalhe clássico Art Déco) */}
      <mesh position={[0, 3.65, 0.05]} rotation={[0, 0, -0.32]} castShadow={!isTransparent}>
        <boxGeometry args={[1.18, 0.48, 0.68]} />
        <meshStandardMaterial
          color={mosaicCover > 0.45 ? PALETTE.soapstoneWarm : baseColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveInt}
          transparent={isTransparent}
          opacity={opacity}
          depthWrite={!isTransparent}
          {...MATTE}
        />
      </mesh>

      {/* Mangas / Braços abertos de 28 m (3.92 u3d de ponta a ponta) */}
      <mesh position={[0, 4.16, 0]} castShadow={!isTransparent}>
        <boxGeometry args={[3.42, 0.46, 0.46]} />
        <meshStandardMaterial
          color={baseColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveInt}
          transparent={isTransparent}
          opacity={opacity}
          depthWrite={!isTransparent}
          {...MATTE}
        />
      </mesh>

      {/* Fissuras térmicas no concreto nu antes da pedra-sabão (Cena 6) */}
      {heatStress > 0.08 && mosaicCover < 0.4 ? (
        <group position={[0, 3.45, 0.42]}>
          {[-0.28, 0.05, 0.32].map((cx, ci) => (
            <mesh key={ci} position={[cx, ci * 0.22 - 0.15, 0]} rotation={[0, 0, ci % 2 === 0 ? 0.38 : -0.42]}>
              <boxGeometry args={[0.045, 0.55 * heatStress, 0.04]} />
              <meshStandardMaterial color={PALETTE.negative} emissive={PALETTE.dangerGlow} emissiveIntensity={1.0} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Faixa de varredura brilhante enquanto o mosaico de pedra-sabão veste a estátua */}
      {mosaicCover > 0.03 && mosaicCover < 0.97 ? (
        <mesh position={[0, lerp(5.3, 1.2, mosaicCover), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.05, 0.045, 8, 28]} />
          <meshStandardMaterial color={PALETTE.positive} emissive="#5ef28c" emissiveIntensity={1.5} transparent opacity={0.85} />
        </mesh>
      ) : null}

      {/* Cabeça e mãos quando integradas ao revestimento */}
      {headHands > 0.01 && mosaicCover >= 0.95 ? (
        <HeadAndHandsSolid scale={1} color={PALETTE.soapstoneWarm} />
      ) : null}
    </group>
  );
};

const HeadAndHandsSolid: React.FC<{ scale: number; color: string }> = ({ scale, color }) => (
  <group position={[0, 0, -0.1]}>
    {/* Pescoço + Cabeça Art Déco escalando a partir do próprio ombro */}
    <group position={[0, 4.88, 0.06]} rotation={[0.16, 0, 0]} scale={scale}>
      <mesh position={[0, -0.22, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.28, 0.28, 8]} />
        <meshStandardMaterial color={color} {...MATTE} />
      </mesh>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.26, 0.68, 8]} />
        <meshStandardMaterial color={color} {...MATTE} />
      </mesh>
      <mesh position={[0, 0.14, -0.06]} castShadow>
        <boxGeometry args={[0.64, 0.62, 0.36]} />
        <meshStandardMaterial color={color} {...MATTE} />
      </mesh>
    </group>

    {/* Mãos sólidas escalando localmente nas extremidades dos braços */}
    <mesh position={[-1.92, 4.16, 0.04]} rotation={[0, 0, 0.06]} scale={scale} castShadow>
      <boxGeometry args={[0.44, 0.24, 0.16]} />
      <meshStandardMaterial color={color} {...MATTE} />
    </mesh>
    <mesh position={[1.92, 4.16, 0.04]} rotation={[0, 0, -0.06]} scale={scale} castShadow>
      <boxGeometry args={[0.44, 0.24, 0.16]} />
      <meshStandardMaterial color={color} {...MATTE} />
    </mesh>
  </group>
);

// Detalhe ampliado das pastilhas triangulares de pedra-sabão sobre malha flexível (Cena 6)
const SoapstoneZoomCallout: React.FC<{ scale: number }> = ({ scale }) => {
  const tiles: Array<{ x: number; y: number; flip: boolean }> = [];
  for (let row = -1; row <= 1; row++) {
    for (let col = -2; col <= 2; col++) {
      tiles.push({ x: col * 0.21, y: row * 0.26, flip: (row + col) % 2 !== 0 });
    }
  }
  return (
    <group position={[0.48, 3.18, 0.85]} rotation={[0, -0.18, 0]} scale={Math.min(0.76, scale * 0.74)}>
      {/* Disco traseiro escuro da lupa técnica */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.08, 24]} />
        <meshStandardMaterial color={PALETTE.pedestalBase} {...MATTE} />
      </mesh>
      {/* Aro circular voltado para a câmera (plano XY) */}
      <mesh position={[0, 0, 0.04]}>
        <torusGeometry args={[0.7, 0.055, 8, 24]} />
        <meshStandardMaterial color={PALETTE.positive} emissive={PALETTE.positive} emissiveIntensity={0.4} {...METAL} />
      </mesh>
      {/* Malha de triângulos de pedra-sabão */}
      {tiles.map((t, i) => {
        if (Math.hypot(t.x, t.y) > 0.52) return null;
        return (
          <mesh
            key={i}
            position={[t.x, t.y, 0.06]}
            rotation={[Math.PI / 2, t.flip ? Math.PI : 0, 0]}
          >
            <cylinderGeometry args={[0.15, 0.15, 0.05, 3]} />
            <meshStandardMaterial color={i % 2 === 0 ? PALETTE.soapstoneWarm : PALETTE.soapstone} {...MATTE} />
          </mesh>
        );
      })}
    </group>
  );
};
