import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {World} from './World';
import {FONT} from './theme';
import data from './data.json';

type Cap = {start: number; end: number; text: string; section: number};
const DATA = data as {caps: Cap[]; sections: number[]; lengths: number[]; titles: string[]; frames: number};

const ACCENT: Record<string, string> = {
  MARTE: '#ffb347', GRAVIDADE: '#65d9ff', OXIGÊNIO: '#7dff9a', QUILÔMETROS: '#ffd166',
  BOLETO: '#ff7a6b', VOO: '#65d9ff', ÓRBITA: '#65d9ff', INTERNET: '#65d9ff',
  POEIRA: '#ffb347', AZUL: '#65d9ff', FOFOCA: '#ff8fa3', VÁCUO: '#ff7a6b',
  ESPACIAL: '#ffb347', SINAL: '#ffd166', CROCANTE: '#ffb347',
};

function CaptionText({text}: {text: string}) {
  const words = text.split(' ');
  return <>{words.map((word, i) => {
    const clean = word.toUpperCase().replace(/[^A-ZÀ-Ú]/g, '');
    return <span key={i} style={ACCENT[clean] ? {color: ACCENT[clean]} : undefined}>{word}{i < words.length - 1 ? ' ' : ''}</span>;
  })}</>;
}

const chip: React.CSSProperties = {
  background: 'rgba(24,12,10,0.78)', color: '#fff', borderRadius: 999, padding: '12px 26px',
  fontWeight: 900, border: '3px solid rgba(255,255,255,0.85)', display: 'inline-block',
  boxShadow: '0 10px 28px rgba(0,0,0,0.35)', letterSpacing: 0.4,
};
const bubble: React.CSSProperties = {
  position: 'absolute', background: '#ffffff', color: '#263238', borderRadius: 24, padding: '14px 22px',
  fontFamily: FONT, fontWeight: 900, fontSize: 33, lineHeight: 1.15, boxShadow: '0 14px 30px rgba(0,0,0,0.35)',
  textAlign: 'center',
};

function ChatUI({line, progress}: {line: number; progress: number}) {
  const lu = line + progress;
  const secs = Math.min(1200, Math.round(Math.max(0, (lu - 4) / 3) * 1200));
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  const sendP = line === 4 ? progress * 0.45 : line === 5 ? 0.45 + progress * 0.4 : line === 6 ? 0.85 + progress * 0.15 : 1;
  const delivered = sendP >= 1;
  const popMy = Math.min(1, Math.max(0, (lu - 4) * 6));
  const popReply = Math.min(1, Math.max(0, (lu - 7) * 6));
  const card: React.CSSProperties = {
    position: 'absolute', left: 26, top: 238, width: 412, background: 'rgba(255,255,255,0.97)',
    borderRadius: 28, padding: '18px 20px 16px', fontFamily: FONT, boxShadow: '0 16px 36px rgba(0,0,0,0.4)', color: '#263238',
  };
  return <div style={card}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12}}>
      <div style={{width: 46, height: 46, borderRadius: 999, background: '#ff6b8a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 24}}>A</div>
      <div style={{flex: 1}}>
        <div style={{fontWeight: 900, fontSize: 27, lineHeight: 1}}>AMOR</div>
        <div style={{fontSize: 19, color: '#7a8a99', fontWeight: 700}}>sinal interplanetário</div>
      </div>
      <div style={{fontWeight: 900, fontSize: 24, color: delivered ? '#2e9e5b' : '#e4573d'}}>{mm}:{ss}</div>
    </div>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6}}>
      <div style={{background: '#2f7df6', color: '#fff', borderRadius: '20px 20px 6px 20px', padding: '12px 18px', fontWeight: 800, fontSize: 27, lineHeight: 1.15, transform: `scale(${0.4 + 0.6 * popMy})`, opacity: popMy}}>Oi! Cheguei em Marte!</div>
      <div style={{fontSize: 20, fontWeight: 700, color: '#7a8a99'}}>{delivered ? 'entregue ✓' : `enviando… ${mm}:${ss} / 20:00`}</div>
      <div style={{width: '78%', height: 10, borderRadius: 999, background: '#d7dee8', overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${Math.round(sendP * 100)}%`, background: delivered ? '#2e9e5b' : '#2f7df6', borderRadius: 999}}/>
      </div>
    </div>
    {line >= 7 && <div style={{marginTop: 12, display: 'flex', justifyContent: 'flex-start'}}>
      <div style={{background: '#eef2f7', borderRadius: '20px 20px 20px 6px', padding: '12px 18px', fontWeight: 800, fontSize: 27, lineHeight: 1.15, transform: `scale(${0.4 + 0.6 * popReply})`, opacity: popReply}}>Recebi! Te amo <span style={{color: '#e4573d'}}>♥</span></div>
    </div>}
  </div>;
}

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const s = Math.max(0, DATA.sections.reduce((acc, x, i) => (f >= x ? i : acc), 0));
  const u = (f - DATA.sections[s]) / 30;
  const cap = [...DATA.caps].reverse().find((c) => t >= c.start && t <= c.end);
  const capsSec = DATA.caps.filter((c) => c.section === s);
  const line = Math.max(0, capsSec.reduce((acc, c, i) => (t >= c.start ? i : acc), 0));
  const capNow = capsSec[line];
  const lineU = capNow ? Math.max(0, t - capNow.start) : 0;
  const progress = capNow ? Math.min(1, lineU / Math.max(0.1, capNow.end - capNow.start)) : 0;

  return <AbsoluteFill style={{background: '#120b09'}}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{fov: 38, near: 0.1, far: 160}}>
      <World s={s} u={u} frame={f} line={line} progress={progress} lineU={lineU}/>
    </ThreeCanvas>
    {s === 0 && u < 3.4 && <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.05, color: '#ffffff', WebkitTextStroke: '10px #241110', paintOrder: 'stroke fill', textShadow: '0 8px 20px rgba(0,0,0,0.45)'}}>MORAR EM<br/><span style={{color: '#ffb347'}}>MARTE?</span></div>}

    {s > 0 && <div style={{position: 'absolute', top: 110, left: 20, right: 20, textAlign: 'center', fontFamily: FONT, fontSize: 30}}>
      <span style={chip}>{DATA.titles[s]}</span>
    </div>}

    {s === 1 && <>
      <div style={{position: 'absolute', top: 205, left: 36, fontFamily: FONT, fontWeight: 900, fontSize: 31, color: '#fff', textShadow: '0 4px 12px #0009'}}>TERRA · 100%</div>
      <div style={{position: 'absolute', top: 205, right: 36, fontFamily: FONT, fontWeight: 900, fontSize: 31, color: '#65d9ff', textShadow: '0 4px 12px #0009'}}>MARTE · 38%</div>
    </>}

    {s === 2 && <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 44, color: '#fff', textShadow: '0 5px 16px #000a'}}>
      24h37 <span style={{color: '#ffd166'}}>= +37 MIN AGUARDANDO</span>
    </div>}

    {s === 3 && <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#fff', textShadow: '0 4px 14px #000b'}}>
      -60°C · FICA EM CASA!
    </div>}

    {s === 4 && line >= 2 && line < 4 && <div style={{...bubble, top: 290, left: 80}}>OI?</div>}
    {s === 4 && line >= 4 && <ChatUI line={line} progress={progress}/>}

    {s === 5 && <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#ff8a7a', textShadow: '0 4px 14px #000b'}}>
      JANELA FECHADA — LÁ FORA É VÁCUO
    </div>}

    {s === 6 && line >= 5 && <div style={{position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontSize: 32}}>
      <span style={chip}>TROCARIA? COMENTA AÍ!</span>
    </div>}

    {cap && <div style={{
      position: 'absolute', bottom: 205, left: 44, right: 44, textAlign: 'center', fontFamily: FONT,
      fontWeight: 900, fontSize: 46, lineHeight: 1.14, color: '#ffffff', WebkitTextStroke: '7px #241110',
      paintOrder: 'stroke fill', textShadow: '0 7px 16px rgba(0,0,0,0.55)',
    }}>
      <CaptionText text={cap.text.toUpperCase()}/>
    </div>}

    <Audio src={staticFile('audio/master.wav')}/>
    <Audio src={staticFile('audio/music.wav')} volume={0.42}/>
    <Audio src={staticFile('audio/sfx.wav')} volume={0.9}/>
  </AbsoluteFill>;
};
