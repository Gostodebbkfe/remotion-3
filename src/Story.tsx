import React from "react";
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {Backdrop} from "./components/Backdrop";
import {Snow} from "./components/Snow";
import {Stage} from "./components/Stage";
import {TitleBlock} from "./components/TitleBlock";
import {Caption} from "./components/Caption";
import {GiftBox} from "./components/GiftBox";
import {Ornament, Wordmark} from "./components/Wordmark";
import {BigFlake, Glow, Sparkles, Star} from "./components/Fx";
import {Pencil} from "./components/Pencil";
import {COLORS, FONTS, PANEL} from "./theme";
import {float, mix, pop, ramp, wobble} from "./utils/anim";
import {STORY, VO} from "./data/story";
import {installFonts} from "./fonts";

installFonts();

const [A1, A2, A3, A4, A5] = STORY;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

const BOY = "sprites/boy-avatar.png";
const BOY_FULL = "sprites/boy-full.png";
const SPRITE_GIRL = "sprites/girl-naughty.png";
const COAL = "sprites/coal.png";
const TOYS = ["sprites/toy-teddy.png", "sprites/toy-car.png", "sprites/toy-ball.png"];

/* ------------------------------------------------------- quadro de lista */
const ListRow: React.FC<{
  y: number;
  good: boolean;
  photo?: string;
  name: string;
  mark: number; // 0-1 desenho da marca
  delay: number;
  frame: number;
  fps: number;
  silhouette?: boolean;
  wide?: boolean;
}> = ({y, good, photo, name, mark, delay, frame, fps, silhouette, wide}) => {
  const s = pop(frame, fps, delay, {damping: 14, stiffness: 95});
  const color = good ? "#2E7D4F" : "#B02A3A";
  return (
    <div
      style={{
        position: "absolute",
        left: 6,
        top: y,
        width: 330,
        height: 92,
        display: "flex",
        alignItems: "center",
        gap: 14,
        opacity: s,
        transform: `translateX(${good ? mix(-40, 0, s) : mix(40, 0, s)}px)`,
      }}
    >
      {/* retrato */}
      <div
        style={{
          width: 78,
          height: 78,
          borderRadius: "50%",
          overflow: "hidden",
          flexShrink: 0,
          background: silhouette ? "linear-gradient(160deg,#5b6472,#2f3540)" : "#EFE6D2",
          boxShadow: `0 0 0 3px ${good ? "#2E7D4F" : "#B02A3A"}, 0 8px 16px rgba(0,0,0,0.25)`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {photo ? (
          <Img
            src={staticFile(photo)}
            style={
              wide
                ? {width: "132%", height: "132%", objectFit: "contain"}
                : {width: "168%", height: "168%", objectFit: "cover", objectPosition: "50% 42%"}
            }
          />
        ) : (
          <span style={{fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 40, color: "#c9d2e0"}}>?</span>
        )}
      </div>
      {/* nome escrito à mão */}
      <div style={{flex: 1}}>
        <div
          style={{
            fontFamily: FONTS.serif,
            fontStyle: "italic",
            fontSize: 33,
            color: "#4A3320",
            textDecorationLine: mark > 0.55 && !good ? "line-through" : undefined,
            textDecorationColor: color,
            textDecorationThickness: 4,
          }}
        >
          {name}
        </div>
        <div style={{height: 2, background: "rgba(74,51,32,0.22)", marginTop: 6}} />
      </div>
      {/* marca */}
      <svg width="52" height="52" viewBox="0 0 52 52" style={{flexShrink: 0}}>
        {good ? (
          <path
            d="M9 27 L21 39 L43 12"
            fill="none"
            stroke="#2E7D4F"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="60"
            strokeDashoffset={60 - 60 * mark}
          />
        ) : (
          <>
            <path d="M12 12 L40 40" stroke="#B02A3A" strokeWidth="8" strokeLinecap="round" strokeDasharray="40" strokeDashoffset={40 - 40 * mark} />
            <path d="M40 12 L12 40" stroke="#B02A3A" strokeWidth="8" strokeLinecap="round" strokeDasharray="40" strokeDashoffset={40 - 40 * Math.max(0, mark - 0.35) / 0.65} />
          </>
        )}
      </svg>
    </div>
  );
};

const ListBoard: React.FC<{frame: number; fps: number; enter: number; marks: number}> = ({
  frame,
  fps,
  enter,
  marks,
}) => (
  <div
    style={{
      position: "absolute",
      left: 150,
      top: 600,
      width: 780,
      height: 690,
      transform: `translateY(${mix(90, 0, enter)}px) rotate(${mix(-4, -1.2, enter)}deg) scale(${mix(0.88, 1, enter)})`,
      opacity: enter,
    }}
  >
    {/* folha de pergaminho */}
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 26,
        background:
          "repeating-linear-gradient(0deg, rgba(120,86,44,0.06) 0px, rgba(120,86,44,0.06) 2px, transparent 2px, transparent 44px), radial-gradient(120% 100% at 20% 0%, #FFFBF0 0%, #F3E7CB 55%, #E4D2AC 100%)",
        boxShadow: "0 34px 70px rgba(0,0,0,0.6), inset 0 0 0 3px rgba(120,86,44,0.35), inset 0 0 90px rgba(120,86,44,0.18)",
        padding: 26,
        overflow: "hidden",
      }}
    >
      {/* cabeçalho manuscrito */}
      <div style={{display: "flex", alignItems: "baseline", justifyContent: "space-between"}}>
        <div style={{fontFamily: FONTS.script, fontSize: 56, color: "#4A3320", opacity: 0.95}}>O grande livro</div>
        <div
          style={{
            fontFamily: FONTS.heavy,
            fontWeight: 800,
            fontSize: 19,
            letterSpacing: "0.14em",
            color: COLORS.red,
            border: `2px solid ${COLORS.red}`,
            borderRadius: 8,
            padding: "6px 12px",
          }}
        >
          24 DE DEZEMBRO
        </div>
      </div>
      <div style={{height: 2, background: "rgba(74,51,32,0.35)", marginTop: 10}} />

      {/* duas colunas */}
      <div style={{position: "relative", marginTop: 16, height: 540}}>
        <div style={{position: "absolute", left: "50%", top: 0, bottom: 0, width: 2, background: "rgba(74,51,32,0.18)"}} />
        {/* BONS */}
        <div style={{position: "absolute", left: 0, top: 0, width: 340}}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "#2E7D4F",
              color: "#F4FFF6",
              borderRadius: 999,
              padding: "8px 18px",
              fontFamily: FONTS.heavy,
              fontWeight: 800,
              fontSize: 21,
              letterSpacing: "0.1em",
            }}
          >
            ✔ BONS
          </div>
          <div style={{position: "relative", height: 500, marginTop: 12}}>
            <ListRow y={4} good photo={BOY} name="João" mark={ramp(frame, 40, 54, 0, 1)} delay={16} frame={frame} fps={fps} />
            <ListRow y={100} good photo={SPRITE_GIRL} name="Margarida" mark={ramp(frame, 52, 66, 0, 1)} delay={24} frame={frame} fps={fps} />
            <ListRow y={196} good photo={TOYS[0]} name="e o Zeca?" mark={ramp(frame, 64, 78, 0, 1)} delay={32} frame={frame} fps={fps} />
            <ListRow y={292} good photo={TOYS[2]} name="Clara" mark={ramp(frame, 76, 90, 0, 1)} delay={40} frame={frame} fps={fps} />
          </div>
        </div>
        {/* MAUS */}
        <div style={{position: "absolute", right: 0, top: 0, width: 340}}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              background: "#B02A3A",
              color: "#FFF4F4",
              borderRadius: 999,
              padding: "8px 18px",
              fontFamily: FONTS.heavy,
              fontWeight: 800,
              fontSize: 19,
              letterSpacing: "0.06em",
            }}
          >
            ✖ NÃO SE COMPORTARAM
          </div>
          <div style={{position: "relative", height: 500, marginTop: 12}}>
            <ListRow y={4} good={false} name="Belinha" mark={ramp(frame, 96, 110, 0, 1)} delay={28} frame={frame} fps={fps} silhouette />
            <ListRow y={100} good={false} name="Téo" mark={ramp(frame, 106, 120, 0, 1)} delay={36} frame={frame} fps={fps} silhouette />
            <ListRow y={196} good={false} photo={COAL} wide name="Carvão" mark={ramp(frame, 116, 130, 0, 1)} delay={44} frame={frame} fps={fps} />
            <ListRow y={292} good={false} name="Bia" mark={ramp(frame, 126, 140, 0, 1)} delay={52} frame={frame} fps={fps} silhouette />
          </div>
        </div>
      </div>

      {/* lápis */}
      <Pencil
        x={mix(690, 430, ramp(frame, 24, 58, 0, 1, easeInOut))}
        y={mix(600, 470, ramp(frame, 24, 58, 0, 1, easeInOut))}
        length={170}
        angle={mix(-38, -24, ramp(frame, 24, 58, 0, 1)) + wobble(frame, fps, 1.4, 1.2)}
        opacity={0.95}
      />
      {/* selo */}
      <div
        style={{
          position: "absolute",
          right: -18,
          bottom: -16,
          width: 150,
          height: 150,
          borderRadius: "50%",
          background: "radial-gradient(circle at 35% 30%, #E9573F, #A62B22)",
          boxShadow: "0 14px 26px rgba(0,0,0,0.45), inset 0 0 0 6px rgba(255,255,255,0.25)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `rotate(${mix(-40, -12, enter)}deg) scale(${mix(0.6, 1, enter)})`,
          opacity: marks,
        }}
      >
        <div style={{fontFamily: FONTS.heavy, fontWeight: 800, fontSize: 24, color: "#FFF1E8", letterSpacing: "0.08em", textAlign: "center", lineHeight: 1.1}}>
          NO
          <br />
          MUNDO
        </div>
      </div>
    </div>
  </div>
);

/* ------------------------------------------------------------------ cena 1 */
const SceneAbertura: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ramp(frame, 0, duration, 0, 1, (t) => t);

  return (
    <>
      <Stage
        zoom={mix(1.12, 1.24, p)}
        panX={mix(-60, 70, p)}
        panY={mix(24, -18, p)}
        x={PANEL.x}
        y={PANEL.y}
        width={PANEL.w}
        height={PANEL.h}
        radius={40}
        tilt={mix(9, 0, ramp(frame, 0, 24, 0, 1, easeInOut))}
        turn={mix(-7, 0, ramp(frame, 0, 24, 0, 1, easeInOut))}
        frame={frame}
        fps={fps}
      >
        <Sparkles frame={frame} fps={fps} count={12} seed="ab" spread={360} center={{x: 420, y: 320}} opacity={0.6} />
      </Stage>
      <TitleBlock frame={frame} fps={fps} title="A lista do Papai Noel" subtitle="uma história antiga" delay={4} />
      <Caption frame={frame} fps={fps} kicker={A1.kicker} text="Ninguém sabe exatamente como ele decide." inAt={16} outAt={duration - 2} />
    </>
  );
};

/* ------------------------------------------------------------------ cena 2 */
const SceneLivro: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const boardIn = pop(frame, fps, -6, {damping: 14, stiffness: 80});
  const santaIn = pop(frame, fps, -2, {damping: 13, stiffness: 90});
  const marks = pop(frame, fps, 10, {damping: 16, stiffness: 120});

  return (
    <>
      <Stage
        zoom={mix(1.9, 2.0, ramp(frame, 0, duration, 0, 1, (t) => t))}
        panX={mix(60, 10, ramp(frame, 0, duration, 0, 1, (t) => t))}
        panY={mix(10, -20, ramp(frame, 0, duration, 0, 1, (t) => t))}
        x={PANEL.x}
        y={PANEL.y - 60}
        width={PANEL.w}
        height={PANEL.h - 160}
        radius={40}
        frame={frame}
        fps={fps}
      />
      <ListBoard frame={frame} fps={fps} enter={boardIn} marks={marks} />

      {/* Papai Noel conferindo a lista */}
      <div
        style={{
          position: "absolute",
          right: -30,
          top: 616,
          width: 300,
          height: 690,
          opacity: santaIn,
          transform: `translateX(${mix(90, 0, santaIn)}px) rotate(${wobble(frame, fps, 1.4, 0.5)}deg)`,
          filter: "drop-shadow(0 24px 34px rgba(0,0,0,0.55))",
        }}
      >
        <Img src={staticFile("sprites/santa-34.png")} style={{width: "100%", height: "100%", objectFit: "contain"}} />
      </div>

      <TitleBlock frame={frame} fps={fps} title="O grande livro" subtitle="quem foi bom… e quem não foi" delay={0} compact={0.45} />
      <Caption
        frame={frame}
        fps={fps}
        kicker={A2.kicker}
        text="De um lado os bons, do outro os que não se comportaram."
        inAt={24}
        outAt={duration - 2}
      />
    </>
  );
};

/* ------------------------------------------------------------------ cena 3 */
const SceneBrinquedos: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ramp(frame, 0, duration, 0, 1, (t) => t);

  return (
    <>
      <Stage
        zoom={mix(1.44, 1.54, p)}
        panX={mix(420, 330, p)}
        panY={mix(20, -20, p)}
        x={PANEL.x}
        y={PANEL.y}
        width={PANEL.w}
        height={PANEL.h}
        radius={40}
        tilt={mix(7, 0, ramp(frame, 0, 22, 0, 1, easeInOut))}
        frame={frame}
        fps={fps}
      >
        <Sparkles frame={frame} fps={fps} count={16} seed="toys" spread={380} center={{x: 520, y: 300}} color="#FFF3C4" />
      </Stage>

      {/* fileira de brinquedos */}
      {TOYS.map((src, i) => {
        const s = pop(frame, fps, 26 + i * 18, {damping: 11, stiffness: 110});
        const sizes = [150, 176, 140];
        return (
          <div
            key={src}
            style={{
              position: "absolute",
              left: 566 + i * 150,
              top: 1132 - (sizes[i] - 210) / 2 + float(frame, fps, 6, 0.6, i * 0.3),
              width: sizes[i],
              height: sizes[i],
              opacity: s,
              transform: `translateY(${mix(120, 0, s)}px) scale(${mix(0.5, 1, s)}) rotate(${mix(12 - i * 12, -4 + i * 4, s)}deg)`,
              filter: "drop-shadow(0 22px 26px rgba(0,0,0,0.5))",
            }}
          >
            <Img src={staticFile(src)} style={{width: "100%", height: "100%", objectFit: "contain"}} />
          </div>
        );
      })}
      <Sparkles frame={frame} fps={fps} count={14} seed="toyspop" spread={260} center={{x: 640, y: 1230}} opacity={pop(frame, fps, 40)} />

      <TitleBlock frame={frame} fps={fps} title="Os bons ganham brinquedos" subtitle="ursos, bolas e carrinhos" delay={0} compact={0.5} />
      <Caption
        frame={frame}
        fps={fps}
        kicker={A3.kicker}
        text="O trenó vai cheio de brinquedos."
        inAt={20}
        outAt={duration - 2}
      />
    </>
  );
};

/* ------------------------------------------------------------------ cena 4 */
const SceneCarvao: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ramp(frame, 0, duration, 0, 1, (t) => t);
  const girlIn = pop(frame, fps, 4, {damping: 13, stiffness: 85});
  const coalIn = pop(frame, fps, 22, {damping: 10, stiffness: 100});
  const label = pop(frame, fps, 40, {damping: 12, stiffness: 110});

  return (
    <>
      <Stage
        zoom={mix(1.16, 1.24, p)}
        panX={mix(-120, -30, p)}
        panY={mix(16, -14, p)}
        x={PANEL.x}
        y={PANEL.y}
        width={PANEL.w}
        height={PANEL.h}
        radius={40}
        tilt={mix(7, 0, ramp(frame, 0, 22, 0, 1, easeInOut))}
        frame={frame}
        fps={fps}
      >
        {/* clima mais frio e escuro */}
        <AbsoluteFill style={{background: "linear-gradient(180deg, rgba(8,18,46,0.55), rgba(4,8,24,0.72))"}} />
        <Sparkles frame={frame} fps={fps} count={8} seed="cold" spread={300} center={{x: 500, y: 320}} opacity={0.35} color="#CDE3FF" />
      </Stage>

      {/* a criança que não se comportou */}
      <div
        style={{
          position: "absolute",
          left: 46,
          top: 706,
          width: 300,
          height: 560,
          opacity: girlIn,
          transform: `translateX(${mix(-110, 0, girlIn)}px) rotate(${mix(-6, 0, girlIn)}deg)`,
          filter: "drop-shadow(0 26px 34px rgba(0,0,0,0.6))",
        }}
      >
        <Img src={staticFile(SPRITE_GIRL)} style={{width: "100%", height: "100%", objectFit: "contain"}} />
      </div>

      {/* pilha de carvão + etiqueta */}
      <div
        style={{
          position: "absolute",
          left: 404,
          top: 1100,
          width: 366,
          height: 276,
          opacity: coalIn,
          transform: `translateY(${mix(90, 0, coalIn)}px) scale(${mix(0.6, 1, coalIn)}) rotate(-3deg)`,
          filter: "drop-shadow(0 24px 28px rgba(0,0,0,0.6))",
        }}
      >
        <Img src={staticFile(COAL)} style={{width: "100%", height: "100%", objectFit: "contain"}} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 700,
          top: 1116,
          opacity: label,
          transform: `rotate(${mix(22, 8, label)}deg) translateY(${mix(-16, 0, label)}px)`,
          transformOrigin: "0% 50%",
        }}
      >
        <div
          style={{
            padding: "14px 24px",
            borderRadius: 14,
            background: "linear-gradient(160deg, #2a2a2e, #101014)",
            boxShadow: "0 14px 26px rgba(0,0,0,0.55), 0 0 0 2px rgba(247,200,96,0.7)",
            fontFamily: FONTS.heavy,
            fontWeight: 800,
            fontSize: 30,
            letterSpacing: "0.14em",
            color: "#F1F1F1",
            whiteSpace: "nowrap",
          }}
        >
          CARVÃO
        </div>
      </div>

      {/* nuvem de poeira do carvão */}
      {new Array(10).fill(0).map((_, i) => {
        const t = (frame / fps + i * 0.37) % 1.6;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 412 + Math.sin(i * 2.1) * 110 + t * 26,
              top: 1080 + Math.cos(i * 1.7) * 60 - t * 70,
              width: 8 + (i % 3) * 5,
              height: 8 + (i % 3) * 5,
              borderRadius: "50%",
              background: "rgba(40,40,46,0.75)",
              opacity: coalIn * (1 - t / 1.6) * 0.8,
            }}
          />
        );
      })}

      <TitleBlock frame={frame} fps={fps} title="Os maus ganham carvão" subtitle="como dizem as histórias" delay={0} compact={0.5} />
      <Caption frame={frame} fps={fps} kicker={A4.kicker} text="Carvão, em vez de brinquedo." inAt={18} outAt={duration - 2} />
    </>
  );
};

/* ------------------------------------------------------------------ cena 5 */
const SceneFinal: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const wordIn = pop(frame, fps, 6, {damping: 13, stiffness: 85});
  const leftIn = pop(frame, fps, 18, {damping: 13, stiffness: 90});
  const rightIn = pop(frame, fps, 28, {damping: 13, stiffness: 90});
  const noteIn = pop(frame, fps, 52, {damping: 14, stiffness: 90});

  const card = (good: boolean, src: string, label: string, extra?: React.ReactNode, tall?: boolean): React.ReactNode => (
    <div
      style={{
        position: "relative",
        width: 344,
        height: tall ? 470 : 444,
        borderRadius: 28,
        background: "linear-gradient(170deg, rgba(255,250,240,0.97), rgba(232,220,198,0.95))",
        boxShadow: `0 26px 60px rgba(0,0,0,0.6), 0 0 0 3px ${good ? "#2E7D4F" : "#B02A3A"}`,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div
        style={{
          marginTop: 14,
          padding: "7px 18px",
          borderRadius: 999,
          background: good ? "#2E7D4F" : "#B02A3A",
          color: "#FFF8EE",
          fontFamily: FONTS.heavy,
          fontWeight: 800,
          fontSize: 21,
          letterSpacing: "0.12em",
        }}
      >
        {label}
      </div>
      <div style={{position: "relative", width: "100%", height: tall ? 268 : 226, marginTop: 4}}>
        <Img
          src={staticFile(src)}
          style={{position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%"}}
        />
      </div>
      <div style={{height: 88, display: "flex", alignItems: "center", justifyContent: "center", width: "100%"}}>{extra}</div>
    </div>
  );

  return (
    <>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 250,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          opacity: wordIn,
          transform: `translateY(${mix(24, 0, wordIn)}px)`,
        }}
      >
        <Star frame={frame} fps={fps} size={72} x={540} y={-8} />
        <Wordmark frame={frame} fps={fps} size={176} sweep={wordIn} />
        <div style={{marginTop: 2, opacity: wordIn}}>
          <Ornament width={140} />
        </div>
      </div>

      {/* os dois lados da lista */}
      <div style={{position: "absolute", left: 86, top: 676, opacity: leftIn, transform: `translateY(${mix(80, 0, leftIn)}px) rotate(${mix(-7, -2.5, leftIn)}deg)`}}>
        {card(
          true,
          BOY_FULL,
          "✔ BONS",
          <div style={{display: "flex", gap: 8}}>
            {TOYS.map((t) => (
              <Img key={t} src={staticFile(t)} style={{width: 62, height: 62, objectFit: "contain"}} />
            ))}
          </div>,
        )}
      </div>
      <div
        style={{
          position: "absolute",
          left: 576,
          top: 706,
          opacity: rightIn,
          transform: `translateY(${mix(90, 0, rightIn)}px) rotate(${mix(7, 2.5, rightIn)}deg)`,
        }}
      >
        {card(
          false,
          SPRITE_GIRL,
          "✖ CARVÃO",
          <Img src={staticFile(COAL)} style={{width: 176, height: 84, objectFit: "contain"}} />,
        )}
      </div>

      {/* bilhete final */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 1212,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          opacity: noteIn,
          transform: `translateY(${mix(26, 0, noteIn)}px)`,
        }}
      >
        <div
          style={{
            padding: "14px 28px",
            borderRadius: 18,
            background: "rgba(255,247,234,0.94)",
            boxShadow: "0 18px 36px rgba(0,0,0,0.5), 0 0 0 2px rgba(247,200,96,0.8)",
            fontFamily: FONTS.serif,
            fontStyle: "italic",
            fontSize: 36,
            color: "#4A3320",
            textAlign: "center",
            maxWidth: 840,
            lineHeight: 1.16,
          }}
        >
          Sempre dá tempo de mudar antes do dia 25.
        </div>
      </div>

      <Caption frame={frame} fps={fps} kicker={A5.kicker} text="Feliz Natal!" inAt={62} outAt={duration - 6} />
      <Sparkles frame={frame} fps={fps} count={22} seed="fim" spread={480} center={{x: 540, y: 420}} opacity={wordIn} />
      <BigFlake size={170} style={{left: -56, top: 150}} opacity={0.22} spin={frame / 6} />
      <BigFlake size={120} style={{right: -30, top: 1560}} opacity={0.18} spin={-frame / 5} />
    </>
  );
};

/* ------------------------------------------------------------------ root */
export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const total = STORY.reduce((acc, s) => Math.max(acc, s.start + s.duration), 0);

  const fadeBlack = interpolate(frame, [0, 10, total - 12, total - 1], [1, 0, 0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = (at: number) => {
    const d = Math.abs(frame - at);
    return d <= 10 ? 1 - d / 10 : 0;
  };
  const wind = pulse(A3.start) * 50 + pulse(A4.start) * 60;
  const snowBoost = 1 + pulse(0) * 0.4 + pulse(A5.start) * 0.4;

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.night0}}>
      <Backdrop frame={frame} fps={fps} />
      <Snow frame={frame} fps={fps} intensity={snowBoost} wind={wind} />

      <Sequence from={A1.start} durationInFrames={A1.duration} name="1 · Abertura">
        <SceneAbertura duration={A1.duration} />
      </Sequence>
      <Sequence from={A2.start} durationInFrames={A2.duration} name="2 · O grande livro">
        <SceneLivro duration={A2.duration} />
      </Sequence>
      <Sequence from={A3.start} durationInFrames={A3.duration} name="3 · Brinquedos">
        <SceneBrinquedos duration={A3.duration} />
      </Sequence>
      <Sequence from={A4.start} durationInFrames={A4.duration} name="4 · Carvão">
        <SceneCarvao duration={A4.duration} />
      </Sequence>
      <Sequence from={A5.start} durationInFrames={A5.duration} name="5 · Feliz Natal">
        <SceneFinal duration={A5.duration} />
      </Sequence>

      {STORY.slice(1).map((s) =>
        pulse(s.start) > 0.01 ? (
          <AbsoluteFill
            key={s.id}
            style={{
              background: "radial-gradient(circle at 50% 52%, rgba(255,246,228,0.5), transparent 60%)",
              opacity: pulse(s.start) * 0.45,
              pointerEvents: "none",
            }}
          />
        ) : null,
      )}

      <AbsoluteFill style={{backgroundColor: "#000", opacity: fadeBlack, pointerEvents: "none"}} />

      {/* narração */}
      {VO.map((v) => (
        <Sequence key={v.key} from={v.start} durationInFrames={Math.round(v.seconds * fps) + 4} layout="none">
          <Audio src={staticFile(`audio/vo-clean/${v.file}`)} volume={1} />
        </Sequence>
      ))}
      {/* trilha baixa embaixo da voz */}
      <Audio src={staticFile("audio/music-story.wav")} volume={0.24} />
      {STORY.flatMap((s) =>
        s.sfx.map((cue, i) => (
          <Sequence key={`${s.id}-${i}`} from={Math.max(0, s.start + cue.at)} durationInFrames={80} layout="none">
            <Audio src={staticFile(`audio/sfx/${cue.file}`)} volume={cue.volume} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
  );
};

export const STORY_TOTAL = STORY.reduce((acc, s) => Math.max(acc, s.start + s.duration), 0);
