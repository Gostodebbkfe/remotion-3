import React from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {Quiz} from '../src/Quiz';
import {FINALE_FRAMES, FPS, HEIGHT, QUIZ_END, WIDTH} from '../src/data/timeline';

const App: React.FC = () => (
  <div className="wrap">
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
        initialFrame={96}
        acknowledgeRemotionLicense
      />
    </div>
  </div>
);

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
