import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {World} from './World';
import {FONT} from './theme';
import data from './data.json';

type Cap = {start: number; end: number; text: string; section: number};
const DATA = data as {caps: Cap[]; sections: number[]; lengths: number[]; titles: string[]; frames: number; speech: number[]};

const ACCENT: Record<string, string> = {
  MARTE: '#ffb347', GRAVIDADE: '#65d9ff', OXIGÊNIO: '#7dff9a', QUILÔMETROS: '#ffd166',
  CANGURU: '#65d9ff', AZUL: '#65d9ff', VÁCUO: '#ff7a6b', TRINTA: '#ffd166', SETE: '#ffd166',
  SOFÁ: '#7dff9a', CAPACETE: '#65d9ff', COMENTÁRIOS: '#ffb347',
};

function CaptionText({text}: {text: string}) {
  return <>{text.split(' ').map((word, i) => {
    const clean = word.toUpperCase().replace(/[^A-ZÀ-Ú]/g, '');
    return <span key={i} style={ACCENT[clean] ? {color: ACCENT[clean]} : undefined}>{word}{i < text.split(' ').length - 1 ? ' ' : ''}</span>;
  })}</>;
}

const chip: React.CSSProperties = {
  background: 'rgba(24,12,10,0.78)', color: '#fff', borderRadius: 999, padding: '12px 26px',
  fontWeight: 900, border: '3px solid rgba(255,255,255,0.85)', display: 'inline-block',
  boxShadow: '0 10px 28px rgba(0,0,0,0.35)', letterSpacing: 0.4,
};
const bubble: React.CSSProperties = {
  position: 'absolute', background: '#ffffff', color: '#263238', borderRadius: 26, padding: '16px 24px',
  fontFamily: FONT, fontWeight: 900, fontSize: 34, boxShadow: '0 14px 30px rgba(0,0,0,0.35)',
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const s = Math.max(0, DATA.sections.reduce((acc, x, i) => (f >= x ? i : acc), 0));
  const u = (f - DATA.sections[s]) / 30;
  const cap = [...DATA.caps].reverse().find((c) => t >= c.start && t <= c.end);
  const speech = DATA.speech[Math.min(f, DATA.speech.length - 1)] ?? 0;

  return <AbsoluteFill style={{background: '#120b09'}}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{fov: 38, near: 0.1, far: 160}}>
      <World s={s} u={u} frame={f} speech={speech}/>
    </ThreeCanvas>

    {s > 0 && <div style={{position: 'absolute', top: 72, left: 20, right: 20, textAlign: 'center', fontFamily: FONT, fontSize: 30}}>
      <span style={chip}>{DATA.titles[s]}</span>
    </div>}

    {s === 1 && <>
      <div style={{position: 'absolute', top: 205, left: 36, fontFamily: FONT, fontWeight: 900, fontSize: 31, color: '#fff', textShadow: '0 4px 12px #0009'}}>TERRA · 100%</div>
      <div style={{position: 'absolute', top: 205, right: 36, fontFamily: FONT, fontWeight: 900, fontSize: 31, color: '#65d9ff', textShadow: '0 4px 12px #0009'}}>MARTE · 38%</div>
    </>}

    {s === 2 && <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff', textShadow: '0 5px 16px #000a'}}>
      24h37 <span style={{color: '#ffd166'}}>= +37 MIN</span>
    </div>}

    {s === 4 && u > 4.5 && u < 8.2 && <div style={{...bubble, top: 300, left: 90}}>OI?</div>}
    {s === 4 && u >= 8.2 && u < 11.2 && <div style={{...bubble, top: 300, right: 90}}>...</div>}
    {s === 4 && u >= 11.2 && <div style={{...bubble, top: 300, left: 90}}>??</div>}

    {s === 5 && <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', textShadow: '0 4px 14px #000b'}}>
      JANELA FECHADA · LÁ FORA É VÁCUO
    </div>}

    {s === 6 && u > 9.5 && <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 32}}>
      <span style={chip}>ACEITARIA? COMENTA AÍ 👇</span>
    </div>}

    {cap && <div style={{
      position: 'absolute', bottom: 118, left: 44, right: 44, textAlign: 'center', fontFamily: FONT,
      fontWeight: 900, fontSize: 46, lineHeight: 1.14, color: '#ffffff', WebkitTextStroke: '7px #241110',
      paintOrder: 'stroke fill', textShadow: '0 7px 16px rgba(0,0,0,0.55)',
    }}>
      <CaptionText text={cap.text.toUpperCase()}/>
    </div>}

    <Audio src={staticFile('audio/master.wav')}/>
  </AbsoluteFill>;
};
