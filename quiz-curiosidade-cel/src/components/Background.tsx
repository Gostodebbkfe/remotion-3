import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CEL, FACETS, RAMPS} from '../cel';
import {Palette} from '../theme';

const SKY_TONES = (palette: Palette) => [palette.base, palette.deep, palette.base];

/** Montanha low poly: triângulo com duas faces (luz e sombra). */
const Mountain: React.FC<{x: number; base: number; w: number; h: number; light: string; deep: string; seed: number}> = ({
  x,
  base,
  w,
  h,
  light,
  deep,
  seed,
}) => {
  const peak = x + w * (0.38 + ((seed * 37) % 13) / 60);
  const top = base - h;
  return (
    <g>
      <polygon points={`${x} ${base} ${peak} ${top} ${peak + 6} ${base}`} fill={deep} />
      <polygon points={`${peak} ${top} ${x + w} ${base} ${peak + 6} ${base}`} fill={light} />
      <polyline points={`${x} ${base} ${peak} ${top} ${x + w} ${base}`} fill="none" stroke={CEL.ink} strokeWidth={6} strokeLinejoin="round" />
      <line x1={peak} y1={top} x2={peak + 6} y2={base} stroke={CEL.ink} strokeWidth={4} opacity={0.45} />
      {/* neve facetada */}
      <polygon points={`${peak - 26} ${top + 54} ${peak} ${top} ${peak + 22} ${top + 58}`} fill={CEL.creamLight} opacity={0.85} />
    </g>
  );
};

/**
 * Cenário low poly com cel shading: céu facetado em três tons, sol poligonal,
 * cordilheira facetada no rodapé e vinheta.
 */
export const Background: React.FC<{
  palette: Palette;
  burst?: number;
  speed?: number;
}> = ({palette, burst = 0, speed = 0.1}) => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 90) * 10 + frame * speed * 0.2;
  const pulse = 1 + Math.sin(frame / 24) * 0.004 + burst * 0.02;
  const sky = SKY_TONES(palette);

  return (
    <AbsoluteFill style={{background: palette.base, overflow: 'hidden'}}>
      {/* céu em bandas duras (cel shading) */}
      <div style={{position: 'absolute', inset: 0, background: sky[0]}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 620, background: sky[0]}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 620, height: 520, background: sky[1], opacity: 0.32}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1140, height: 780, background: sky[1], opacity: 0.55}} />

      {/* facetas discretas por cima das bandas */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{position: 'absolute', inset: 0, transform: `translate(${drift}px, 0)`, opacity: 0.16}}
      >
        {FACETS.map((f, i) => (
          <polygon key={i} points={f.points} fill={f.tone === 1 ? CEL.creamLight : sky[1]} />
        ))}
      </svg>

      {/* sol poligonal atrás do cartão */}
      <svg
        width={1000}
        height={1000}
        viewBox="-500 -500 1000 1000"
        style={{
          position: 'absolute',
          left: 40,
          top: 210,
          transform: `scale(${1.02 * pulse})`,
        }}
      >
        <g>
          {Array.from({length: 12}).map((_, i) => {
            const a0 = (Math.PI / 6) * i;
            const a1 = (Math.PI / 6) * (i + 1);
            const r = 430;
            const tone = i % 3 === 0 ? CEL.goldLight : i % 3 === 1 ? CEL.goldMid : CEL.goldDeep;
            return (
              <polygon
                key={i}
                points={`0 0 ${Math.cos(a0) * r} ${Math.sin(a0) * r} ${Math.cos(a1) * r} ${Math.sin(a1) * r}`}
                fill={tone}
                opacity={0.5}
              />
            );
          })}
          <polygon
            points={Array.from({length: 12})
              .map((_, i) => {
                const a = (Math.PI / 6) * i;
                return `${(Math.cos(a) * 440).toFixed(1)} ${(Math.sin(a) * 440).toFixed(1)}`;
              })
              .join(' ')}
            fill="none"
            stroke={CEL.ink}
            strokeWidth={5}
            opacity={0.25}
          />
        </g>
      </svg>

      {/* painel/plataforma central */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 470,
          top: 720 - 440,
          width: 940,
          height: 880,
          background: 'rgba(255,248,228,0.10)',
          clipPath: 'polygon(14% 0%, 86% 0%, 100% 12%, 100% 88%, 86% 100%, 14% 100%, 0% 88%, 0% 12%)',
        }}
      />

      {/* cordilheira low poly */}
      <svg width={1080} height={620} viewBox="0 0 1080 620" style={{position: 'absolute', bottom: 0, left: 0}}>
        <rect x={0} y={430} width={1080} height={190} fill={CEL.tealDeep} />
        <rect x={0} y={430} width={1080} height={190} fill="none" stroke={CEL.ink} strokeWidth={7} />
        <Mountain x={-40} base={470} w={330} h={250} light={CEL.tealMid} deep={CEL.tealDeep} seed={3} />
        <Mountain x={230} base={470} w={380} h={330} light={CEL.tealLight} deep={CEL.tealMid} seed={7} />
        <Mountain x={520} base={470} w={300} h={230} light={CEL.tealMid} deep={CEL.tealDeep} seed={11} />
        <Mountain x={740} base={470} w={380} h={300} light={CEL.tealLight} deep={CEL.tealMid} seed={5} />
        {/* cristais low poly na base */}
        {[
          [52, 520],
          [980, 500],
          [168, 560],
        ].map(([x, y], i) => (
          <polygon
            key={i}
            points={`${x} ${y} ${x + 26} ${y - 60} ${x + 52} ${y}`}
            fill={i % 2 ? CEL.purpleMid : CEL.goldMid}
            stroke={CEL.ink}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        ))}
      </svg>

      {/* vinheta */}
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse 88% 70% at 50% 44%, rgba(16,26,44,0) 56%, rgba(16,26,44,0.20) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

export const levelRamp = (level: number) => RAMPS[level] ?? RAMPS[1];
