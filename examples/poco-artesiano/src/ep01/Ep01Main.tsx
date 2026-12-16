import { AbsoluteFill, Sequence, random, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./Captions";
import { SC } from "./config";
import { S1, S2, S3, S4, S5, S6 } from "./scenes";
import { Soundtrack } from "./Soundtrack";

// EP01 — "O dia em que tudo parou" (80,5 s = 2415 f, 1080×1920, 30 fps).
// Estilo cinematográfico realista: stills fotográficos + câmera virtual + grade fria +
// grão + vinheta. A criatura jamais aparece: só a reação da pessoa e o vazio.

export const Ep01Main: React.FC = () => {
  const frame = useCurrentFrame();
  const gx = Math.floor(random(`gx${frame}`) * 256);
  const gy = Math.floor(random(`gy${frame}`) * 256);
  return (
    <AbsoluteFill style={{ backgroundColor: "#07090b" }}>
      <Sequence from={SC.s1.start} durationInFrames={SC.s1.dur}>
        <S1 />
      </Sequence>
      <Sequence from={SC.s2.start} durationInFrames={SC.s2.dur}>
        <S2 />
      </Sequence>
      <Sequence from={SC.s3.start} durationInFrames={SC.s3.dur}>
        <S3 />
      </Sequence>
      <Sequence from={SC.s4.start} durationInFrames={SC.s4.dur}>
        <S4 />
      </Sequence>
      <Sequence from={SC.s5.start} durationInFrames={SC.s5.dur}>
        <S5 />
      </Sequence>
      <Sequence from={SC.s6.start} durationInFrames={SC.s6.dur}>
        <S6 />
      </Sequence>

      {/* Grade global: tom frio + vinheta + grão animado */}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <AbsoluteFill style={{ backgroundColor: "rgba(18,26,36,0.10)" }} />
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse 78% 68% at 50% 46%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.52) 100%)",
          }}
        />
        <AbsoluteFill
          style={{
            backgroundImage: `url(${staticFile("ep01/grain.png")})`,
            backgroundSize: "256px 256px",
            backgroundPosition: `${gx}px ${gy}px`,
            opacity: 0.06,
            mixBlendMode: "overlay",
          }}
        />
      </AbsoluteFill>

      <Captions />
      <Soundtrack />
    </AbsoluteFill>
  );
};
