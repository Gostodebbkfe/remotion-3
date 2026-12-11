import React from 'react';
import {Composition} from 'remotion';
import {Quiz} from './Quiz';
import {FINALE_FRAMES, FPS, HEIGHT, QUIZ_END, WIDTH} from './data/timeline';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Quiz"
    component={Quiz}
    durationInFrames={QUIZ_END + FINALE_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
