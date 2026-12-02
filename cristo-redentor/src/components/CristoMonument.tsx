import { useMemo } from "react";
import { CatmullRomCurve3, ExtrudeGeometry, Shape, TubeGeometry, Vector3 } from "three";
import { useCurrentFrame } from "remotion";
import { isVisible, track } from "../data/scenes";
import { MATTE, METAL, PALETTE } from "../theme";
import { clamp, lerp } from "../utils/animation";
import { Arrow3D } from "./Arrow3D";

// Monumento Cristo Redentor construído camada por camada no mesmo sistema de coordenadas:
// y = 0.00 -> topo da rocha de granito / mirante
// y = 0.00 .. 1.15 -> pedestal octogonal escalonado de 8 m (com chumbadores descendo até y = -1.0 e Capela N. Sra. Aparecida)
// y = 1.15 .. 5.35 -> estátua Art Déco de 30 m (4 pilares, 12 platôs, coração no 8º, braços em y = 4.15 com 3.92 u de envergadura = 28 m)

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

  // Cabos de descida do para-raios contornando as BORDAS LATERAIS da silhueta até a malha de aterramento na rocha
  // (visíveis na lateral da túnica e abaixo das mangas, mas sem cruzar o rosto nem cortar o coração!)
  const cableCurves = useMemo(() => {
    const leftCable = new CatmullRomCurve3([
      new Vector3(-0.2, 5.46, -0.14),
      new Vector3(-0.46, 4.46, -0.06),
      new Vector3(-1.82, 4.42, -0.02),
      new Vector3(-0.68, 3.9, 0.04),
      new Vector3(-0.84, 1.32, 0.14),
      new Vector3(-1.12, 0.1, 0.36),
    ]);
    const rightCable = new CatmullRomCurve3([
      new Vector3(0.2, 5.46, -0.14),
      new Vector3(0.46, 4.46, -0.06),
      new Vector3(1.82, 4.42, -0.02),
      new Vector3(0.68, 3.9, 0.04),
      new Vector3(0.84, 1.32, 0.14),
      new Vector3(1.12, 0.1, 0.36),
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
          {/* Bloco pesado bruto de cantaria */}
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

      {/* 3. PEDESTAL OCTOGONAL ART DÉCO ESCALONADO (8 METROS = 1.15 u3d) */}
      {isVisible("pedestal", frame) && pedestalRise > 0.01 ? (
        <group position={[0, 0.06, -0.1]} scale={[1, Math.min(1, pedestalRise), 1]}>
          {/* Sapata octogonal larga apoiada no mirante */}
          <mesh position={[0, 0.11, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.18, 1.28, 0.22, 8]} />
            <meshStandardMaterial
              color={PALETTE.concreteDark}
              emissive={PALETTE.positive}
              emissiveIntensity={pulseAt(0)}
              {...MATTE}
            />
          </mesh>
          {/* Segundo degrau moldurado */}
          <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.06, 1.14, 0.1, 8]} />
            <meshStandardMaterial
              color={mosaicCover > 0.5 ? PALETTE.soapstone : PALETTE.concrete}
              emissive={PALETTE.positive}
              emissiveIntensity={pulseAt(0)}
              {...MATTE}
            />
          </mesh>
          {/* Corpo octogonal principal com pilastras nos 8 cantos */}
          <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.88, 1.02, 0.72, 8]} />
            <meshStandardMaterial
              color={mosaicCover > 0.5 ? PALETTE.soapstone : PALETTE.concrete}
              emissive={PALETTE.positive}
              emissiveIntensity={pulseAt(0)}
              {...MATTE}
            />
          </mesh>
          {/* Contrafortes verticais Art Déco nas arestas do octógono */}
          {Array.from({ length: 8 }, (_, pi) => {
            const ang = ((pi + 0.5) * Math.PI) / 4;
            return (
              <mesh
                key={pi}
                position={[Math.cos(ang) * 0.91, 0.64, Math.sin(ang) * 0.91]}
                rotation={[0, -ang, 0]}
                castShadow
              >
                <boxGeometry args={[0.07, 0.68, 0.11]} />
                <meshStandardMaterial
                  color={mosaicCover > 0.5 ? PALETTE.soapstoneWarm : PALETTE.concreteDark}
                  {...MATTE}
                />
              </mesh>
            );
          })}
          {/* Cornija superior + plinto dos pés do Cristo */}
          <mesh position={[0, 1.04, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.93, 0.89, 0.09, 8]} />
            <meshStandardMaterial
              color={mosaicCover > 0.5 ? PALETTE.soapstoneWarm : PALETTE.concreteDark}
              emissive={PALETTE.positive}
              emissiveIntensity={pulseAt(0)}
              {...MATTE}
            />
          </mesh>

          {/* Portal Art Déco da Capela de Nossa Senhora Aparecida na base */}
          <group position={[0, 0.46, 0.92]}>
            {/* Moldura saliente do pórtico */}
            <mesh castShadow>
              <boxGeometry args={[0.42, 0.56, 0.1]} />
              <meshStandardMaterial color={mosaicCover > 0.5 ? PALETTE.soapstoneWarm : PALETTE.concreteDark} {...MATTE} />
            </mesh>
            {/* Porta dupla escura em bronze/granito */}
            <mesh position={[0, -0.03, 0.04]}>
              <boxGeometry args={[0.28, 0.46, 0.05]} />
              <meshStandardMaterial color={PALETTE.pedestalBase} {...METAL} />
            </mesh>
            {/* Friso central e cruz sutil sobre o portal */}
            <mesh position={[0, -0.03, 0.07]}>
              <boxGeometry args={[0.025, 0.44, 0.02]} />
              <meshStandardMaterial color={PALETTE.copper} {...METAL} />
            </mesh>
            <mesh position={[0, 0.34, 0.03]}>
              <boxGeometry args={[0.035, 0.16, 0.03]} />
              <meshStandardMaterial color={PALETTE.copper} {...METAL} />
            </mesh>
            <mesh position={[0, 0.36, 0.03]}>
              <boxGeometry args={[0.11, 0.032, 0.03]} />
              <meshStandardMaterial color={PALETTE.copper} {...METAL} />
            </mesh>
          </group>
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
                <mesh>
                  <boxGeometry args={[0.66, 0.045, 0.5]} />
                  <meshStandardMaterial
                    color={stairGlow > 0 ? "#5ef28c" : PALETTE.concreteDark}
                    emissive={stairGlow > 0 ? "#5ef28c" : PALETTE.accent}
                    emissiveIntensity={stairGlow * 0.6 + pulseAt(1) * 0.5}
                    {...MATTE}
                  />
                </mesh>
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

          {/* Coração interno no 8º platô */}
          {decksReveal >= 8 ? (
            <HeartSculpture
              position={[0.02, 2.24, 0.18]}
              scale={0.22 + 0.02 * Math.sin(frame * 0.18)}
              color={PALETTE.soapstoneWarm}
              emissive="#ff6b6b"
              emissiveIntensity={0.55 + (stairsPath > 0.6 ? 0.45 : 0)}
            />
          ) : null}
        </group>
      ) : null}

      {/* 5. VIGA-TRELIÇA HORIZONTAL EM BALANÇO DOS BRAÇOS (28 m = 3.92 u3d) */}
      {isVisible("armCantileverTruss", frame) && armTruss > 0.01 ? (
        <group position={[0, 4.16, -0.1]} scale={[Math.min(1, armTruss), 1, 1]}>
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

      {/* 6. ESCULTURA ART DÉCO DETALHADA DO CRISTO REDENTOR */}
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

      {/* Cabeça e mãos esculpidas sempre visíveis após montagem na Cena 5 */}
      {headHands > 0.01 && mosaicCover < 0.95 ? (
        <HeadAndHandsSolid
          scale={Math.min(1, headHands)}
          color={mosaicCover > 0.35 ? PALETTE.soapstoneWarm : PALETTE.concrete}
          accentColor={mosaicCover > 0.35 ? PALETTE.soapstone : PALETTE.concreteDark}
        />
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
            <mesh key={hi} position={[hx, 5.56 + (2 - Math.abs(hi - 2)) * 0.03, -0.06]}>
              <cylinderGeometry args={[0.013, 0.018, 0.24, 6]} />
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
            <mesh key={ai} position={[ax, 4.46, -0.06]}>
              <cylinderGeometry args={[0.012, 0.017, 0.21, 6]} />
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
          {/* Hastes de aterramento cravadas na rocha nas pontas dos cabos */}
          {[-1.12, 1.12].map((gx, gi) => (
            <mesh key={gi} position={[gx, 0.08, 0.36]}>
              <cylinderGeometry args={[0.032, 0.032, 0.14, 8]} />
              <meshStandardMaterial color={PALETTE.copper} {...METAL} />
            </mesh>
          ))}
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
        <group position={[0.62, 4.44, -0.05]}>
          <mesh>
            <boxGeometry args={[0.34, 0.06, 0.3]} />
            <meshStandardMaterial color={PALETTE.graniteDark} {...METAL} />
          </mesh>
          <group position={[-0.16, 0.03, 0]} rotation={[0, 0, Math.min(1.15, hatchOpen * 1.05)]}>
            <mesh position={[0.16, 0.02, 0]}>
              <boxGeometry args={[0.32, 0.04, 0.28]} />
              <meshStandardMaterial color={PALETTE.soapstoneWarm} emissive={PALETTE.positive} emissiveIntensity={0.35} {...MATTE} />
            </mesh>
          </group>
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

// Coração Sagrado Art Déco esculpido no peito do Cristo Redentor (marca registrada da obra de Landowski/Silva Costa)
const HeartSculpture: React.FC<{
  position: [number, number, number];
  scale: number;
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
}> = ({ position, scale, color, emissive = "#ffffff", emissiveIntensity = 0, transparent = false, opacity = 1 }) => {
  const heartGeo = useMemo(() => {
    const sh = new Shape();
    sh.moveTo(0, -0.58);
    sh.bezierCurveTo(-0.62, -0.18, -0.68, 0.42, -0.32, 0.56);
    sh.bezierCurveTo(-0.12, 0.64, -0.02, 0.48, 0, 0.36);
    sh.bezierCurveTo(0.02, 0.48, 0.12, 0.64, 0.32, 0.56);
    sh.bezierCurveTo(0.68, 0.42, 0.62, -0.18, 0, -0.58);
    return new ExtrudeGeometry(sh, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
  }, []);

  return (
    <mesh position={position} scale={scale} geometry={heartGeo} castShadow={!transparent}>
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        transparent={transparent}
        opacity={opacity}
        depthWrite={!transparent}
        {...MATTE}
      />
    </mesh>
  );
};

// Casca escultórica Art Déco rica em detalhes do Cristo Redentor:
// pregas verticais na túnica, manto transversal drapeado sobre o ombro esquerdo, Sagrado Coração externo no peito,
// mangas amplas afunilando até os punhos, gola em V e pés sobre o plinto.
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
  const warmColor = mosaicCover > 0.45 ? PALETTE.soapstoneWarm : baseColor;
  const shadowTone = mosaicCover > 0.45 ? "#ded8ca" : PALETTE.concreteDark;
  const emissiveColor = soapstoneGlow > 0.01 ? PALETTE.positive : heatStress > 0.2 ? PALETTE.negative : "#ffffff";
  const emissiveInt = soapstoneGlow > 0.01 ? soapstoneGlow : heatStress * 0.32 + mosaicCover * 0.05;

  const sharedMat = {
    emissive: emissiveColor,
    emissiveIntensity: emissiveInt,
    transparent: isTransparent,
    opacity,
    depthWrite: !isTransparent,
    ...MATTE,
  };

  return (
    <group position={[0, 0, -0.1]}>
      {/* Pés esculpidos assentes sobre o plinto do pedestal */}
      {maintCutaway < 0.3 ? (
        <group position={[0, 1.16, 0.42]}>
          <mesh position={[-0.19, 0, 0]} castShadow={!isTransparent}>
            <boxGeometry args={[0.2, 0.1, 0.32]} />
            <meshStandardMaterial color={shadowTone} {...sharedMat} />
          </mesh>
          <mesh position={[0.19, 0, 0]} castShadow={!isTransparent}>
            <boxGeometry args={[0.2, 0.1, 0.32]} />
            <meshStandardMaterial color={shadowTone} {...sharedMat} />
          </mesh>
        </group>
      ) : null}

      {/* Corpo principal da Túnica Art Déco (12 faces suaves afunilando da bainha até o tórax) */}
      <mesh position={[0, 2.74, 0]} scale={[1, 1, 0.78]} castShadow={!isTransparent} receiveShadow>
        <cylinderGeometry
          args={[
            0.58,
            0.8,
            3.22,
            12,
            1,
            maintCutaway > 0.15,
            0,
            maintCutaway > 0.15 ? Math.PI * 1.42 : Math.PI * 2,
          ]}
        />
        <meshStandardMaterial color={baseColor} {...sharedMat} />
      </mesh>

      {/* Pregas verticais clássicas Art Déco na frente e costas da túnica (criam luz e sombra reais!) */}
      {maintCutaway < 0.25 ? (
        <group>
          {[-0.36, -0.18, 0, 0.18, 0.36].map((fx, fi) => {
            const zFront = 0.49 - Math.abs(fx) * 0.32;
            const hFold = 2.85 - Math.abs(fi - 2) * 0.08;
            return (
              <mesh
                key={`ff-${fi}`}
                position={[fx, 2.58, zFront]}
                rotation={[-0.06, 0, -fx * 0.065]}
                castShadow={!isTransparent}
              >
                <boxGeometry args={[0.085, hFold, 0.09]} />
                <meshStandardMaterial color={fi % 2 === 0 ? warmColor : shadowTone} {...sharedMat} />
              </mesh>
            );
          })}
          {/* Pregas posteriores */}
          {[-0.28, 0, 0.28].map((bx, bi) => (
            <mesh
              key={`bf-${bi}`}
              position={[bx, 2.62, -0.48 + Math.abs(bx) * 0.25]}
              rotation={[0.06, 0, bx * 0.06]}
              castShadow={!isTransparent}
            >
              <boxGeometry args={[0.1, 2.9, 0.08]} />
              <meshStandardMaterial color={shadowTone} {...sharedMat} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Torso superior e ombros largos Art Déco com decote em V */}
      <mesh position={[0, 4.18, 0.02]} scale={[1.18, 1, 0.76]} castShadow={!isTransparent}>
        <cylinderGeometry args={[0.56, 0.52, 0.62, 8]} />
        <meshStandardMaterial color={warmColor} {...sharedMat} />
      </mesh>
      {/* Gola esculpida em V sob o pescoço */}
      <mesh position={[0, 4.44, 0.31]} rotation={[0.25, 0, Math.PI / 4]} castShadow={!isTransparent}>
        <boxGeometry args={[0.26, 0.26, 0.08]} />
        <meshStandardMaterial color={shadowTone} {...sharedMat} />
      </mesh>

      {/* Manto transversal Art Déco (desce do ombro esquerdo X=+0.46 cruzando suavemente o peito até a cintura X=-0.46) */}
      {maintCutaway < 0.35 ? (
        <group>
          {/* Faixa diagonal principal esculpida na frente do peito */}
          <mesh position={[0.02, 3.66, 0.38]} rotation={[0.06, 0.03, 0.38]} castShadow={!isTransparent}>
            <boxGeometry args={[0.98, 0.22, 0.16]} />
            <meshStandardMaterial color={shadowTone} {...sharedMat} />
          </mesh>
          {/* Rebordo luminoso superior do manto */}
          <mesh position={[0.01, 3.75, 0.4]} rotation={[0.06, 0.03, 0.38]} castShadow={!isTransparent}>
            <boxGeometry args={[0.96, 0.09, 0.15]} />
            <meshStandardMaterial color={warmColor} {...sharedMat} />
          </mesh>
          {/* Caimento vertical lateral do manto a partir do ombro/axila esquerda (X > 0) */}
          <mesh position={[0.42, 2.86, 0.2]} rotation={[-0.03, 0, -0.045]} castShadow={!isTransparent}>
            <boxGeometry args={[0.18, 2.35, 0.32]} />
            <meshStandardMaterial color={shadowTone} {...sharedMat} />
          </mesh>
        </group>
      ) : null}

      {/* Sagrado Coração em relevo externo no centro do peito (visível de fora sobre a túnica!) */}
      {maintCutaway < 0.35 ? (
        <HeartSculpture
          position={[0.02, 3.74, 0.45]}
          scale={0.25}
          color={warmColor}
          emissive={mosaicCover > 0.45 ? "#fff0d6" : emissiveColor}
          emissiveIntensity={mosaicCover > 0.45 ? 0.14 + soapstoneGlow : emissiveInt}
          transparent={isTransparent}
          opacity={opacity}
        />
      ) : null}

      {/* Braços e mangas amplas Art Déco (afunilam de ombro a punho com drapeado inferior das mangas) */}
      {[-1, 1].map((dir) => (
        <group key={dir}>
          {/* Parte superior estrutural do braço / manga */}
          <mesh
            position={[dir * 1.06, 4.21, 0.01]}
            rotation={[0, 0, dir * -Math.PI / 2]}
            scale={[0.76, 1, 1]}
            castShadow={!isTransparent}
          >
            <cylinderGeometry args={[0.17, 0.29, 1.54, 8]} />
            <meshStandardMaterial color={baseColor} {...sharedMat} />
          </mesh>
          {/* Drapeado pendente sob a manga (característico das mangas em cruz do Cristo Redentor) */}
          <mesh
            position={[dir * 0.96, 3.96, 0.01]}
            rotation={[0, 0, dir * 0.13]}
            castShadow={!isTransparent}
          >
            <boxGeometry args={[1.36, 0.24, 0.24]} />
            <meshStandardMaterial color={shadowTone} {...sharedMat} />
          </mesh>
          {/* Punho da túnica junto à mão */}
          <mesh position={[dir * 1.74, 4.17, 0.02]} castShadow={!isTransparent}>
            <boxGeometry args={[0.14, 0.3, 0.26]} />
            <meshStandardMaterial color={warmColor} {...sharedMat} />
          </mesh>
        </group>
      ))}

      {/* Fissuras térmicas no concreto nu antes da pedra-sabão (Cena 6) */}
      {heatStress > 0.08 && mosaicCover < 0.4 ? (
        <group position={[0, 3.45, 0.56]}>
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

      {/* Cabeça e mãos quando 100% integradas ao revestimento de pedra-sabão */}
      {headHands > 0.01 && mosaicCover >= 0.95 ? (
        <HeadAndHandsSolid scale={1} color={PALETTE.soapstoneWarm} accentColor="#dfd9cb" />
      ) : null}
    </group>
  );
};

// Cabeça e Mãos Art Déco esculpidas (inspiradas nos moldes de Paul Landowski e rosto de Gheorghe Leonida):
// cabeça levemente inclinada para baixo olhando para o Rio, cabelos longos facetados até a nuca,
// arco superciliar, nariz reto, barba bipartida e mãos abertas com polegares e dedos definidos.
const HeadAndHandsSolid: React.FC<{ scale: number; color: string; accentColor: string }> = ({
  scale,
  color,
  accentColor,
}) => (
  <group position={[0, 0, -0.1]}>
    {/* Pescoço + Cabeça Art Déco escalando a partir do próprio ombro */}
    <group position={[0, 4.86, 0.05]} rotation={[0.2, 0, 0]} scale={scale}>
      {/* Pescoço firme */}
      <mesh position={[0, -0.24, -0.02]} castShadow>
        <cylinderGeometry args={[0.2, 0.27, 0.3, 8]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>

      {/* Crânio e face facetada */}
      <mesh position={[0, 0.16, 0.02]} scale={[0.92, 1, 0.96]} castShadow>
        <cylinderGeometry args={[0.27, 0.22, 0.64, 8]} />
        <meshStandardMaterial color={color} {...MATTE} />
      </mesh>
      {/* Abóbada superior da testa/coroa */}
      <mesh position={[0, 0.46, 0.01]} scale={[0.95, 0.65, 0.95]} castShadow>
        <dodecahedronGeometry args={[0.27, 0]} />
        <meshStandardMaterial color={color} {...MATTE} />
      </mesh>

      {/* Cabelos longos Art Déco caindo em planos simétricos nos lados e nuca */}
      <mesh position={[-0.25, 0.08, -0.04]} rotation={[0, 0, 0.08]} castShadow>
        <boxGeometry args={[0.13, 0.68, 0.34]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>
      <mesh position={[0.25, 0.08, -0.04]} rotation={[0, 0, -0.08]} castShadow>
        <boxGeometry args={[0.13, 0.68, 0.34]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>
      <mesh position={[0, 0.08, -0.18]} castShadow>
        <boxGeometry args={[0.5, 0.7, 0.16]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>

      {/* Feições serenas Art Déco: arco das sobrancelhas, ponte nasal reta, maçãs do rosto, bigode e barba */}
      {/* Sobrancelhas em T */}
      <mesh position={[0, 0.28, 0.25]} castShadow>
        <boxGeometry args={[0.32, 0.055, 0.07]} />
        <meshStandardMaterial color={color} {...MATTE} />
      </mesh>
      {/* Cavidades sutis de sombra dos olhos */}
      <mesh position={[-0.09, 0.22, 0.24]}>
        <boxGeometry args={[0.085, 0.045, 0.04]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>
      <mesh position={[0.09, 0.22, 0.24]}>
        <boxGeometry args={[0.085, 0.045, 0.04]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>
      {/* Nariz reto escultórico */}
      <mesh position={[0, 0.16, 0.28]} rotation={[-0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.068, 0.22, 0.09]} />
        <meshStandardMaterial color={color} {...MATTE} />
      </mesh>
      {/* Bigode e barba Art Déco pontiaguda */}
      <mesh position={[0, 0.03, 0.26]} castShadow>
        <boxGeometry args={[0.22, 0.06, 0.07]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>
      <mesh position={[-0.065, -0.09, 0.22]} rotation={[0, 0, 0.12]} castShadow>
        <boxGeometry args={[0.11, 0.22, 0.12]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>
      <mesh position={[0.065, -0.09, 0.22]} rotation={[0, 0, -0.12]} castShadow>
        <boxGeometry args={[0.11, 0.22, 0.12]} />
        <meshStandardMaterial color={accentColor} {...MATTE} />
      </mesh>
    </group>

    {/* Mãos abertas esculpidas nas extremidades dos 28 m de envergadura (palma voltada para a frente + 4 dedos + polegar) */}
    {[-1, 1].map((dir) => (
      <group
        key={dir}
        position={[dir * 1.84, 4.17, 0.04]}
        rotation={[0.06, dir * -0.08, dir * -0.04]}
        scale={scale}
      >
        {/* Palma da mão */}
        <mesh position={[dir * 0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.22, 0.22, 0.09]} />
          <meshStandardMaterial color={color} {...MATTE} />
        </mesh>
        {/* 4 dedos estendidos individualizados */}
        {[0.078, 0.026, -0.026, -0.078].map((fy, fi) => {
          const fingerLen = fi === 1 || fi === 2 ? 0.22 : 0.19;
          return (
            <mesh key={fi} position={[dir * (0.18 + fingerLen / 2), fy, 0]} castShadow>
              <boxGeometry args={[fingerLen, 0.042, 0.068]} />
              <meshStandardMaterial color={fi % 2 === 0 ? color : accentColor} {...MATTE} />
            </mesh>
          );
        })}
        {/* Polegar destacado */}
        <mesh
          position={[dir * 0.11, 0.14, 0.03]}
          rotation={[0, 0, dir * -0.52]}
          castShadow
        >
          <boxGeometry args={[0.15, 0.048, 0.07]} />
          <meshStandardMaterial color={accentColor} {...MATTE} />
        </mesh>
      </group>
    ))}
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
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.7, 0.7, 0.08, 24]} />
        <meshStandardMaterial color={PALETTE.pedestalBase} {...MATTE} />
      </mesh>
      <mesh position={[0, 0, 0.04]}>
        <torusGeometry args={[0.7, 0.055, 8, 24]} />
        <meshStandardMaterial color={PALETTE.positive} emissive={PALETTE.positive} emissiveIntensity={0.4} {...METAL} />
      </mesh>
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
