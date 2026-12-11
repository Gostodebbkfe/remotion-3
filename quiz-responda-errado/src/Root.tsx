import React from 'react';
import {Composition} from 'remotion';
import {Quiz} from './Quiz';
import {FPS, HEIGHT, TOTAL_FRAMES, WIDTH} from './data/timeline';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Quiz"
    component={Quiz}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
