import { useMemo } from "react";
import { CatmullRomCurve3, TubeGeometry, Vector3 } from "three";
import { useCurrentFrame } from "remotion";
import { isVisible, track } from "../data/scenes";
import { MATTE, PALETTE } from "../theme";
import { clamp, lerp, rand } from "../utils/animation";

// Efeitos físicos determinísticos: correntes de vento, sol/chuva ácida e raios na tempestade.

export const WeatherEffects: React.FC = () => {
  const frame = useCurrentFrame();
  const wind = clamp(track("wind.intensity", frame, 0), 0, 1);
  const heat = clamp(track("heat.stress", frame, 0), 0, 1);
  const storm = clamp(track("sky.storm", frame, 0), 0, 1);
  const bolt1 = clamp(track("bolt1.flash", frame, 0), 0, 1);
  const bolt2 = clamp(track("bolt2.conduct", frame, 0), 0, 1);

  // Geometrias zig-zag dos dois raios da Cena 7
  const { bolt1Geo, bolt2Geo } = useMemo(() => {
    // Raio 1: atinge diretamente a ponta da mão direita desprotegida (x = 1.95, y = 4.22)
    const c1 = new CatmullRomCurve3(
      [
        new Vector3(2.9, 7.6, 0.2),
        new Vector3(2.4, 6.7, -0.1),
        new Vector3(2.65, 5.8, 0.15),
        new Vector3(2.15, 5.0, -0.05),
        new Vector3(1.95, 4.22, 0.04),
      ],
      false,
      "catmullrom",
      0.02,
    );
    // Raio 2: captado pela coroa de para-raios no topo da cabeça (x = 0, y = 5.62)
    const c2 = new CatmullRomCurve3(
      [
        new Vector3(-0.7, 8.2, 0.1),
        new Vector3(-0.2, 7.3, -0.1),
        new Vector3(0.35, 6.55, 0.1),
        new Vector3(-0.12, 6.0, 0.0),
        new Vector3(0.0, 5.62, -0.06),
      ],
      false,
      "catmullrom",
      0.02,
    );
    return {
      bolt1Geo: new TubeGeometry(c1, 28, 0.055, 6, false),
      bolt2Geo: new TubeGeometry(c2, 28, 0.06, 6, false),
    };
  }, []);

  // Linhas aerodinâmicas de vento cruzando o topo do morro
  const windStreaks = useMemo(() => {
    return Array.from({ length: 18 }, (_, i) => ({
      seed: rand(`wind-${i}`),
      y: 0.9 + rand(`wy-${i}`) * 4.4,
      z: -0.9 + rand(`wz-${i}`) * 2.1,
      len: 0.9 + rand(`wl-${i}`) * 1.1,
    }));
  }, []);

  // Gotas de chuva ácida na Cena 6
  const acidDrops = useMemo(() => {
    return Array.from({ length: 22 }, (_, i) => ({
      seed: rand(`drop-${i}`),
      x: -2.1 + rand(`dx-${i}`) * 4.2,
      z: -0.6 + rand(`dz-${i}`) * 1.5,
    }));
  }, []);

  return (
    <group>
      {/* Correntes de vento (Cenas 1 e 5) */}
      {isVisible("windStreams", frame) && wind > 0.08 ? (
        <group>
          {windStreaks.map((st, idx) => {
            const u = (st.seed + frame * (0.018 + wind * 0.028)) % 1;
            const x = lerp(-4.2, 4.2, u);
            const alpha = Math.sin(u * Math.PI) * wind * 0.72;
            if (alpha <= 0.03) return null;
            return (
              <mesh key={idx} position={[x, st.y, st.z]}>
                <boxGeometry args={[st.len, 0.035, 0.035]} />
                <meshStandardMaterial color="#e8f7ff" emissive="#ffffff" emissiveIntensity={0.4} transparent opacity={alpha} />
              </mesh>
            );
          })}
        </group>
      ) : null}

      {/* Sol escaldante + gotas de chuva ácida sobre o concreto nu (Cena 6) */}
      {heat > 0.05 ? (
        <group>
          <mesh position={[-1.85, 5.65, -0.6]} scale={heat}>
            <icosahedronGeometry args={[0.52, 1]} />
            <meshStandardMaterial color="#ffd166" emissive="#ff9f1c" emissiveIntensity={1.4} />
          </mesh>
          {acidDrops.map((d, di) => {
            const u = (d.seed + frame * 0.038) % 1;
            const y = lerp(6.2, 1.4, u);
            return (
              <mesh key={di} position={[d.x, y, d.z]} rotation={[0, 0, -0.15]}>
                <cylinderGeometry args={[0.014, 0.014, 0.28, 5]} />
                <meshStandardMaterial color="#ffd166" transparent opacity={heat * 0.65} />
              </mesh>
            );
          })}
        </group>
      ) : null}

      {/* Nuvens carregadas de tempestade no topo (Cena 7) */}
      {isVisible("stormClouds", frame) && storm > 0.05 ? (
        <group position={[0, 6.85, -0.4]} scale={clamp(storm * 1.15, 0.01, 1)}>
          {[
            [-1.8, 0.2, 0, 1.05],
            [-0.6, 0.4, 0.2, 1.25],
            [0.75, 0.35, -0.1, 1.3],
            [2.0, 0.15, 0.15, 1.0],
          ].map(([cx, cy, cz, cs], ci) => (
            <mesh key={ci} position={[cx, cy, cz]} scale={cs}>
              <icosahedronGeometry args={[0.85, 0]} />
              <meshStandardMaterial color="#273447" {...MATTE} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Descargas elétricas (Cena 7) */}
      {isVisible("lightningBolts", frame) ? (
        <group>
          {/* Raio 1: sem para-raios, estoura na ponta da mão com faíscas vermelhas */}
          {bolt1 > 0.02 ? (
            <group>
              <mesh geometry={bolt1Geo}>
                <meshStandardMaterial
                  color="#ffd6d6"
                  emissive={PALETTE.dangerGlow}
                  emissiveIntensity={2.5 * bolt1}
                  transparent
                  opacity={bolt1}
                />
              </mesh>
              <mesh position={[1.95, 4.22, 0.06]} scale={0.42 * bolt1}>
                <icosahedronGeometry args={[1, 0]} />
                <meshStandardMaterial color="#ffffff" emissive={PALETTE.negative} emissiveIntensity={2.8} />
              </mesh>
            </group>
          ) : null}

          {/* Raio 2: captado pela coroa na cabeça e conduzido em azul-ciano até a rocha */}
          {bolt2 > 0.01 && bolt2 < 0.55 ? (
            <mesh geometry={bolt2Geo}>
              <meshStandardMaterial
                color="#ffffff"
                emissive={PALETTE.lightning}
                emissiveIntensity={2.6}
                transparent
                opacity={clamp(1 - bolt2 * 1.6, 0, 1)}
              />
            </mesh>
          ) : null}
        </group>
      ) : null}
    </group>
  );
};
