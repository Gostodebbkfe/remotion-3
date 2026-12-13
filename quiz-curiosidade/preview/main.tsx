import React from 'react';
import {createRoot} from 'react-dom/client';

/**
 * Preview com o MP4 final em um <video> nativo.
 *
 * O player do Remotion desenha a composição num canvas, e sobre canvas não
 * existe "Salvar vídeo como..." no menu do botão direito. Aqui o palco é o
 * próprio arquivo renderizado: clique direito (ou o menu ⋮ do Chrome) oferece
 * salvar, abrir em nova aba, copiar endereço do vídeo, picture-in-picture etc.
 */

const FILME = '/video/quiz-curiosidade.mp4';
const LEVE = '/download/quiz-curiosidade-leve.mp4';
const COMPLETO = '/download/quiz-curiosidade.mp4';

const Baixar: React.FC<{href: string; titulo: string; info: string}> = ({href, titulo, info}) => (
  <a className="baixar" href={href} download>
    <span className="baixar-titulo">{titulo}</span>
    <span className="baixar-info">{info}</span>
  </a>
);

const App: React.FC = () => (
  <div className="wrap">
    <div className="coluna">
      <div className="stage">
        <video
          className="filme"
          src={FILME}
          controls
          playsInline
          loop
          preload="metadata"
        />
      </div>
      <div className="downloads">
        <Baixar href={COMPLETO} titulo="Baixar vídeo" info="1080×1920 · 60 s · 48 MB" />
        <Baixar href={LEVE} titulo="Versão leve" info="1080×1920 · 60 s · 23 MB" />
        <a className="abrir" href={FILME} target="_blank" rel="noreferrer">
          Abrir em nova aba
        </a>
      </div>
    </div>
  </div>
);

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
