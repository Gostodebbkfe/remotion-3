import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import {Episode} from './Episode';
export const Root: React.FC = () => <><Composition id="MundoVendado" component={Film} durationInFrames={450} fps={30} width={1080} height={1920}/><Composition id="Episodio1" component={Episode} durationInFrames={2160} fps={24} width={1080} height={1920}/></>;
