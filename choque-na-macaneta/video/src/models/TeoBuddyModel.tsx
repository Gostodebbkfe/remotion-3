import { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import {
  getFabricBumpTexture,
  getFabricTexture,
  getFrecklesBlushTexture,
  getHairStrandGeo,
  getHairTexture,
  getHeadLatheGeometry,
  getIrisTexture,
  getNameTagTexture,
  getRibKnitTexture,
  getSkinTexture,
  getSmoothLathe,
  getSoftBlushTexture,
  getWatchDialTexture,
} from "./characterCraft";
import { getRocketPatchTexture } from "./kitchenCraft";

export type TeoMood = "rubHands" | "shocked" | "rain";

interface Props {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  mood?: TeoMood;
  /** Em s5: progresso de aquecimento das mãos (0..1) */
  warmth?: number;
  /** Em s12: intensidade da faísca elétrica do garfo (0..1) */
  sparkIntensity?: number;
  gesture?: number;
  wind?: boolean;
  sniffing?: boolean;
  walking?: boolean;
  seated?: boolean;
  speech?: number;
  pointBlend?: number;
  hideRightArm?: boolean;
  hideBothArms?: boolean;
  socks?: boolean;
  serious?: boolean;
  lookX?: number;
}

/**
 * TÉO v5 — Coadjuvante ultra detalhado de `como-funciona-microondas` (s5 e s12).
 * - Pele com sardas + blush dinâmico que cora de calor em s5
 * - Olhos 512px âmbar-dourado com catchlights duplos, pálpebras e sobrancelhas grossas expressivas
 * - 17 mechas de cabelo repicado com topete e mechas de luz caramelo
 * - Moletom canelado azul-petróleo com capuz, cordões com ponteiras douradas, bolso canguru limpo,
 *   patch bordado de foguete, tag "TÉO" e fone de ouvido coral/prata pendurado no pescoço!
 * - Jeans com dobra + tênis azul-e-mostarda com cadarços em X + 5 dedos articulados!
 */
export const TeoBuddyModel: React.FC<Props> = ({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  mood = "rubHands",
  warmth = 0.5,
  sparkIntensity = 0,
  gesture = 0, wind = false, sniffing = false, walking = false, seated = false, speech = 0, pointBlend = 0, hideRightArm = false, hideBothArms = false, socks = false, serious = false, lookX = 0,
}) => {
  const frame = useCurrentFrame();

  const a = useMemo(() => {
    const skinTex = getSkinTexture("teo-v5-skin", "#f2c1a0", "#e99b7a", "#cf9980");
    const freckleTex = getFrecklesBlushTexture("teo-v5-freckle", 0.42);
    const hotBlush = getSoftBlushTexture("teo-v5-hotblush", "244,63,94", 0.62);
    const irisTex = getIrisTexture("teo-v5-iris", "#451a03", "#b45309", "#d97706", "#fde68a", "#fffbeb");
    const hairTex = getHairTexture("teo-v5-hair", "#2b1b12", "#593824", "#150c07", 4);
    const hairHiTex = getHairTexture("teo-v5-hair-hi", "#5c3924", "#9a633e", "#2d1a10", 3);
    const hoodieTex = getRibKnitTexture("teo-v5-hoodie", "#0f766e", "#2dd4bf", "#115e59", 12, 2);
    const ribBump = getFabricBumpTexture("rib", 10, 4);
    const jeansTex = getFabricTexture("teo-v5-jeans", "#253e63", "#365685", "#182942", "denim", 6);
    const denimBump = getFabricBumpTexture("denim", 7, 7);
    const rocketPatch = getRocketPatchTexture();
    const nameTag = getNameTagTexture("TÉO");
    const watchTex = getWatchDialTexture();

    const headGeo = getHeadLatheGeometry("teo-v5-head", "boy");
    const torsoGeo = getSmoothLathe(
      "teo-v5-torso",
      [
        [0.0, 0.0],
        [0.195, 0.02],
        [0.212, 0.14],
        [0.205, 0.3],
        [0.216, 0.46],
        [0.188, 0.55],
        [0.105, 0.59],
        [0.0, 0.6],
      ],
      28,
      20,
    );
    const legGeo = getSmoothLathe(
      "teo-v5-leg",
      [
        [0.0, 0.0],
        [0.074, 0.02],
        [0.078, 0.25],
        [0.088, 0.46],
        [0.094, 0.58],
        [0.0, 0.6],
      ],
      18,
      14,
    );
    const sleeveGeo = getSmoothLathe(
      "teo-v5-sleeve",
      [
        [0.0, 0.0],
        [0.056, 0.02],
        [0.064, 0.18],
        [0.074, 0.34],
        [0.08, 0.43],
        [0.0, 0.45],
      ],
      16,
      12,
    );

    const brow = getHairStrandGeo("teo-brow", [[-0.06, -0.004, 0.0], [0.0, 0.016, 0.008], [0.06, -0.002, 0.0]], 0.017, true);

    // 17 mechas repicadas com topete estiloso
    const strands = [
      // Topete frontal dinâmico (testa limpa!)
      { geo: getHairStrandGeo("tv5-q1", [[-0.12, 0.22, 0.12], [-0.04, 0.32, 0.18], [0.09, 0.305, 0.215]], 0.05, true), hi: true },
      { geo: getHairStrandGeo("tv5-q2", [[-0.04, 0.24, 0.09], [0.06, 0.34, 0.15], [0.165, 0.285, 0.185]], 0.048, true), hi: false },
      { geo: getHairStrandGeo("tv5-q3", [[-0.17, 0.2, 0.135], [-0.11, 0.28, 0.195], [-0.02, 0.26, 0.225]], 0.044, true), hi: false },
      { geo: getHairStrandGeo("tv5-q4", [[0.03, 0.265, 0.04], [0.12, 0.325, 0.09], [0.21, 0.245, 0.135]], 0.045, true), hi: true },
      { geo: getHairStrandGeo("tv5-q5", [[-0.1, 0.265, 0.02], [-0.01, 0.345, 0.06], [0.09, 0.325, 0.08]], 0.05, true), hi: true },
      { geo: getHairStrandGeo("tv5-q6", [[0.11, 0.23, 0.14], [0.185, 0.205, 0.18], [0.225, 0.125, 0.16]], 0.038, true), hi: false },
      // Fios finos sobre as mechas, mantendo o desenho original do topete.
      { geo: getHairStrandGeo("tv6-fio1", [[-.115,.245,.153],[-.04,.325,.222],[.085,.302,.254]], .0035, true), hi: true },
      { geo: getHairStrandGeo("tv6-fio2", [[-.10,.247,.16],[-.025,.33,.224],[.095,.30,.25]], .0025, true), hi: true },
      { geo: getHairStrandGeo("tv6-fio3", [[-.16,.22,.168],[-.105,.286,.23],[-.025,.26,.259]], .003, true), hi: true },
      // Laterais repicadas
      { geo: getHairStrandGeo("tv5-s1", [[-0.185, 0.205, 0.09], [-0.238, 0.11, 0.105], [-0.222, 0.02, 0.09]], 0.042, true), hi: false },
      { geo: getHairStrandGeo("tv5-s2", [[-0.205, 0.17, 0.01], [-0.248, 0.07, 0.015], [-0.225, -0.02, 0.0]], 0.044, true), hi: true },
      { geo: getHairStrandGeo("tv5-s3", [[0.185, 0.205, 0.09], [0.238, 0.11, 0.105], [0.222, 0.02, 0.09]], 0.042, true), hi: false },
      { geo: getHairStrandGeo("tv5-s4", [[0.205, 0.17, 0.01], [0.248, 0.07, 0.015], [0.225, -0.02, 0.0]], 0.044, true), hi: true },
      // Espigados no topo/coroa
      { geo: getHairStrandGeo("tv5-t1", [[-0.14, 0.255, -0.05], [-0.08, 0.33, -0.02], [0.02, 0.325, -0.05]], 0.048, true), hi: false },
      { geo: getHairStrandGeo("tv5-t2", [[0.14, 0.255, -0.05], [0.08, 0.33, -0.02], [-0.02, 0.32, -0.08]], 0.048, true), hi: true },
      // Traseira / nuca
      { geo: getHairStrandGeo("tv5-b1", [[-0.15, 0.21, -0.13], [-0.19, 0.06, -0.21], [-0.15, -0.08, -0.17]], 0.056, true), hi: false },
      { geo: getHairStrandGeo("tv5-b2", [[-0.05, 0.23, -0.15], [-0.06, 0.06, -0.23], [-0.05, -0.09, -0.19]], 0.058, true), hi: true },
      { geo: getHairStrandGeo("tv5-b3", [[0.05, 0.23, -0.15], [0.06, 0.06, -0.23], [0.05, -0.09, -0.19]], 0.058, true), hi: false },
      { geo: getHairStrandGeo("tv5-b4", [[0.15, 0.21, -0.13], [0.19, 0.06, -0.21], [0.15, -0.08, -0.17]], 0.056, true), hi: true },
      { geo: getHairStrandGeo("tv5-b5", [[-0.02, 0.29, -0.11], [0.02, 0.31, -0.17], [0.08, 0.22, -0.21]], 0.045, true), hi: false },
    ];

    return {
      skinTex, freckleTex, hotBlush, irisTex, hairTex, hairHiTex, hoodieTex, ribBump,
      jeansTex, denimBump, rocketPatch, nameTag, watchTex,
      headGeo, torsoGeo, legGeo, sleeveGeo, brow, strands,
    };
  }, []);

  // Animação dinâmica
  const rub = Math.sin(frame * 0.72); // esfregando rápido e visível!
  const shockJump = mood === "shocked" ? sparkIntensity * 0.075 : 0;
  const shockLean = gesture===10 ? .18+Math.sin(frame*.07)*.02 : wind ? -.025+Math.sin(frame*.12)*.025 : gesture===4 ? -.44+Math.sin(frame*.08)*.025 : mood === "shocked" ? -0.1 - sparkIntensity * 0.09 : Math.sin(frame * 0.06) * 0.015;
  const breath = Math.sin(frame * 0.11) * 0.011;

  const bc = (frame + 41) % 86;
  const blink = sniffing && Math.sin(frame*.12)>.75 ? .35 :
    mood === "shocked"
      ? 1.12 // olhos arregalados no susto!
      : bc >= 80 && bc <= 84
        ? Math.max(0.08, 1 - Math.sin(((bc - 80) / 4) * Math.PI) * 0.92)
        : 1;

  const talk = gesture===8 ? .5*Math.abs(Math.sin(frame*.25)) : mood === "rain" ? 0 : 0.25 + 0.75 * Math.abs(Math.sin(frame * 0.3));
  const cordSway = mood === "rubHands" ? rub * 0.08 : sparkIntensity * 0.22;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Sombra de contato */}
      <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.18, 0.8, 1]}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.3} />
      </mesh>

      <group position={[0, shockJump, 0]}>
        {/* === PERNAS JEANS + TÊNIS AZUL & MOSTARDA === */}
        {!seated && ([-1, 1] as const).map((s) => (
          <group key={s} position={[s * 0.105, 0.078+(walking?Math.max(0,Math.sin(frame*.18+s*1.57))*.035:0), walking ? Math.sin(frame*.18+s*1.57)*.08 : 0]} rotation={[walking ? Math.sin(frame*.18+s*1.57)*.14 : 0,0,0]}>
            <mesh geometry={a.legGeo} castShadow>
              <meshStandardMaterial map={a.jeansTex} bumpMap={a.denimBump} bumpScale={0.01} roughness={0.86} />
            </mesh>
            {/* Dobra jeans clara */}
            <mesh position={[0, 0.042, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 0.044, 16]} />
              <meshStandardMaterial color="#64748b" roughness={0.88} />
            </mesh>
            {/* Meias no exemplo do tapete; tênis nas demais cenas. */}
            {socks ? <group position={[0,-.012,.035]}><mesh scale={[.85,.55,1.32]}><sphereGeometry args={[.085,20,14]}/><meshStandardMaterial color="#f2f4eb" roughness={.95}/></mesh><mesh position={[0,0,.075]} scale={[.83,.50,.45]}><sphereGeometry args={[.08,16,12]}/><meshStandardMaterial color="#a7c2bc" roughness={.92}/></mesh></group> : <group position={[0, -0.026, 0.04]}>
              <mesh position={[0, -0.026, 0]} scale={[0.95, 0.44, 1.4]}>
                <cylinderGeometry args={[0.08, 0.084, 0.072, 16]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.62} />
              </mesh>
              <mesh position={[0, 0.01, -0.008]} scale={[0.9, 0.64, 1.3]}>
                <sphereGeometry args={[0.078, 14, 12]} />
                <meshStandardMaterial color="#0284c7" roughness={0.55} />
              </mesh>
              {/* Detalhe mostarda na lateral/língua */}
              <mesh position={[0, 0.036, 0.005]} scale={[0.68, 0.48, 0.72]}>
                <sphereGeometry args={[0.054, 10, 8]} />
                <meshStandardMaterial color="#f59e0b" roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.002, 0.08]} scale={[0.8, 0.44, 0.56]}>
                <sphereGeometry args={[0.07, 12, 10]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.5} />
              </mesh>
              {[0.018, 0.046].map((lz, li) => (
                <group key={li} position={[0, 0.048 - li * 0.01, lz]}>
                  <mesh rotation={[0.4, 0, 0.5]}>
                    <boxGeometry args={[0.06, 0.007, 0.009]} />
                    <meshStandardMaterial color="#ffffff" />
                  </mesh>
                  <mesh rotation={[0.4, 0, -0.5]}>
                    <boxGeometry args={[0.06, 0.007, 0.009]} />
                    <meshStandardMaterial color="#ffffff" />
                  </mesh>
                </group>
              ))}
            </group>}
          </group>
        ))}

        {seated && ([-1,1] as const).map(s=><group key={s} position={[s*.105,0,0]}>
          <mesh position={[0,.61,.19]} rotation={[Math.PI/2,0,0]}><capsuleGeometry args={[.079,.26,8,16]}/><meshStandardMaterial map={a.jeansTex} roughness={.86}/></mesh>
          <mesh position={[0,.40,.35]}><capsuleGeometry args={[.074,.27,8,16]}/><meshStandardMaterial map={a.jeansTex} roughness={.86}/></mesh>
          <mesh position={[0,.19,.41]} scale={[1,.52,1.5]}><sphereGeometry args={[.09,16,12]}/><meshStandardMaterial color="#2185b6"/></mesh><mesh position={[0,.16,.43]} scale={[1,.2,1.55]}><sphereGeometry args={[.09,16,12]}/><meshStandardMaterial color="#f7fafc"/></mesh>
        </group>)}
        {/* === TRONCO + MOLETOM CANELADO AZUL-PETRÓLEO + FONE NO PESCOÇO === */}
        <group position={[0, 0.645, 0]} rotation={[0, 0, shockLean]}>
          <mesh geometry={a.torsoGeo} scale={[1 + breath, 1 + breath * 0.6, 0.96 + breath]} castShadow>
            <meshStandardMaterial map={a.hoodieTex} bumpMap={a.ribBump} bumpScale={0.014} roughness={0.8} />
          </mesh>
          {/* Barra canelada inferior */}
          <mesh position={[0, 0.032, 0]}>
            <cylinderGeometry args={[0.214, 0.208, 0.058, 24]} />
            <meshStandardMaterial color="#115e59" roughness={0.86} />
          </mesh>
          {/* Bolso canguru limpo (bem à frente do torso, zero penetração!) */}
          <mesh position={[0, 0.175, 0.218]} rotation={[0.03, 0, 0]}>
            <boxGeometry args={[0.225, 0.125, 0.034]} />
            <meshStandardMaterial color="#0d5f59" roughness={0.82} />
          </mesh>
          {/* Costura central sutil do bolso */}
          <mesh position={[0, 0.234, 0.236]}>
            <boxGeometry args={[0.218, 0.009, 0.005]} />
            <meshStandardMaterial color="#5eead4" roughness={0.6} />
          </mesh>
          {/* Pespontos discretos e reforços têxteis no bolso do moletom. */}
          {[-1,1].map(side=><group key={side} position={[side*.108,.172,.239]}>{Array.from({length:8},(_,i)=><mesh key={i} position={[0,-.045+i*.012,0]} rotation={[0,0,side*.15]}><capsuleGeometry args={[.0015,.004,3,6]}/><meshStandardMaterial color="#6fbdad" roughness={.9}/></mesh>)}</group>)}
          <mesh position={[0,.112,.238]}><boxGeometry args={[.202,.004,.003]}/><meshStandardMaterial color="#278f82" roughness={.9}/></mesh>
          {/* Patch bordado de foguete no peito esquerdo (+X) */}
          <mesh position={[0.098, 0.395, 0.216]} rotation={[0, 0.36, 0]}>
            <circleGeometry args={[0.044, 24]} />
            <meshBasicMaterial map={a.rocketPatch} transparent />
          </mesh>
          {/* Etiqueta "TÉO" no peito direito (-X) */}
          <mesh position={[-0.088, 0.4, 0.216]} rotation={[0, -0.32, 0]}>
            <planeGeometry args={[0.092, 0.035]} />
            <meshBasicMaterial map={a.nameTag} />
          </mesh>
          {/* Cordões brancos com ponteiras metálicas douradas */}
          {([-1, 1] as const).map((s) => (
            <group key={s} position={[s * 0.045, 0.43, 0.224]} rotation={[0, 0, cordSway * s]}>
              <mesh>
                <cylinderGeometry args={[0.008, 0.008, 0.16, 8]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.7} />
              </mesh>
              <mesh position={[0, -0.086, 0]}>
                <cylinderGeometry args={[0.01, 0.009, 0.024, 8]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.88} roughness={0.18} />
              </mesh>
            </group>
          ))}
          {/* Gola camiseta branca */}
          <mesh position={[0, 0.568, 0.018]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.096, 0.02, 10, 22]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.78} />
          </mesh>
          {/* Capuz dobrado volumoso atrás */}
          <mesh position={[0, 0.52, -0.145]} rotation={[0.42, 0, 0]} scale={[1.28, 0.72, 0.85]}>
            <sphereGeometry args={[0.168, 18, 14]} />
            <meshStandardMaterial color="#115e59" roughness={0.86} />
          </mesh>

          {/* === FONE DE OUVIDO ESTILIZADO PENDURADO NO PESCOÇO (visível à frente da gola!) === */}
          <group position={[0, 0.565, 0.065]} rotation={[0.45, 0, 0]} scale={1.18}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.132, 0.018, 10, 24, Math.PI * 1.55]} />
              <meshStandardMaterial color="#0f172a" roughness={0.32} metalness={0.55} />
            </mesh>
            {([-1, 1] as const).map((s) => (
              <group key={s} position={[s * 0.125, -0.055, 0.128]} rotation={[0.25, s * 0.35, 0]}>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.052, 0.048, 0.04, 16]} />
                  <meshStandardMaterial color="#f97316" roughness={0.28} metalness={0.22} />
                </mesh>
                <mesh position={[s * .021,0,0]} rotation={[0,0,Math.PI/2]}><torusGeometry args={[.032,.003,6,20]}/><meshStandardMaterial color="#ffbd77" metalness={.3} roughness={.4}/></mesh>
                <mesh position={[s * -0.022, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.054, 0.054, 0.02, 16]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.78} />
                </mesh>
              </group>
            ))}
          </group>

          {/* === BRAÇOS === */}
          <group>
            {([-1,1] as const).map((side)=>{
              if(hideBothArms || (gesture===14 && side===1 && hideRightArm))return null;
              const point=(gesture===1 && side===1)||(gesture===11 && side===-1)||(gesture===12 && side===1); const sniff=gesture===2 && side===-1; const wave=gesture===3 && side===1; const dig=gesture===4 && side===1; const catchDrop=gesture===5 && side===1; const door=gesture===6 && side===-1; const tummy=(gesture===7||gesture===10)&&side===1; const bite=gesture===8&&side===1; const drink=gesture===9&&side===1;
              const pointingWeight=gesture===13 ? (side===-1 ? 1-pointBlend : pointBlend) : 0;
              const z= gesture===14 && side===1 ? .28+pointBlend*.93 : gesture===13 ? side*(.2+.75*pointingWeight)+Math.sin(frame*.07)*.035 : bite||drink ? 3.5+Math.sin(frame*.11)*.06 : tummy ? -.48 : door?.08:dig?.18+Math.sin(frame*.13)*.08:catchDrop?1.05+Math.sin(frame*.05)*.06:point?(gesture>=11?side*(.95+Math.sin(frame*.08)*.10):1.45+Math.sin(frame*.06)*.09):sniff?-.18+Math.sin(frame*.08)*.04:wave?1.8+Math.sin(frame*.16)*.18:side*.20+Math.sin(frame*.07+side)*.04;
              const rx= gesture===14 && side===1 ? -.25-pointBlend*.90 : gesture===13 ? -.2-.18*pointingWeight : bite||drink ? .65 : tummy ? -1.05 : door?-.36:dig?-.62:catchDrop?-.64:sniff?-.20:point?(gesture>=11?-.38:-.58):wave?-.4:-.20;
              return <group key={side} position={[side*.22,.48,.025]} rotation={[rx,0,z]}>
                <mesh position={[0,-.4,0]} geometry={a.sleeveGeo} castShadow><meshStandardMaterial map={a.hoodieTex} bumpMap={a.ribBump} bumpScale={.008} roughness={.8}/></mesh>
                <mesh position={[0,-.39,0]}><cylinderGeometry args={[.056,.052,.042,14]}/><meshStandardMaterial color="#115e59"/></mesh>
                <group position={[0,-.46,.01]}><mesh scale={[1.1,.9,.7]}><sphereGeometry args={[.05,14,12]}/><meshStandardMaterial map={a.skinTex}/></mesh>{[-.028,-.01,.01,.028].map((x,i)=><mesh key={i} position={[x,-.055,0]} rotation={[0,0,x*4]}><capsuleGeometry args={[.009,.035,4,8]}/><meshStandardMaterial map={a.skinTex}/></mesh>)}
                  {dig&&<group position={[0,-.03,.02]} rotation={[-rx,0,-z+.44]}><mesh position={[0,-.065,0]}><cylinderGeometry args={[.019,.019,.13,10]}/><meshStandardMaterial color="#986238"/></mesh><mesh position={[0,-.175,0]} scale={[1.0,1.5,.30]}><sphereGeometry args={[.055,14,10]}/><meshStandardMaterial color="#c4d4d6" metalness={.45} roughness={.3}/></mesh></group>}
                  {bite&&<group position={[0,-.055,.18]} rotation={[-rx,0,-z]}><mesh><boxGeometry args={[.14,.09,.075]}/><meshStandardMaterial color="#d49c5d" roughness={.9}/></mesh><mesh position={[0,.005,.04]}><boxGeometry args={[.12,.035,.01]}/><meshStandardMaterial color="#72ab50"/></mesh><mesh position={[0,-.02,.048]}><boxGeometry args={[.11,.018,.01]}/><meshStandardMaterial color="#e15e4e"/></mesh></group>}
                  {drink&&<group position={[0,-.06,.18]} rotation={[-rx,0,-z]}><mesh><cylinderGeometry args={[.055,.042,.14,16,1,true]}/><meshStandardMaterial color="#dcf8ff" transparent opacity={.38} roughness={.15} side={2}/></mesh><mesh position={[0,-.02,0]}><cylinderGeometry args={[.043,.041,.07,16]}/><meshStandardMaterial color="#72cbe9" transparent opacity={.65}/></mesh></group>}
                  {catchDrop&&<mesh position={[0,-.08,.045]} scale={[.65,1,.65]}><sphereGeometry args={[.035,16,12]}/><meshStandardMaterial color="#7fd8fa" transparent opacity={.8} roughness={.16}/></mesh>}
                </group>
              </group>})}
          </group>

          {/* === PESCOÇO === */}
          <mesh position={[0, 0.605, 0]}>
            <cylinderGeometry args={[0.072, 0.082, 0.13, 18]} />
            <meshStandardMaterial map={a.skinTex} roughness={0.62} />
          </mesh>

          {/* === CABEÇA v5 ULTRA DETALHADA === */}
          <group
            position={[0, 0.885, 0.015]}
            rotation={[
              mood === "rain" ? (gesture===10 ? .16 : sniffing ? -.08 + Math.sin(frame*.12)*.035 : gesture===4 ? .22 : gesture===5 ? -.08 : gesture===2 ? -.10 : .035) : mood === "rubHands" ? 0.06 : -0.05 - sparkIntensity * 0.08,
              lookX + (mood === "shocked" ? 0.20 : mood === "rain" ? (gesture===13 ? -.10+.20*pointBlend : gesture===10 ? .16 : sniffing ? -.08 + Math.sin(frame*.12)*.035 : gesture===4 ? .22 : gesture===5 ? .15 : gesture===1 ? .13 : Math.sin(frame*.035)*.04) : Math.sin(frame * 0.12) * 0.08),
              mood === "rain" ? (gesture===10 ? .16 : sniffing ? -.08+Math.sin(frame*.04)*.025 : Math.sin(frame*.04)*.025) : mood === "rubHands" ? rub * 0.035 : -0.08,
            ]}
          >
            <mesh geometry={a.headGeo} scale={[0.88, 0.91, 0.88]} castShadow>
              <meshStandardMaterial map={a.skinTex} roughness={0.56} />
            </mesh>

            {/* Orelhas */}
            {([-1, 1] as const).map((s) => (
              <group key={s} position={[s * 0.224, -0.005, -0.008]} rotation={[0, s * 0.2, 0]}>
                <mesh scale={[0.52, 0.86, 0.62]}>
                  <sphereGeometry args={[0.058, 12, 10]} />
                  <meshStandardMaterial map={a.skinTex} roughness={0.58} />
                </mesh>
                <mesh position={[s * 0.012, 0, 0.015]} scale={[0.32, 0.54, 0.35]}>
                  <sphereGeometry args={[0.042, 10, 8]} />
                  <meshStandardMaterial color="#d8987c" roughness={0.68} />
                </mesh>
              </group>
            ))}

            {/* Sardas + blush que fica mais rosadinho com o calor em s5! */}
            {([-1, 1] as const).map((s) => (
              <group key={s} position={[s * 0.125, -0.048, 0.205]} rotation={[0.08, s * 0.52, 0]}>
                <mesh>
                  <planeGeometry args={[0.112, 0.072]} />
                  <meshBasicMaterial map={a.freckleTex} transparent depthWrite={false} />
                </mesh>
                {Array.from({length:9},(_,i)=><mesh key={i} position={[(i%3-.9)*.022,(Math.floor(i/3)-1)*.012,.002]} scale={[1,.7,1]}><circleGeometry args={[.0016+(i%3)*.00045,8]}/><meshBasicMaterial color="#b97960" transparent opacity={.55}/></mesh>)}
                {mood === "rubHands" && warmth > 0.1 ? (
                  <mesh position={[0, 0, 0.003]}>
                    <planeGeometry args={[0.12, 0.078]} />
                    <meshBasicMaterial map={a.hotBlush} transparent opacity={warmth * 0.72} depthWrite={false} />
                  </mesh>
                ) : null}
              </group>
            ))}

            {/* === OLHOS v5 (sclera achatada 0.76 -> front 0.0426; íris em z=0.0472 -> zero corte!) === */}
            {([-1, 1] as const).map((s) => (
              <group key={s} position={[s * 0.085, 0.02, 0.202]} rotation={[0, s * 0.18, 0]}>
                <group scale={[mood === "shocked" ? 1.12 : 1, blink, 1]}>
                  <mesh scale={[1.04, 1.08, 0.76]}>
                    <sphereGeometry args={[0.058, 32, 24]} />
                    <meshStandardMaterial color="#ffffff" roughness={0.18} />
                  </mesh>
                  <mesh
                    position={[mood === "shocked" ? 0.014 : 0, mood === "rubHands" ? -0.008 : 0.002, 0.0482]}
                    scale={mood === "shocked" ? 0.86 : 1}
                  >
                    <circleGeometry args={[0.0395, 28]} />
                    <meshBasicMaterial map={a.irisTex} />
                  </mesh>
                  <mesh position={[.019,.018,.0507]}><circleGeometry args={[.003,10]}/><meshBasicMaterial color="#ffffff"/></mesh>
                  <mesh position={[-.014,-.012,.0505]}><circleGeometry args={[.0035,12]}/><meshBasicMaterial color="#c9f4ff"/></mesh>
                  <mesh position={[mood === "shocked" ? 0.022 : 0.012, 0.014, 0.05]}>
                    <circleGeometry args={[0.0085, 12]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                </group>
              </group>
            ))}

            {/* Sobrancelhas grossas expressivas */}
            {([-1, 1] as const).map((s) => (
              <mesh
                key={s}
                position={[s * 0.088, gesture===10 ? (s===-1?.09:.105) : sniffing ? (s === -1 ? .11 : .085) : mood === "shocked" ? 0.114 + sparkIntensity * 0.012 : 0.09, 0.224]}
                rotation={[0, s * 0.2, gesture===10 ? s*.20 : sniffing ? (s===-1 ? .18 : -.08) : mood === "shocked" ? s * -0.26 : s * -0.06]}
                geometry={a.brow}
              >
                <meshStandardMaterial color="#23140b" roughness={0.68} />
              </mesh>
            ))}

            {/* Nariz arredondado */}
            <mesh position={[0, -0.032, 0.246]} scale={sniffing ? [1.0+Math.sin(frame*.12)*.07, .86+Math.sin(frame*.12)*.05, 1.0] : [0.98, 0.82, 0.96]}>
              <sphereGeometry args={[0.028, 24, 18]} />
              <meshStandardMaterial color="#e5a687" roughness={0.55} />
            </mesh>

            {[-1,1].map(side=><mesh key={side} position={[side*.011,-.047,.268]} scale={[.65,.38,1]}><sphereGeometry args={[.0042,8,6]}/><meshStandardMaterial color="#bf795f" roughness={.7}/></mesh>)}
            {sniffing&&[-1,1].map(side=><mesh key={side} position={[side*.011,-.043,.268]} rotation={[.5,0,side*.16]} scale={[.8,.5,1]}><sphereGeometry args={[.0045,8,6]}/><meshStandardMaterial color="#a86150"/></mesh>)}
            {/* Boca v5 (à frente da cabeça -> zero corte!) */}
            <group position={[0, -0.108, 0.232]}>
              {serious ? <group position={[0,-.006,.003]} rotation={[0,0,Math.PI]}><mesh><torusGeometry args={[.033,.004,8,24,Math.PI]}/><meshStandardMaterial color="#a55b55" roughness={.55}/></mesh></group> : speech>0 ? <group scale={[1.05,.18+speech*1.35,1]}><mesh><circleGeometry args={[.043,24]}/><meshBasicMaterial color="#4c1020"/></mesh><mesh position={[0,.025,.003]}><boxGeometry args={[.054,.012,.005]}/><meshBasicMaterial color="#fff"/></mesh><mesh position={[0,-.022,.004]} scale={[1,.55,1]}><circleGeometry args={[.022,16]}/><meshBasicMaterial color="#ef8a91"/></mesh><mesh position={[0,0,.003]}><torusGeometry args={[.043,.006,8,24]}/><meshStandardMaterial color="#b85d63"/></mesh></group> : gesture===10 ? <mesh position={[0,-.01,0]}><torusGeometry args={[.036,.005,8,24,Math.PI]}/><meshStandardMaterial color="#a75855"/></mesh> : sniffing ? <group><mesh rotation={[0,0,Math.PI/2-.08]}><capsuleGeometry args={[.005,.046,5,10]}/><meshStandardMaterial color="#a75855"/></mesh></group> : mood === "shocked" ? (
                /* "O" de susto com dentinhos! */
                <group scale={[1.15, 1.12 + sparkIntensity * 0.35, 1]}>
                  <mesh>
                    <circleGeometry args={[0.044, 22]} />
                    <meshBasicMaterial color="#4c0519" />
                  </mesh>
                  <mesh position={[0, 0.025, 0.003]}>
                    <boxGeometry args={[0.052, 0.014, 0.005]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                  <mesh position={[0, -0.022, 0.003]} scale={[1.1, 0.6, 1]}>
                    <circleGeometry args={[0.022, 14]} />
                    <meshBasicMaterial color="#fb7185" />
                  </mesh>
                  <mesh position={[0, 0, 0.002]}>
                    <torusGeometry args={[0.044, 0.0085, 8, 22]} />
                    <meshStandardMaterial color="#c96b6b" roughness={0.5} />
                  </mesh>
                </group>
              ) : (
                /* Sorriso animado enquanto esfrega as mãos! */
                <group scale={[1.1, 0.85 + talk * 0.22, 1]}>
                  <mesh position={[0, 0.012, -0.002]} rotation={[0, 0, Math.PI]}>
                    <circleGeometry args={[0.052, 22, 0, Math.PI]} />
                    <meshBasicMaterial color="#581020" />
                  </mesh>
                  <mesh position={[0, 0.004, 0.002]}>
                    <boxGeometry args={[0.082, 0.016, 0.005]} />
                    <meshBasicMaterial color="#ffffff" />
                  </mesh>
                  <mesh position={[0, -0.022, 0.002]} scale={[1.15, 0.62, 1]}>
                    <circleGeometry args={[0.024, 14]} />
                    <meshBasicMaterial color="#fb7185" />
                  </mesh>
                  <mesh position={[0, 0.012, 0.002]} rotation={[0, 0, Math.PI]}>
                    <torusGeometry args={[0.052, 0.0075, 8, 18, Math.PI]} />
                    <meshStandardMaterial color="#c7776c" roughness={0.48} />
                  </mesh>
                </group>
              )}
            </group>

            {/* Cabelo repicado volumoso + 17 mechas (testa e sobrancelhas livres!) */}
            <mesh position={[0, 0.092, -0.028]} rotation={[-0.22, 0, 0]} scale={[1.07, 1.03, 1.06]}>
              <sphereGeometry args={[0.232, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.53]} />
              <meshStandardMaterial map={a.hairTex} roughness={0.5} />
            </mesh>
            <group position={[0, 0.032, -0.01]} rotation={[0,0,wind? Math.sin(frame*.18)*.045:0]} scale={[1.05, 1.03, 1.05]}>
              {a.strands.map((st, i) => (
                <mesh key={i} geometry={st.geo} castShadow>
                  <meshStandardMaterial map={st.hi ? a.hairHiTex : a.hairTex} roughness={st.hi ? 0.38 : 0.5} />
                </mesh>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
