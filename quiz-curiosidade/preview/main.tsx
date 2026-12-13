import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {Quiz} from '../src/Quiz';
import {FINALE_FRAMES, FPS, HEIGHT, QUIZ_END, WIDTH} from '../src/data/timeline';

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
        <Baixar href="/download/quiz-curiosidade.mp4" titulo="Baixar vídeo" info="1080×1920 · 60 s · 48 MB" />
        <Baixar href="/download/quiz-curiosidade-leve.mp4" titulo="Versão leve" info="1080×1920 · 60 s · 23 MB" />
      </div>
    </div>
  </div>
);

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
