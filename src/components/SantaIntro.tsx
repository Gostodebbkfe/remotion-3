import React from "react";
import {Easing, Img, interpolate, staticFile} from "remotion";
import {COLORS, FONTS} from "../theme";
import {float, mix, pop, wobble} from "../utils/anim";

/** cena 2: cartela de personagem — Papai Noel do layout + amostras de poses e expressões */
export const SantaIntro: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const enter = pop(frame, fps, 2, {damping: 11, stiffness: 85, mass: 0.9});
  const rise = mix(170, 0, enter);
  const turn = mix(-14, 0, pop(frame, fps, 8, {damping: 14, stiffness: 80, mass: 1}));
  const cardL = pop(frame, fps, 16, {damping: 13, stiffness: 95});
  const cardR = pop(frame, fps, 24, {damping: 13, stiffness: 95});
  const faceSwap = interpolate(frame, [46, 66], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const halo = 0.55 + 0.45 * Math.sin((frame / fps) * 1.6);

  const cardStyle: React.CSSProperties = {
    position: "absolute",
    borderRadius: 24,
    background: "linear-gradient(165deg, rgba(255,247,234,0.97), rgba(233,221,199,0.94))",
    boxShadow: "0 22px 48px rgba(0,0,0,0.55), 0 0 0 2px rgba(247,200,96,0.55)",
    overflow: "hidden",
  };

  return (
    <div style={{position: "absolute", left: 0, top: 520, width: 1080, height: 800}}>
      {/* halo dourado */}
      <div
        style={{
          position: "absolute",
          left: 210,
          top: -10,
          width: 660,
          height: 660,
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(247,200,96,${0.3 * halo}) 0%, rgba(247,200,96,0.1) 46%, transparent 70%)`,
          filter: "blur(10px)",
        }}
      />

      {/* Papai Noel de corpo inteiro */}
      <div
        style={{
          position: "absolute",
          left: 312,
          top: -40,
          width: 462,
          height: 760,
          transform: `translateY(${rise}px) scale(${0.95 + 0.05 * enter}) rotate(${turn}deg) rotate(${wobble(
            frame,
            fps,
            1.0,
            0.35,
          )}deg)`,
          transformOrigin: "50% 92%",
          filter: "drop-shadow(0 26px 38px rgba(0,0,0,0.6))",
        }}
      >
        <Img
          src={staticFile("sprites/santa-frente.png")}
          style={{width: "100%", height: "100%", objectFit: "contain"}}
        />
      </div>

      {/* cartela de expressões (esquerda) */}
      <div
        style={{
          ...cardStyle,
          left: 32,
          top: 214,
          width: 244,
          height: 274,
          padding: 12,
          opacity: cardL,
          transform: `translateX(${mix(-90, 0, cardL)}px) translateY(${float(frame, fps, 5, 0.45)}px) rotate(-5deg)`,
        }}
      >
        <div style={{position: "relative", width: "100%", height: 196, borderRadius: 16, overflow: "hidden", background: "#F5F0E6"}}>
          <Img
            src={staticFile("sprites/face-feliz.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 1 - faceSwap,
              transform: `scale(${1.12 + 0.02 * float(frame, fps, 1, 0.4)})`,
            }}
          />
          <Img
            src={staticFile("sprites/face-surpreso.png")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: faceSwap,
              transform: `scale(${1.14 + 0.02 * float(frame, fps, 1, 0.4, 0.5)})`,
            }}
          />
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: FONTS.heavy,
            fontWeight: 800,
            fontSize: 24,
            letterSpacing: "0.1em",
            color: COLORS.red,
            textAlign: "center",
          }}
        >
          EXPRESSÕES
        </div>
      </div>

      {/* ficha de poses (direita): pulando + lateral, como no layout */}
      <div
        style={{
          ...cardStyle,
          right: 32,
          top: 190,
          width: 210,
          height: 300,
          padding: 10,
          opacity: cardR,
          transform: `translateX(${mix(95, 0, cardR)}px) translateY(${float(frame, fps, 6, 0.5, 0.3)}px) rotate(5deg)`,
        }}
      >
        <div style={{position: "relative", width: "100%", height: 220, borderRadius: 14, overflow: "hidden", background: "#F5F0E6"}}>
          <Img
            src={staticFile("sprites/pose-pulando.png")}
            style={{
              position: "absolute",
              left: -6,
              bottom: 0,
              width: "112%",
              height: "100%",
              objectFit: "contain",
              objectPosition: "bottom",
              transform: `translateY(${-Math.abs(Math.sin((frame / fps) * 2.4)) * 12}px)`,
            }}
          />
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: FONTS.heavy,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: "0.1em",
            color: COLORS.red,
            textAlign: "center",
          }}
        >
          PULANDO
        </div>
      </div>
    </div>
  );
};
