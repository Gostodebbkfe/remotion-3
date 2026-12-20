import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import {Episode} from './Episode';
import {Episode2} from './Episode2';
import {Episode3} from './Episode3';
import {Episode4} from './Episode4';
import {Episode5} from './Episode5';
export const Root: React.FC = () => <><Composition id="MundoVendado" component={Film} durationInFrames={450} fps={30} width={1080} height={1920}/><Composition id="Episodio1" component={Episode} durationInFrames={2160} fps={24} width={1080} height={1920}/><Composition id="Episodio2" component={Episode2} durationInFrames={2160} fps={24} width={1080} height={1920}/><Composition id="Episodio3" component={Episode3} durationInFrames={1827} fps={24} width={1080} height={1920}/><Composition id="Episodio4" component={Episode4} durationInFrames={1824} fps={24} width={1080} height={1920}/><Composition id="Episodio5" component={Episode5} durationInFrames={1872} fps={24} width={1080} height={1920}/></>;
