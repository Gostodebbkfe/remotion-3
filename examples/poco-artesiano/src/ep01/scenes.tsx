import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "../theme";

// Shot: imagem fotográfica com câmera virtual (push-in/pan/shake) e grade fria base.
type ShotProps = {
  src: string;
  scale: number;
  x?: number;
  y?: number;
  shake?: number; // amplitude em % do quadro
  extraFilter?: string;
};

const Shot: React.FC<ShotProps> = ({ src, scale, x = 0, y = 0, shake = 0, extraFilter = "" }) => {
  const f = useCurrentFrame();
  const sx = shake ? Math.sin(f * 1.7) * shake + Math.sin(f * 0.53 + 1.2) * shake * 0.6 : 0;
  const sy = shake ? Math.cos(f * 1.31 + 0.4) * shake * 0.8 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${x + sx}%, ${y + sy}%) scale(${scale})`,
          filter: `saturate(0.72) contrast(1.06) brightness(0.97) ${extraFilter}`,
        }}
      />
    </AbsoluteFill>
  );
};

// S1 — O despertar (360 f): hold + push-in lento; fade-in do preto.
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [0, 360], [1.04, 1.13]);
  const fade = interpolate(f, [0, 24], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Shot src="ep01/s1-acorda.jpg" scale={scale} />
      <AbsoluteFill style={{ backgroundColor: "#000000", opacity: fade }} />
    </AbsoluteFill>
  );
};

// S2 — A rua vazia (390 f): OTS da cortina [0,165) → corte seco → rua com pan lateral.
export const S2: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 165) {
    return <Shot src="ep01/s2-ots.jpg" scale={interpolate(f, [0, 165], [1.02, 1.07])} />;
  }
  const t = f - 165;
  const x = interpolate(t, [0, 225], [7, -7]);
  return <Shot src="ep01/s2-rua.jpg" scale={1.09} x={x} />;
};

// Insert do celular (S3): tela "SEM SINAL".
const PhoneInsert: React.FC<{ local: number }> = ({ local }) => {
  const op = interpolate(local, [285, 297], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = interpolate(local, [285, 297], [0.95, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bars = [20, 34, 48, 62];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 400, opacity: op }}>
      <div
        style={{
          width: 470,
          borderRadius: 30,
          border: "3px solid rgba(214,220,226,0.45)",
          background: "rgba(7,9,11,0.93)",
          padding: "46px 40px 40px",
          transform: `scale(${pop})`,
          textAlign: "center",
          boxShadow: "0 18px 60px rgba(0,0,0,0.6)",
        }}
      >
        <div style={{ display: "flex", gap: 12, justifyContent: "center", alignItems: "flex-end", height: 66 }}>
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                width: 24,
                height: h,
                borderRadius: 4,
                background: i < 2 ? "rgba(232,236,240,0.92)" : "rgba(232,236,240,0.2)",
              }}
            />
          ))}
        </div>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 54,
            letterSpacing: 8,
            color: "#e8ecef",
            marginTop: 30,
          }}
        >
          SEM SINAL
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 26, letterSpacing: 4, color: "#7d868e", marginTop: 14 }}>
          SEM SERVIÇO
        </div>
      </div>
    </AbsoluteFill>
  );
};

// S3 — Os sons da noite (420 f): hold + micro-tremor nos ecos; insert do celular em 285.
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [0, 420], [1.03, 1.08]);
  let shake = 0;
  for (const c of [75, 150, 225]) {
    const d = f - c;
    if (d >= 0 && d < 18) {
      shake += 0.35 * Math.sin((d / 18) * Math.PI);
    }
  }
  return (
    <AbsoluteFill>
      <Shot src="ep01/s3-escuta.jpg" scale={scale} shake={shake} />
      {f >= 285 ? <PhoneInsert local={f} /> : null}
    </AbsoluteFill>
  );
};

// S4 — A pessoa na calçada (570 f): fresta [0,90) → rua [90,306) com SILÊNCIO [261,306)
// (mundo congela: shake zera e a dessaturação cai) → Bryan [306,570).
export const S4: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 90) {
    return <Shot src="ep01/s4-fresta.jpg" scale={interpolate(f, [0, 90], [1.0, 1.05])} />;
  }
  if (f < 306) {
    const scale = interpolate(f, [90, 261, 306], [1.03, 1.09, 1.105]);
    const shake =
      f < 261 ? interpolate(f, [180, 261], [0, 0.45], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
    const dip = interpolate(f, [261, 270, 298, 306], [1, 0.55, 0.55, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return <Shot src="ep01/s4-homem.jpg" scale={scale} shake={shake} extraFilter={`saturate(${dip})`} />;
  }
  const scale = interpolate(f, [306, 570], [1.05, 1.13]);
  const shake = interpolate(f, [306, 360, 570], [0.5, 0.2, 0.08], { extrapolateRight: "clamp" });
  return <Shot src="ep01/s4-bryan.jpg" scale={scale} shake={shake} />;
};

// S5 — Medo sem nome (360 f): dolly-out (mais fechado → médio).
export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [0, 360], [1.12, 1.0]);
  return <Shot src="ep01/s5-parede.jpg" scale={scale} />;
};

// S6 — Fecho (315 f): push-in no olho → fade → cartela tipográfica [252,315).
export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const scale = interpolate(f, [0, 240], [1.0, 1.08]);
  const black = interpolate(f, [234, 249], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleOp = interpolate(f, [252, 266], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const titleScale = interpolate(f, [252, 300], [0.97, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Shot src="ep01/s6-olho.jpg" scale={scale} />
      <AbsoluteFill style={{ backgroundColor: "#000000", opacity: black }} />
      {f >= 252 ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#050607",
            opacity: titleOp,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ transform: `scale(${titleScale})`, textAlign: "center", padding: "0 60px" }}>
            <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 68, letterSpacing: 5, color: "#e9edf0", lineHeight: 1.3 }}>
              QUANDO O MUNDO
              <br />
              FECHOU OS OLHOS
            </div>
            <div style={{ width: 360, height: 3, backgroundColor: "#8a6d3b", margin: "40px auto" }} />
            <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 34, letterSpacing: 9, color: "#9aa3ab" }}>
              EP01 · O DIA EM QUE TUDO PAROU
            </div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
