import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {Quiz} from '../src/Quiz';
import {FINALE_FRAMES, FPS, HEIGHT, QUIZ_END, WIDTH} from '../src/data/timeline';

/**
 * Preview com dois palcos, alternáveis:
 *
 * - "Arquivo final" (padrão): o MP4 num <video> nativo. É o único jeito de ter
 *   o menu do botão direito do navegador — Salvar vídeo como…, abrir em nova
 *   guia, copiar endereço, picture-in-picture. Para não travar carregando
 *   dentro do iframe, esse palco usa uma cópia 540×960 (~6 MB) do vídeo.
 * - "Player ao vivo": player do Remotion, desenha a composição direto, sem
 *   baixar vídeo. Serve de plano B se a rede do painel estiver ruim.
 *
 * Os botões de download entregam os arquivos definitivos (48 MB e 23 MB) como
 * anexo, então baixar não depende de menu nem de player.
 */

const EMBED = '/video/quiz-curiosidade-embed.mp4';
const COMPLETO = '/download/quiz-curiosidade.mp4';
const LEVE = '/download/quiz-curiosidade-leve.mp4';
const ARQUIVO = '/video/quiz-curiosidade.mp4';

const App: React.FC = () => {
  const [modo, setModo] = React.useState<'video' | 'player'>('video');

  return (
    <div className="wrap">
      <div className="coluna">
        <div className="abas">
          <button className={modo === 'video' ? 'aba ativa' : 'aba'} onClick={() => setModo('video')}>
            Arquivo final
          </button>
          <button className={modo === 'player' ? 'aba ativa' : 'aba'} onClick={() => setModo('player')}>
            Player ao vivo
          </button>
        </div>

        <div className="stage">
          {modo === 'video' ? (
            <video
              className="filme"
              src={EMBED}
              poster="/preview/poster-embed.jpg"
              controls
              playsInline
              loop
              preload="auto"
            />
          ) : (
            <Player
              component={Quiz}
              durationInFrames={QUIZ_END + FINALE_FRAMES}
              fps={FPS}
              compositionWidth={WIDTH}
              compositionHeight={HEIGHT}
              style={{width: '100%', height: '100%'}}
              controls
              loop
              doubleClickToFullscreen
              clickToPlay
              initialFrame={0}
              acknowledgeRemotionLicense
            />
          )}
        </div>

        <div className="downloads">
          <a className="baixar" href={COMPLETO} download>
            <span className="baixar-titulo">Baixar vídeo</span>
            <span className="baixar-info">1080×1920 · 60 s · 48 MB</span>
          </a>
          <a className="baixar" href={LEVE} download>
            <span className="baixar-titulo">Versão leve</span>
            <span className="baixar-info">1080×1920 · 60 s · 23 MB</span>
          </a>
          <a className="abrir" href={ARQUIVO} target="_blank" rel="noreferrer">
            Abrir original em nova aba
          </a>
        </div>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
