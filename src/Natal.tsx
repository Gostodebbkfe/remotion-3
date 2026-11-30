import React from "react";
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";
import {Backdrop} from "./components/Backdrop";
import {Snow} from "./components/Snow";
import {Stage} from "./components/Stage";
import {TitleBlock} from "./components/TitleBlock";
import {SantaIntro} from "./components/SantaIntro";
import {Caption} from "./components/Caption";
import {GiftBox} from "./components/GiftBox";
import {Ornament, Wordmark} from "./components/Wordmark";
import {BigFlake, Glow, Sparkles, Star} from "./components/Fx";
import {COLORS, FONTS, PANEL} from "./theme";
import {float, mix, pop, ramp, wobble} from "./utils/anim";
import {SCENES} from "./data/scenes";
import {installFonts} from "./fonts";

installFonts();

const [C1, C2, C3, C4, C5] = SCENES;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/* ------------------------------------------------------------------ cena 1 */
const SceneSnow: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ramp(frame, 0, duration, 0, 1, (t) => t);
  const enter = pop(frame, fps, 0, {damping: 13, stiffness: 60, mass: 1.2});

  return (
    <>
      <Stage
        zoom={mix(1.10, 1.24, p)}
        panX={mix(-40, 90, p)}
        panY={mix(30, -26, p)}
        x={PANEL.x}
        y={mix(PANEL.y + 30, PANEL.y, enter)}
        width={PANEL.w}
        height={PANEL.h}
        radius={40}
        tilt={mix(10, 0, ramp(frame, 0, 26, 0, 1, easeInOut))}
        turn={mix(-8, 0, ramp(frame, 0, 26, 0, 1, easeInOut))}
        glow={0.85}
        frame={frame}
        fps={fps}
      >
        <Sparkles frame={frame} fps={fps} count={12} seed="p1" spread={380} center={{x: 430, y: 300}} opacity={0.6} />
      </Stage>
      <TitleBlock frame={frame} fps={fps} title="Feliz Natal" subtitle="Um instante de magia" delay={4} />
      <Caption frame={frame} fps={fps} kicker={C1.kicker} text={C1.caption} inAt={16} outAt={duration - 2} />
    </>
  );
};

/* ------------------------------------------------------------------ cena 2 */
const SceneSanta: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ramp(frame, 0, duration, 0, 1, (t) => t);

  return (
    <>
      <Stage
        zoom={mix(1.80, 1.92, p)}
        panX={mix(-430, -400, p)}
        panY={mix(20, -24, p)}
        x={PANEL.x}
        y={PANEL.y}
        width={PANEL.w}
        height={PANEL.h}
        radius={40}
        tilt={mix(8, 0, ramp(frame, 0, 22, 0, 1, easeInOut))}
        turn={mix(6, 0, ramp(frame, 0, 22, 0, 1, easeInOut))}
        frame={frame}
        fps={fps}
      />
      <SantaIntro frame={frame} fps={fps} />
      <TitleBlock frame={frame} fps={fps} title="Papai Noel" subtitle="já vem vindo por aí" delay={0} compact={0.3} />
      <Caption frame={frame} fps={fps} kicker={C2.kicker} text={C2.caption} inAt={10} outAt={duration - 2} />
    </>
  );
};

/* ------------------------------------------------------------------ cena 3 */
const SceneSleigh: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = ramp(frame, 4, duration + 4, 0, 1, (t) => t);
  const walk = mix(1060, -620, p);
  const bob = Math.abs(Math.sin((frame / fps) * 4.3)) * 12;
  const zoom = mix(1.42, 1.30, ramp(frame, 0, duration, 0, 1, (t) => t));
  const pkgIn = pop(frame, fps, 30, {damping: 14, stiffness: 95});

  return (
    <>
      <Stage
        zoom={zoom}
        panX={interpolate(frame, [0, duration], [-430, -150], {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}
        panY={mix(-10, 10, ramp(frame, 0, duration, 0, 1, (t) => t))}
        x={PANEL.x}
        y={PANEL.y}
        width={PANEL.w}
        height={PANEL.h}
        radius={40}
        tilt={mix(6, 0, ramp(frame, 0, 24, 0, 1, easeInOut))}
        frame={frame}
        fps={fps}
      >
        {/* luz do poste passeando */}
        <Sparkles frame={frame} fps={fps} count={16} seed="street" spread={340} center={{x: 520, y: 250}} opacity={0.75} />
      </Stage>

      {/* sacos e presentes empilhados no canto do postal */}
      <div
        style={{
          position: "absolute",
          left: 742,
          top: 1130,
          opacity: pkgIn,
          transform: `translateY(${mix(50, 0, pkgIn) + float(frame, fps, 3, 0.6)}px) scale(${mix(0.7, 0.9, pkgIn)})`,
        }}
      >
        <GiftBox width={104} body="#2FA36B" ribbon="#FFF1D0" shine={0.2 + 0.3 * Math.sin(frame / 16)} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 604,
          top: 1172,
          opacity: pkgIn,
          transform: `translateY(${mix(60, 0, pkgIn) + float(frame, fps, 4, 0.5, 0.4)}px) scale(${mix(0.6, 0.8, pkgIn)})`,
        }}
      >
        <GiftBox width={132} body="#E0334A" ribbon="#F7C860" shine={0.3 + 0.3 * Math.sin(frame / 20)} />
      </div>

      {/* Papai Noel caminhando com o saco, vindo do layout */}
      <div
        style={{
          position: "absolute",
          left: walk,
          top: 772 - bob,
          width: 500,
          height: 532,
          transform: `rotate(${wobble(frame, fps, 1.6, 1.9)}deg)`,
          transformOrigin: "50% 94%",
          filter: "drop-shadow(0 30px 44px rgba(0,0,0,0.6))",
        }}
      >
        <img
          src={staticFile("sprites/pose-saco.png")}
          style={{width: "100%", height: "100%", objectFit: "contain"}}
          alt=""
        />
      </div>
      <Sparkles
        frame={frame}
        fps={fps}
        count={10}
        seed="trail"
        spread={130}
        center={{x: walk + 300, y: 1120}}
        opacity={0.8}
        color="#FFE9B0"
      />

      <TitleBlock frame={frame} fps={fps} title="O trenó passou" subtitle="deixando presentes" delay={0} compact={0.4} />
      <Caption frame={frame} fps={fps} kicker={C3.kicker} text={C3.caption} inAt={12} outAt={duration - 2} />
    </>
  );
};

/* ------------------------------------------------------------------ cena 4 */
const SceneGift: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const push = pop(frame, fps, 0, {damping: 17, stiffness: 42, mass: 1.5});
  const giftIn = pop(frame, fps, 26, {damping: 10, stiffness: 100});
  const tagIn = pop(frame, fps, 40, {damping: 12, stiffness: 110});
  const glow = 0.5 + 0.5 * Math.sin((frame / fps) * 2.2);

  return (
    <>
      <Stage
        zoom={mix(1.62, 1.48, push)}
        panX={mix(300, 235, push)}
        panY={mix(30, -10, push)}
        x={PANEL.x}
        y={PANEL.y}
        width={PANEL.w}
        height={PANEL.h}
        radius={40}
        tilt={mix(7, 0, ramp(frame, 0, 22, 0, 1, easeInOut))}
        turn={mix(-6, 0, ramp(frame, 0, 22, 0, 1, easeInOut))}
        frame={frame}
        fps={fps}
      >
        <Sparkles frame={frame} fps={fps} count={16} seed="gift" spread={260} center={{x: 420, y: 320}} color="#FFF3C4" />
      </Stage>

      {/* o presente em destaque, com etiqueta */}
      <Glow frame={frame} fps={fps} size={520} x={220} y={1110} intensity={0.5 + 0.2 * glow} speed={1.6} />
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 1046,
          opacity: giftIn,
          transform: `scale(${mix(0.4, 1, giftIn)}) rotate(${mix(-16, -4, giftIn)}deg)`,
          filter: "drop-shadow(0 26px 34px rgba(0,0,0,0.55))",
        }}
      >
        <GiftBox width={196} body="#E0334A" ribbon="#F7C860" shine={0.3 + 0.4 * Math.sin(frame / 13)} />
      </div>
      <Sparkles frame={frame} fps={fps} count={14} seed="pop" spread={210} center={{x: 220, y: 1090}} opacity={giftIn} />
      <div
        style={{
          position: "absolute",
          left: 300,
          top: 1082,
          opacity: tagIn,
          transform: `rotate(${mix(24, 9, tagIn)}deg) translateY(${mix(-20, 0, tagIn)}px)`,
          transformOrigin: "0% 50%",
        }}
      >
        <div
          style={{
            position: "relative",
            padding: "16px 26px",
            borderRadius: 14,
            background: "linear-gradient(160deg, #FFF7EA, #EADFC6)",
            boxShadow: "0 14px 26px rgba(0,0,0,0.45), 0 0 0 2px rgba(247,200,96,0.8)",
            fontFamily: FONTS.serif,
            fontStyle: "italic",
            fontSize: 34,
            color: COLORS.redDeep,
            whiteSpace: "nowrap",
          }}
        >
          para você
          <div
            style={{
              position: "absolute",
              left: -26,
              top: 10,
              width: 30,
              height: 3,
              background: COLORS.gold,
              transform: "rotate(-18deg)",
            }}
          />
        </div>
      </div>

      <TitleBlock frame={frame} fps={fps} title="Para você" subtitle="com todo o carinho" delay={0} compact={0.42} />
      <Caption frame={frame} fps={fps} kicker={C4.kicker} text={C4.caption} inAt={16} outAt={duration - 2} />
    </>
  );
};

/* ------------------------------------------------------------------ cena 5 */
const SceneFinale: React.FC<{duration: number}> = ({duration}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pull = ramp(frame, 0, 56, 0, 1, (t) => 1 - Math.pow(1 - t, 3));
  const zoom = mix(1.46, 1.04, pull);
  const panelY = mix(PANEL.y + 26, 640, pull);
  const panelH = mix(600, 650, pull);
  const wordIn = pop(frame, fps, 24, {damping: 13, stiffness: 80});
  const signIn = pop(frame, fps, 40, {damping: 14, stiffness: 95});
  const vignette = interpolate(frame, [0, 40], [0.8, 0.3], {extrapolateLeft: "clamp", extrapolateRight: "clamp"});

  return (
    <>
      <Stage
        zoom={zoom}
        panX={mix(-150, 0, pull)}
        panY={mix(-30, 0, pull)}
        x={PANEL.x}
        y={panelY}
        width={PANEL.w}
        height={panelH}
        radius={44}
        tilt={mix(0, -1.5, pull)}
        frame={frame}
        fps={fps}
      >
        <AbsoluteFill
          style={{
            background: `linear-gradient(180deg, rgba(2,6,18,${vignette * 0.55}) 0%, transparent 42%, rgba(2,6,18,${vignette}) 100%)`,
          }}
        />
        <Sparkles frame={frame} fps={fps} count={18} seed="final" spread={420} center={{x: 470, y: 220}} />
      </Stage>

      {/* letreiro de madeira do layout, apoiado na base do postal */}
      <div
        style={{
          position: "absolute",
          left: 620,
          top: panelY + 402,
          opacity: signIn,
          transform: `rotate(${mix(-11, -4, signIn)}deg) translateY(${mix(80, 0, signIn)}px) scale(${mix(0.8, 1, signIn)})`,
          transformOrigin: "50% 90%",
        }}
      >
        <div
          style={{
            width: 348,
            height: 142,
            borderRadius: 24,
            background:
              "repeating-linear-gradient(96deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 5px, transparent 5px, transparent 16px), linear-gradient(165deg, #8A5A32 0%, #6B4322 55%, #523217 100%)",
            boxShadow:
              "0 22px 44px rgba(0,0,0,0.65), inset 0 0 0 4px #4a2c14, inset 0 0 0 6px rgba(247,200,96,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontFamily: FONTS.script,
              fontSize: 86,
              lineHeight: 1,
              color: "#FFF6E4",
              textShadow: "0 3px 0 #3b2210, 0 8px 18px rgba(0,0,0,0.55), 0 0 24px rgba(255,230,174,0.4)",
              paddingBottom: 12,
            }}
          >
            Feliz Natal!
          </div>
        </div>
        {[
          [16, 16],
          [332, 16],
          [16, 126],
          [332, 126],
        ].map(([sx, sy], i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: sx - 7,
              top: sy - 7,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: "radial-gradient(circle at 35% 30%, #E9D8B4, #6d5230)",
              boxShadow: "0 2px 4px rgba(0,0,0,0.6)",
            }}
          />
        ))}
      </div>

      {/* assinatura final */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 250,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          opacity: wordIn,
          transform: `translateY(${mix(26, 0, wordIn)}px) scale(${mix(0.94, 1, wordIn)})`,
        }}
      >
        <Star frame={frame} fps={fps} size={78} x={540} y={-6} />
        <Wordmark frame={frame} fps={fps} size={196} sweep={wordIn} />
        <div style={{marginTop: 4, opacity: wordIn * 0.9}}>
          <Ornament width={150} />
        </div>
        <div
          style={{
            marginTop: 12,
            fontFamily: FONTS.heavy,
            fontWeight: 700,
            fontSize: 28,
            letterSpacing: "0.38em",
            color: COLORS.ice,
            textTransform: "uppercase",
            opacity: 0.85 * wordIn,
          }}
        >
          Boas festas
        </div>
      </div>

      <Caption frame={frame} fps={fps} kicker={C5.kicker} text={C5.caption} inAt={48} outAt={duration - 26} />
      <Sparkles frame={frame} fps={fps} count={24} seed="end" spread={500} center={{x: 540, y: 380}} opacity={wordIn} />
      <BigFlake size={180} style={{left: -56, top: 130}} opacity={0.24} spin={frame / 6} />
      <BigFlake size={130} style={{right: -34, top: 1520}} opacity={0.2} spin={-frame / 5} />
      <BigFlake size={92} style={{right: 44, top: 330}} opacity={0.15} spin={frame / 8} />
    </>
  );
};

/* ------------------------------------------------------------------ root */
export const Natal: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const fadeBlack = interpolate(frame, [0, 8, 592, 600], [1, 0, 0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = (at: number) => {
    const d = Math.abs(frame - at);
    return d <= 10 ? 1 - d / 10 : 0;
  };
  const wind = pulse(C3.start) * 70 + pulse(C4.start) * 40;
  const snowBoost = 1 + pulse(0) * 0.4 + pulse(C5.start) * 0.5;

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.night0}}>
      <Backdrop frame={frame} fps={fps} />
      <Snow frame={frame} fps={fps} intensity={snowBoost} wind={wind} />

      <Sequence from={C1.start} durationInFrames={C1.duration} name="1 · Neve">
        <SceneSnow duration={C1.duration} />
      </Sequence>
      <Sequence from={C2.start} durationInFrames={C2.duration} name="2 · Papai Noel">
        <SceneSanta duration={C2.duration} />
      </Sequence>
      <Sequence from={C3.start} durationInFrames={C3.duration} name="3 · Trenó">
        <SceneSleigh duration={C3.duration} />
      </Sequence>
      <Sequence from={C4.start} durationInFrames={C4.duration} name="4 · Presente">
        <SceneGift duration={C4.duration} />
      </Sequence>
      <Sequence from={C5.start} durationInFrames={C5.duration} name="5 · Feliz Natal">
        <SceneFinale duration={C5.duration} />
      </Sequence>

      {/* luz nos cortes */}
      {SCENES.slice(1).map((s) =>
        pulse(s.start) > 0.01 ? (
          <AbsoluteFill
            key={s.id}
            style={{
              background: "radial-gradient(circle at 50% 52%, rgba(255,246,228,0.5), transparent 60%)",
              opacity: pulse(s.start) * 0.5,
              pointerEvents: "none",
            }}
          />
        ) : null,
      )}

      <AbsoluteFill style={{backgroundColor: "#000", opacity: fadeBlack, pointerEvents: "none"}} />

      <Audio src={staticFile("audio/music.wav")} volume={0.62} />
      {SCENES.flatMap((s) =>
        s.sfx.map((cue, i) => (
          <Sequence key={`${s.id}-${i}`} from={Math.max(0, s.start + cue.at)} durationInFrames={80} layout="none">
            <Audio src={staticFile(`audio/sfx/${cue.file}`)} volume={cue.volume} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
  );
};
