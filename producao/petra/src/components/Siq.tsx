import { useMemo } from "react";
import * as THREE from "three";
import { MATTE, PALETTE } from "../theme";
import { clamp, type Vec3 } from "../utils/animation";
import { Instanced, UNIT_BOX, UNIT_CYLINDER, type Instance } from "./Instanced";
import { DAM, GATE_X, MUDHLIM, routePoint, SIQ_X0, SIQ_X1, TUNNEL, WADI } from "./siteConstants";

// As obras de água na boca e dentro do Siq: a represa Bab as-Siq (blocos que se assentam em sequência com `dam`),
// o túnel de desvio Al-Mudhlim (visível no raio-x dos maciços, com a água passando), a enchente que vem do leste pelo
// leito do wadi, a água que represa atrás da represa e desce quando é desviada para Wadi Mudhlim, o canal coberto por
// lajes na parede sul do Siq e os tubos de cerâmica encaixados na parede norte, o portão do pedágio e os pegamentos do
// arco monumental. Tudo é função pura das trilhas (nada aparece/some: níveis sobem e descem, blocos crescem no lugar).
export type SiqProps = {
  dam: number; // 0–1: fração da represa assentada
  flood: number; // nível (m) da enchente no leito a leste
  siq: number; // nível (m) da água dentro do Siq (antes da represa)
  pond: number; // nível (m) da água represada a leste da represa
  tunnel: number; // 0–1: fração do túnel com água
  mudhlim: number; // nível (m) no Wadi Mudhlim
  canal: number; // 0–1: água correndo no canal coberto
  pipe: number; // 0–1: água nos tubos de cerâmica
  brk: number; // 0–1: canal rachado (cena 7)
  xray: number; // 0–1: maciços translúcidos (lajes do canal também)
  gate: number; // 0–1: portão do pedágio (estrutura erguida)
  gateOpen: number; // 0–1: barreira levadiça levantada (a passagem se abre)
  wells: number; // 0–1: poços (anéis de pedra) acesos ao longo da rota
};

const rockMat = new THREE.MeshStandardMaterial({ color: PALETTE.cliffDark, ...MATTE, transparent: true, opacity: 1 });
const tunnelMat = new THREE.MeshStandardMaterial({ color: "#7a4e30", ...MATTE, side: THREE.DoubleSide, emissive: new THREE.Color("#3a2210"), emissiveIntensity: 0.55 }); // escuro para ler sobre a rocha translúcida do raio-x
const blockMat = new THREE.MeshStandardMaterial({ color: PALETTE.cutDark, ...MATTE });
const waterMat = new THREE.MeshStandardMaterial({ color: PALETTE.flood, ...MATTE, transparent: true, opacity: 0.88 });
const clearMat = new THREE.MeshStandardMaterial({ color: "#5fc3e8", ...MATTE, transparent: true, opacity: 0.95, emissive: new THREE.Color("#1d6f8f"), emissiveIntensity: 0.8 });
const flowMat = new THREE.MeshStandardMaterial({ color: PALETTE.water, ...MATTE, transparent: true, opacity: 0.9 });
const lidMat = new THREE.MeshStandardMaterial({ color: PALETTE.cut, ...MATTE, transparent: true, opacity: 1 });
const wallMat = new THREE.MeshStandardMaterial({ color: PALETTE.cutDark, ...MATTE });
const pipeMat = new THREE.MeshStandardMaterial({ color: "#ffffff", ...MATTE });
const woodMat = new THREE.MeshStandardMaterial({ color: PALETTE.wood, ...MATTE });
const darkMat = new THREE.MeshStandardMaterial({ color: PALETTE.recess, ...MATTE });
const CERAMIC = new THREE.Color(PALETTE.ceramic);
const PIPE_WATER = new THREE.Color("#5fa8c9");
const wellMat = new THREE.MeshStandardMaterial({ color: PALETTE.stoneDark, ...MATTE });
const flagMat = new THREE.MeshStandardMaterial({ color: "#a63d3d", ...MATTE });
const crateMat = new THREE.MeshStandardMaterial({ color: "#d9c9a4", ...MATTE });
const wellWaterMat = new THREE.MeshStandardMaterial({ color: PALETTE.water, ...MATTE, transparent: true, opacity: 0.9 });
const WELL_S = [0.22, 0.42, 0.6, 0.8, 0.94];

const DAM_ROWS = 6;
const DAM_COLS = 8;

export const Siq: React.FC<SiqProps> = ({ dam, flood, siq, pond, tunnel, mudhlim, canal, pipe, brk, xray, gate, gateOpen = 0, wells }) => {
  const op = 1 - 0.86 * clamp(xray, 0, 1);
  rockMat.opacity = op;
  lidMat.opacity = 1 - 0.85 * clamp(xray, 0, 1);
  const bw = (DAM.len + 2) / DAM_COLS;
  const bh = DAM.h / DAM_ROWS;
  const damItems = useMemo(() => {
    const out: Instance[] = [];
    for (let r = 0; r < DAM_ROWS; r++) {
      for (let c = 0; c < DAM_COLS; c++) {
        const i = r * DAM_COLS + c;
        const g = clamp(dam * DAM_ROWS * DAM_COLS - i, 0, 1);
        if (g <= 0.01) continue;
        const off = r % 2 ? bw * 0.5 : 0;
        const z = -DAM.len / 2 - 1 + bw / 2 + c * bw + off * (c < DAM_COLS - 1 ? 1 : 0);
        out.push({ p: [DAM.x, r * bh + (bh / 2) * g, z], s: [DAM.t * (0.6 + 0.4 * g), bh * g * 0.96, bw * 0.94] });
      }
    }
    return out;
  }, [dam, bw, bh]);
  // andaimes de madeira da represa (v4): dois planos de pranchas a cada 2,6 m, montantes, travessas e diagonais;
  // cada nível só existe quando a represa já chegou nele — os operários trabalham EM PÉ nas pranchas
  const scaffoldItems = useMemo(() => {
    const out: Instance[] = [];
    for (let lv = 0; lv < 5; lv++) {
      const g = clamp(dam * 6 - lv, 0, 1);
      if (g <= 0.01) continue;
      const y = 1.1 + lv * 2.6;
      for (const sx of [-2.9, 2.9]) {
        out.push({ p: [DAM.x + sx, y, 0], s: [1.5, 0.18, DAM.len + 3] });
        for (let z = -DAM.len / 2 - 1; z <= DAM.len / 2 + 1; z += 2.3) out.push({ p: [DAM.x + sx, y / 2 + 0.05, z], s: [0.24, y, 0.24] });
      }
      for (let z = -DAM.len / 2 - 1; z <= DAM.len / 2 + 1; z += 2.3) out.push({ p: [DAM.x, y - 0.25, z], s: [5.8, 0.18, 0.18] });
      for (let z = -DAM.len / 2 - 1; z <= DAM.len / 2 + 1; z += 4.6)
        out.push({ p: [DAM.x + 2.9, y / 2 + 0.2, z], r: [0, 0, Math.atan2(2.6, 2.3)], s: [0.16, Math.hypot(2.6, 2.3), 0.16] });
    }
    return out;
  }, [dam]);
  // túnel: cilindro de rocha escavada (só no raio-x) + água que avança da represa até Wadi Mudhlim
  const tunnelGeo = useMemo(() => {
    const a = new THREE.Vector3(...TUNNEL[0]);
    const b = new THREE.Vector3(...TUNNEL[1]);
    const len = a.distanceTo(b);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    const mid = a.clone().add(b).multiplyScalar(0.5);
    return { len, pos: [mid.x, mid.y, mid.z] as Vec3, quat: [q.x, q.y, q.z, q.w] as [number, number, number, number] };
  }, []);
  const L = SIQ_X1 - SIQ_X0;
  const lidItems = useMemo(() => {
    const out: Instance[] = [];
    for (let x = SIQ_X0 + 2; x < SIQ_X1 - 2; x += 3.2) out.push({ p: [x, 1.15, 4.6], s: [3.0, 0.3, 1.8] });
    return out;
  }, []);
  const pipeItems = useMemo(
    () => {
      const out: Instance[] = [];
      for (let x = SIQ_X0 + 2; x < SIQ_X1 - 2; x += 3) out.push({ p: [x, 0.55, -4.6], r: [0, 0, Math.PI / 2], s: [0.3, 2.9, 0.3], c: CERAMIC.clone().lerp(PIPE_WATER, clamp(pipe, 0, 1) * 0.8).getStyle() });
      return out;
    },
    [pipe],
  );
  const canalGlow = 0.25 + 0.2 * Math.sin(canal * 6) * canal;
  flowMat.emissive.setRGB(0.08 * canalGlow, 0.2 * canalGlow, 0.25 * canalGlow);
  const canalLevel = Math.max(0, 0.45 * canal * (1 - brk));
  const eastLen = 1400 - WADI.x1;
  const pondLen = WADI.x1 - WADI.x0;
  return (
    <group>
      {/* leito do wadi a leste: a enchente desce de leste e sobe até a boca do Siq */}
      {flood > 0.01 ? <mesh position={[(WADI.x1 + 1400) / 2, flood / 2, 0]} scale={[eastLen, flood, 12]} material={waterMat} >
          <boxGeometry args={[1, 1, 1]} />
        </mesh> : null}
      {siq > 0.01 ? <mesh position={[(SIQ_X0 + SIQ_X1) / 2 + 2, siq / 2, 0]} scale={[L + 10, siq, 12]} material={waterMat} >
          <boxGeometry args={[1, 1, 1]} />
        </mesh> : null}
      {pond > 0.01 ? <mesh position={[(WADI.x0 + WADI.x1) / 2, pond / 2, 0]} scale={[pondLen, pond, 12]} material={waterMat} >
          <boxGeometry args={[1, 1, 1]} />
        </mesh> : null}
      {mudhlim > 0.01 ? <mesh position={[855, mudhlim / 2, (MUDHLIM.z0 + MUDHLIM.z1) / 2]} scale={[30, mudhlim, MUDHLIM.z1 - MUDHLIM.z0]} material={waterMat} >
          <boxGeometry args={[1, 1, 1]} />
        </mesh> : null}
      {/* andaimes de madeira + represa: 48 blocos assentados em fiadas */}
      <Instanced items={scaffoldItems} geometry={UNIT_BOX} material={woodMat} shadow />
      <Instanced items={damItems} geometry={UNIT_BOX} material={blockMat} shadow />
      {/* túnel Al-Mudhlim: rocha escavada (raio-x) e água avançando */}
      <group position={tunnelGeo.pos} quaternion={tunnelGeo.quat}>
        <mesh material={tunnelMat}>
          <cylinderGeometry args={[3.4, 3.4, tunnelGeo.len, 8, 1, true]} />
        </mesh>
        {/* costelas de madeira a cada 9 m: sem elas o túnel lia como um cilindro liso */}
        {Array.from({ length: Math.floor(tunnelGeo.len / 9) }, (_, i) => (
          <mesh key={i} position={[0, -tunnelGeo.len / 2 + 4.5 + i * 9, 0]} material={woodMat}>
            <torusGeometry args={[3.3, 0.22, 4, 10]} />
          </mesh>
        ))}
        <mesh position={[0, -tunnelGeo.len / 2 + (tunnelGeo.len * clamp(tunnel, 0, 1)) / 2, 0]} material={clearMat} visible={tunnel > 0.01}>
          <cylinderGeometry args={[2.3, 2.3, Math.max(0.01, tunnelGeo.len * clamp(tunnel, 0, 1)), 8, 1]} />
        </mesh>
      </group>
      {/* canal coberto na parede sul: duas bordas, água, lajes; rachadura na cena 7 */}
      <mesh position={[(SIQ_X0 + SIQ_X1) / 2, 0.55, 3.9]} scale={[L, 1.1, 0.35]} material={wallMat} />
      <mesh position={[(SIQ_X0 + SIQ_X1) / 2, 0.55, 5.3]} scale={[L, 1.1, 0.35]} material={wallMat} />
      {canalLevel > 0.01 ? <mesh position={[(SIQ_X0 + SIQ_X1) / 2, 0.15 + canalLevel / 2, 4.6]} scale={[L, canalLevel, 1.0]} material={flowMat} >
          <boxGeometry args={[1, 1, 1]} />
        </mesh> : null}
      <Instanced items={lidItems} geometry={UNIT_BOX} material={lidMat} />
      {brk > 0.01 ? (
        <>
          <mesh position={[640, 0.9, 4.6]} scale={[0.6 * brk, 1.8, 2.4]} material={darkMat} />
          <mesh position={[700, 0.6, 4.6]} rotation={[0, 0, 0.35]} scale={[2.4 * brk, 0.8, 1.8]} material={wallMat} />
        </>
      ) : null}
      {/* tubos de cerâmica encaixados na parede norte */}
      <Instanced items={pipeItems} geometry={UNIT_CYLINDER} material={pipeMat} color={null} />
      {/* poços ao longo da rota: anéis de pedra com água, acendem em sequência */}
      {WELL_S.map((s, i) => {
        const g = clamp(wells * 5 - i, 0, 1);
        if (g <= 0.01) return null;
        const p = routePoint(s);
        return (
          <group key={i} position={[p[0], p[1], p[2] + 7]} scale={[1, g, 1]}>
            <mesh position={[0, 0.45, 0]} material={wellMat} castShadow>
              <cylinderGeometry args={[2.2, 2.4, 0.9, 10, 1, true]} />
            </mesh>
            <mesh position={[0, 0.25, 0]} material={wellWaterMat}>
              <cylinderGeometry args={[2.0, 2.0, 0.1, 10]} />
            </mesh>
          </group>
        );
      })}
      {/* portão do pedágio na boca do Siq e pegamentos do arco monumental (desabado em 1896) */}
      {/* pedágio (v4): duas torres de pedra almenadas com estandartes, travessão fixo, cabine do cobrador, mesa de
          carga com as malas conferidas e a barreira levadiça — abaixada ela fecha a passagem e levanta no "se abre" */}
      {gate > 0.01 ? (
        <group position={[GATE_X, 0, 0]} scale={[1, gate, 1]}>
          {[-1, 1].map((sg) => (
            <group key={sg} position={[0, 0, sg * 7.5]}>
              <mesh position={[0, 6, 0]} material={wallMat} castShadow>
                <boxGeometry args={[3.4, 12, 3.4]} />
              </mesh>
              <mesh position={[0, 12.4, 0]} material={blockMat} castShadow>
                <boxGeometry args={[4.2, 0.8, 4.2]} />
              </mesh>
              {[-1.3, 0, 1.3].map((dz) => (
                <mesh key={dz} position={[dz, 13.1, 0]} material={blockMat}>
                  <boxGeometry args={[1.0, 0.6, 4.2]} />
                </mesh>
              ))}
              <mesh position={[0, 15.4, 0]} material={woodMat}>
                <boxGeometry args={[0.16, 5, 0.16]} />
              </mesh>
              <mesh position={[0.75, 16.9, 0]} material={flagMat}>
                <boxGeometry args={[1.5, 1.7, 0.08]} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 11.7, 0]} material={woodMat} castShadow>
            <boxGeometry args={[2.6, 1.2, 18.5]} />
          </mesh>
          <group position={[0, 1.7, -7]} rotation={[-gateOpen * 1.45, 0, 0]}>
            <mesh position={[0, 0, 7.2]} material={woodMat} castShadow>
              <boxGeometry args={[0.4, 0.4, 14.4]} />
            </mesh>
            {[1.8, 5.4, 9, 12.6].map((z) => (
              <mesh key={z} position={[0, -0.55, z]} material={woodMat}>
                <boxGeometry args={[0.3, 1.2, 0.3]} />
              </mesh>
            ))}
          </group>
          <mesh position={[-5.6, 1.6, 9.6]} material={wallMat} castShadow>
            <boxGeometry args={[5.6, 3.2, 5.6]} />
          </mesh>
          <mesh position={[-5.6, 3.5, 9.6]} material={blockMat}>
            <boxGeometry args={[6.4, 0.6, 6.4]} />
          </mesh>
          <mesh position={[4.6, 0.5, 10]} material={blockMat} castShadow>
            <boxGeometry args={[5, 1, 2.8]} />
          </mesh>
          {[3.3, 4.6, 5.9].map((x) => (
            <mesh key={x} position={[x, 1.4, 10]} material={crateMat} castShadow>
              <boxGeometry args={[1, 1.1, 1]} />
            </mesh>
          ))}
        </group>
      ) : null}
      <mesh position={[SIQ_X1 + 3, 7, -9]} material={rockMat}>
        <boxGeometry args={[3, 14, 2]} />
      </mesh>
      <mesh position={[SIQ_X1 + 3, 7, 9]} material={rockMat}>
        <boxGeometry args={[3, 14, 2]} />
      </mesh>
    </group>
  );
};
