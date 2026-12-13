import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {Quiz} from '../src/Quiz';
import {FINALE_FRAMES, FPS, HEIGHT, QUIZ_END, WIDTH} from '../src/data/timeline';

/**
 * Preview em dois modos:
 *
 * 1. Player (padrão) — desenha a composição ao vivo, sem baixar vídeo nenhum.
 *    É o modo que roda liso dentro do painel/proxy.
 * 2. Arquivo final — o MP4 num <video> nativo, numa aba própria: ali o botão
 *    direito oferece "Salvar vídeo como…". Como o arquivo pesa, esse modo fica
 *    fora do iframe do painel (é lá que ele travava carregando).
 *
 * Os botões de download servem o arquivo como anexo, então baixar não depende
 * do player nem do menu do navegador.
 */

const PREVIEW_MP4 = '/video/quiz-curiosidade-preview.mp4';
const COMPLETO = '/download/quiz-curiosidade.mp4';
const LEVE = '/download/quiz-curiosidade-leve.mp4';

const App: React.FC = () => (
  <div className="wrap">
    <div className="coluna">
      <div className="stage">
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
      </div>
      <a className="abrir" href={PREVIEW_MP4} target="_blank" rel="noreferrer">
        Abrir o arquivo final em nova aba
      </a>
    </div>
  </div>
);

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
