import { useCurrentFrame } from "remotion";
import { useMemo } from "react";
import { Bar } from "./Bar";
import { FigureSet, type FigurePose } from "./Figure";
import { MATTE, PALETTE } from "../theme";
import { PYRAMID_HALF } from "./siteConstants";
import { halfAt, mat } from "./Pyramid";
import { rng } from "./Jungle";

// Cena 3 — a obra. Pedreira (jazida) de sascab a leste da pirâmide, num recinto compacto (~14 × 28 m) visto AO LONGE do
// eixo leste–oeste: frente de corte de calcário com DUPLAS de cortadores (um segura o cinzel, o outro bate com o martelo
// de pedra) → blocos lavrados com aparelhadores → trenó com bloco sendo puxado para a pirâmide por cordas (primeiro
// plano); forno de cal com fumaça, foguenteiro de vara e cesteiros. A câmera de close (cuttersClose) entra pelas duplas;
// a de média (quarryView) mostra toda a operação; a rampa de terra + a pirâmide aparecem ao fundo.
// Escala das figuras: scale 2,5 ≈ 1,75 m num mundo 1 u3d = 1 m.
const FIG = 2.5;
const RAMP_H = 9;
const KILN: [number, number, number] = [78, 1.4, 21];
const Smoke: React.FC<{ on: number }> = ({ on }) => {
  const frame = useCurrentFrame();
  if (on < 0.01) return null;
  return (
    <group position={[KILN[0], 4.6, KILN[2]]}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const u = ((frame * 0.011 + i / 6) % 1) * on;
        return (
          <sprite key={i} position={[Math.sin(i * 2.1 + frame * 0.02) * 1.2 + u * 2.5, u * 9, Math.cos(i * 1.3) * 0.9]} scale={[2 + u * 5, 2 + u * 5, 1]}>
            <spriteMaterial color="#d9d5ca" transparent opacity={0.6 * (1 - u) * Math.min(1, on * 2)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

export const Quarry: React.FC<{ cut: number; ramp: number; plaster: number; build: number; crew: number }> = ({ cut, ramp, plaster, build, crew }) => {
  const frame = useCurrentFrame();
  const k = Math.min(1, Math.max(0, cut));
  const kr = Math.min(1, Math.max(0, ramp));
  // blocos lavrados (x, z, rotação): dois filerais (norte e sul) deixando o corredor central livre para o trenó
  const blocks = useMemo(
    () => ([[65, 20.5, 1.2], [69.5, 13.2, 0.5], [69.5, 19.2, 2.1], [74, 21, 0.3], [78, 13.6, 1.6], [82.5, 19.6, 0.8]] as [number, number, number][]),
    [],
  );
  const rubble = useMemo(() => ([[57.5, 8.5, 2.0], [57, 24.5, 1.8], [86.5, 5.5, 2.4], [86.5, 23.5, 1.6], [62, 26.5, 1.4]] as [number, number, number][]), []);
  // cortadores na frente de corte: 4 duplas — o segurador cola na parede (x 62,9) com o cinzel, o batedor meio passo atrás (x 63,9)
  const cutters: FigurePose[] = useMemo(() => {
    const r = rng(21);
    const out: FigurePose[] = [];
    [10.0, 13.0, 16.0, 19.0].forEach((z0, i) => {
      out.push({ x: 63.9 + r() * 0.3, y: 0.05, z: z0 - 0.22, yaw: -Math.PI / 2 + 0.1, scale: FIG, robe: i % 3, accent: i % 4, bare: true, bend: 0.22,
        rArm: 0.75 + 0.65 * (0.5 + 0.5 * Math.sin(frame * 0.5 + i * 1.9)), rTool: 1, lArm: 0.5 });
      out.push({ x: 62.95 + r() * 0.2, y: 0.05, z: z0 + 0.22, yaw: -Math.PI / 2 - 0.08, scale: FIG, robe: (i + 1) % 3, accent: (i + 2) % 4, bare: true, bend: 0.2,
        lArm: 1.3, lTool: 4, rArm: 1.25, rTool: 0 });
    });
    return out;
  }, [frame]);
  // aparelhadores junto aos blocos lavrados: cinzel na aresta e martelo
  const chippers: FigurePose[] = useMemo(
    (): FigurePose[] => [
      ...([[69.5, 15.1], [78, 15.5]] as [number, number][]).map(([x, z], i): FigurePose => ({
        x: x + 0.2, y: 0.05, z, yaw: Math.PI + 0.15, scale: FIG, robe: (i + 1) % 3, accent: (i + 2) % 4, bare: true, bend: 0.5,
        rArm: 0.7 + 0.6 * (0.5 + 0.5 * Math.sin(frame * 0.55 + (i + 2) * 2.1)), rTool: 1, lArm: 1.05, lTool: 4,
      })),
    ],
    [frame],
  );
  // dupla "herói" do close (cuttersClose, vista a OESTE): bloco (66,4) a sudeste da jazida; os dois no lado NORTE do bloco,
  // de frente para a face norte (sul). Atenção à convenção do Figure: o braço "l" (−x) é a mão DIREITA anatômica de quem olha
  // +z — fica voltada para a câmera (oeste). Segurador: cinzel na mão direita encostado na face; batedor: martelo de pedra na
  // mão direita, braço balançando até o cinzel.
  const hero: FigurePose[] = useMemo(
    (): FigurePose[] => [
      { x: 65.7, y: 0.05, z: 2.65, yaw: 0.15, scale: FIG, robe: 0, accent: 2, bare: true, bend: 0.35, lArm: 0.9, lTool: 4, rArm: 0.5 },
      { x: 65.2, y: 0.05, z: 2.15, yaw: -0.3, scale: FIG, robe: 2, accent: 1, bare: true, bend: 0.25, lArm: 0.5 + 0.9 * (0.5 + 0.5 * Math.sin(frame * 0.55)), lTool: 1, rArm: 0.45 },
    ],
    [frame],
  );
  // trenó: 6 puxadores em duas fileiras, de costas para o trenó, puxando as cordas (inclinação para trás)
  const sledge: FigurePose[] = useMemo(
    () => ([[72.6, -1.7], [72.6, 1.7], [70.4, -1.7], [70.4, 1.7], [68.2, -1.7], [68.2, 1.7]] as [number, number][]).map(([x, dz], i) => ({
      x, y: 0.05, z: 16 + dz, yaw: -Math.PI / 2 + (i % 2 ? 0.12 : -0.12), scale: FIG, robe: i % 3, accent: (i + 3) % 4, bare: true,
      bend: -0.32 + 0.05 * Math.sin(frame * 0.3 + i), rArm: -1.1, lArm: -1.1,
    })),
    [frame],
  );
  // foguenteiro de vara na boca do forno + outro jogando lenha; cesteiros carregando calcário até o forno
  const tenders: FigurePose[] = useMemo(() => {
    const loop = (x0: number, z0: number, x1: number, z1: number, phase: number) => {
      const u = ((frame * 0.0022 + phase) % 1) * 2;
      const go = u < 1;
      const t = go ? u : 2 - u;
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      const yaw = Math.atan2((x1 - x0) * (go ? 1 : -1), (z1 - z0) * (go ? 1 : -1));
      return { x, z, yaw, load: (go ? 2 : 0) as 0 | 2 };
    };
    const c1 = loop(70.2, 17.6, 80.3, 22.9, 0.0);
    const c2 = loop(71.5, 18.4, 80.3, 22.9, 0.5);
    return [
      { x: 82.0, y: 0.05, z: 21, yaw: -Math.PI / 2, scale: FIG, robe: 1, accent: 1, bare: true, bend: 0.25, rArm: 1.0 + 0.12 * Math.sin(frame * 0.4), rTool: 3, lArm: 0.3 },
      { x: 81.6, y: 0.05, z: 23.9, yaw: Math.atan2(KILN[0] - 81.6, KILN[2] - 23.9), scale: FIG, robe: 2, accent: 3, bare: true, bend: 0.2,
        rArm: 0.5 + 0.9 * (0.5 + 0.5 * Math.sin(frame * 0.35 + 1)), rTool: 0, lArm: 0.3 },
      { x: c1.x, y: 0.05 + 0.04 * Math.abs(Math.sin(frame * 0.22)), z: c1.z, yaw: c1.yaw, scale: FIG, robe: 0, accent: 2, bare: true, bend: 0.1, rArm: 0.2, lArm: 0.2, load: c1.load, stride: 0.4, walk: frame * 0.22 },
      { x: c2.x, y: 0.05 + 0.04 * Math.abs(Math.sin(frame * 0.22 + 1.1)), z: c2.z, yaw: c2.yaw, scale: FIG, robe: 1, accent: 0, bare: true, bend: 0.1, rArm: 0.2, lArm: 0.2, load: c2.load, stride: 0.4, walk: frame * 0.22 + 1.1 },
    ];
  }, [frame]);
  // rampa de terra contra a face leste: do solo (leste) até a altura atual da obra (oeste); cresce com ramp.on
  const A = { x: PYRAMID_HALF + 2.5 + 16 * kr, y: 0 };
  const B = { x: halfAt(RAMP_H * kr) + 0.8, y: RAMP_H * kr };
  const rampLen = Math.hypot(B.x - A.x, B.y - A.y);
  const rampAng = Math.atan2(B.y - A.y, B.x - A.x);
  const rampOp = Math.min(1, kr * 4);
  // bloco na rampa (a 30 % da subida) e puxadores acima dele, em duas fileiras, com cordas
  const blockT = 0.3;
  const onRamp = (t: number, dz: number, lift = 0): [number, number, number] => [A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t + lift, dz];
  const pullers: FigurePose[] = [];
  for (let i = 0; i < 6; i++) {
    const d = 1.9 + i * 1.6;
    const t = blockT + d / Math.max(rampLen, 0.01);
    if (t > 0.94) break;
    pullers.push({ x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t + 0.05, z: (i % 2 ? 1.7 : -1.7), yaw: -Math.PI / 2 + (i % 2 ? 0.15 : -0.15), scale: FIG,
      robe: i % 3, accent: (i + 1) % 4, bare: true, bend: 0.18 + 0.05 * Math.sin(frame * 0.3 + i), rArm: -1.05, lArm: -1.05 });
  }
  const lastT = pullers.length ? blockT + (1.9 + (pullers.length - 1) * 1.6) / Math.max(rampLen, 0.01) : blockT;
  // rebocadores na face norte (plasterLow, vista de perfil a leste): colados na parede (0,9 m), de frente para ela; o braço +x
  // (= esquerdo anatômico, voltado para a câmera leste) sobe e desce com a tábua de cal espalhando a mancha branca; a outra mão na parede.
  const plasterers: FigurePose[] = useMemo(
    () => [-18, -14, -10, 8, 13, 18].map((x, i) => ({
      x, y: 0.05, z: -PYRAMID_HALF - 0.9, yaw: 0, scale: FIG * Math.max(0.001, crew), robe: 8, accent: i % 4, bend: 0.16,
      rArm: 1.05 + 0.3 * Math.sin(frame * 0.5 + i * 1.3), rTool: 5, lArm: 1.15,
    })),
    [frame, crew],
  );
  // crew (trilha crew.on): os rebocadores encolhem até sumir quando a câmera deixa o plano do reboco (início da S4);
  // daí em diante nenhuma figura de obra aparece no vídeo.
  const plastering = plaster > 0.02 && build > 0.98 && crew > 0.02;
  // sítio da pedreira (jazida, blocos, entulho, forno, fogo, fumaça) só existe enquanto quarry.cut > 0: a trilha vai a 0
  // no corte da pedreira para o plano geral (0:24), então nada da obra fica de pé nas cenas seguintes.
  const site = k > 0.02;
  return (
    <group>
      {site ? (
        <group>
      {/* piso de sascab da jazida */}
      <mesh position={[72, 0.04, 16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[32, 19]} />
        <meshStandardMaterial color={PALETTE.limestoneLight} transparent opacity={0.75 * k} {...MATTE} />
      </mesh>
      {/* jazida: frente de corte de calcário (face voltada para leste/câmera) + banca inferior atrás */}
      <group scale={[1, Math.min(1, k * 2), 1]}>
        <mesh position={[60, 1.75, 16]} castShadow receiveShadow>
          <boxGeometry args={[3, 3.5, 15]} />
          {mat(PALETTE.limestoneLight)}
        </mesh>
        <mesh position={[61.62, 1.4, 16]} receiveShadow>
          <boxGeometry args={[0.3, 2.8, 14.6]} />
          {mat(PALETTE.limestone)}
        </mesh>
        {[-5, -2.5, 0, 2.5, 5].map((z) => (
          <mesh key={"g" + z} position={[61.8, 1.4, 16 + z]}>
            <boxGeometry args={[0.06, 2.6, 0.18]} />
            {mat(PALETTE.limestoneDark)}
          </mesh>
        ))}
        {/* marcas de cunha na frente de corte (linhas de fenda onde as duplas trabalham) */}
        {[10.0, 13.0, 16.0, 19.0].map((z) => (
          <mesh key={"w" + z} position={[61.82, 1.25, z]}>
            <boxGeometry args={[0.05, 1.1, 0.08]} />
            {mat("#5a5446")}
          </mesh>
        ))}
        <mesh position={[56.5, 0.9, 16]} receiveShadow castShadow>
          <boxGeometry args={[4, 1.8, 17]} />
          {mat(PALETTE.limestoneLight)}
        </mesh>
      </group>
      {/* blocos lavrados (aparecem com quarry.cut) */}
      {blocks.map(([x, z, rot], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, rot, 0]} scale={[1, Math.min(1, k * 3 - i * 0.25), 1]}>
          <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.4, 1.4, 1.6]} />
            {mat(PALETTE.limestone)}
          </mesh>
        </group>
      ))}
      {/* entulho */}
      {rubble.map(([x, z, r], i) => (
        <mesh key={"r" + i} position={[x, 0, z]} scale={[1, 0.35, 1]} castShadow>
          <sphereGeometry args={[r, 7, 5]} />
          {mat(PALETTE.limestoneLight)}
        </mesh>
      ))}
      {/* martelos de pedra e cunhas no chão junto à frente de corte */}
      {[[64.6, 9.0], [64.2, 14.1], [64.9, 19.3]].map(([x, z], i) => (
        <group key={"h" + i} position={[x, 0, z]} rotation={[0, i * 1.3, 0]}>
          <mesh position={[0, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.9, 5]} />
            {mat(PALETTE.wood)}
          </mesh>
          <mesh position={[0.3, 0.12, 0]} castShadow>
            <boxGeometry args={[0.42, 0.24, 0.24]} />
            {mat("#6a6459")}
          </mesh>
        </group>
      ))}
      {/* forno de cal + boca de fogo voltada para a câmera + lenha */}
      <mesh position={KILN} castShadow receiveShadow>
        <boxGeometry args={[3.8, 2.8, 3.8]} />
        {mat(PALETTE.limestoneDark)}
      </mesh>
      <mesh position={[KILN[0], 3.4, KILN[2]]} castShadow>
        <cylinderGeometry args={[0.6, 0.9, 1.6, 8]} />
        {mat(PALETTE.limestoneDark)}
      </mesh>
      <mesh position={[KILN[0] + 1.92, 0.9, KILN[2]]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.2, 1.2]} />
        <meshBasicMaterial color={PALETTE.sunWarm} transparent opacity={0.9} />
      </mesh>
      <pointLight position={[KILN[0] + 1.5, 1.2, KILN[2]]} color={PALETTE.sunWarm} intensity={8} distance={14} decay={2} />
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={"wd" + i} position={[KILN[0] + 2.4 + (i % 2) * 0.5, 0.14 + Math.floor(i / 2) * 0.28, KILN[2] - 1.6]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 1.6, 5]} />
          {mat(PALETTE.woodDark)}
        </mesh>
      ))}
      <Smoke on={Math.min(1, k + kr)} />
        </group>
      ) : null}
      {/* trenó com bloco + varais + cordas até as mãos dos puxadores */}
      {k > 0.3 ? (
        <group>
          <mesh position={[81.6, 0.25, 16]} castShadow receiveShadow>
            <boxGeometry args={[3.2, 0.3, 2.4]} />
            {mat(PALETTE.woodDark)}
          </mesh>
          <mesh position={[81.6, 1.1, 16]} castShadow>
            <boxGeometry args={[2.6, 1.4, 2.2]} />
            {mat(PALETTE.limestone)}
          </mesh>
          {[-1.6, 1.6].map((z) => (
            <Bar key={"pole" + z} a={[73.5, 0.9, 16 + z]} b={[81.6, 0.9, 16 + z]} r={0.09} color={PALETTE.wood} />
          ))}
          {[-1.7, 1.7].map((z) => (
            <Bar key={"rope" + z} a={[73.5, 0.95, 16 + z]} b={[69.0, 1.2, 16 + z]} r={0.045} color="#c9b48a" />
          ))}
          <FigureSet poses={sledge} />
        </group>
      ) : null}
      {/* rampa de terra (sobe com a pirâmide, surge com fade) + troncos + bloco + cordas + puxadores */}
      {kr > 0.01 ? (
        <>
          <mesh position={[(A.x + B.x) / 2, (A.y + B.y) / 2 - 0.5, 0]} rotation={[0, 0, rampAng]} castShadow receiveShadow>
            <boxGeometry args={[rampLen, 1, 7]} />
            <meshStandardMaterial color={PALETTE.thatchDark} transparent opacity={rampOp} {...MATTE} />
          </mesh>
          {Array.from({ length: Math.max(1, Math.floor(rampLen / 3.2)) }, (_, i) => {
            const t = (i + 0.5) / Math.max(1, Math.floor(rampLen / 3.2));
            const p = onRamp(t, 0, 0.12);
            return <Bar key={"log" + i} a={[p[0], p[1], -3.4]} b={[p[0], p[1], 3.4]} r={0.14} color={PALETTE.woodDark} opacity={rampOp} />;
          })}
          {[-3.2, 3.2].map((z) => (
            <Bar key={"rail" + z} a={onRamp(0.02, z, 0.75)} b={onRamp(0.98, z, 0.75)} r={0.06} color="#c9b48a" opacity={rampOp} />
          ))}
          <mesh position={onRamp(blockT, 0, 0.9)} rotation={[0, 0, rampAng]} castShadow>
            <boxGeometry args={[2.2, 1.4, 2.2]} />
            {mat(PALETTE.limestone)}
          </mesh>
          {pullers.length > 0 ? (
            <>
              {[-0.9, 0.9].map((z) => (
                <Bar key={"rrope" + z} a={onRamp(blockT, z, 0.45)} b={onRamp(lastT, z * 1.9, 0.95)} r={0.045} color="#c9b48a" />
              ))}
              <FigureSet poses={pullers} />
            </>
          ) : null}
        </>
      ) : null}
      {/* bloco baixo da dupla herói (1 m) com marcas de cinzel no topo */}
      <group scale={[1, Math.min(1, k * 3), 1]}>
        <mesh position={[66, 0.5, 4]} rotation={[0, -0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.4, 1.0, 1.8]} />
          {mat(PALETTE.limestone)}
        </mesh>
        {[-0.5, 0.1, 0.7].map((dx) => (
          <mesh key={"cm" + dx} position={[66 + dx, 1.005, 3.9]} rotation={[0, -0.1, 0]}>
            <planeGeometry args={[0.08, 1.2]} />
            <meshBasicMaterial color="#6a6459" />
          </mesh>
        ))}
      </group>
      {k > 0.05 ? (
        <>
          <FigureSet poses={hero} />
          <FigureSet poses={cutters} />
          <FigureSet poses={chippers} />
          <FigureSet poses={tenders} />
        </>
      ) : null}
      {/* reboco: balde de cal aos pés e "remendo" de cal fresca na parede atrás de cada rebocador */}
      {plastering ? (
        <group>
          {plasterers.map((p, i) => (
            <group key={"pb" + i}>
              <mesh position={[p.x - 0.95, 0.3, p.z + 0.45]} castShadow>
                <cylinderGeometry args={[0.36, 0.3, 0.55, 8]} />
                {mat("#bdb6a6")}
              </mesh>
              <mesh position={[p.x - 1.4, 0.08, p.z + 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[0.6, 10]} />
                <meshStandardMaterial color="#f1eee6" {...MATTE} />
              </mesh>
              <mesh position={[p.x, 1.35, -PYRAMID_HALF - 0.05]}>
                <planeGeometry args={[5.2, 2.5]} />
                <meshStandardMaterial color="#f4f1e8" transparent opacity={0.9 * plaster} {...MATTE} />
              </mesh>
            </group>
          ))}
          <FigureSet poses={plasterers} />
        </group>
      ) : null}
    </group>
  );
};
