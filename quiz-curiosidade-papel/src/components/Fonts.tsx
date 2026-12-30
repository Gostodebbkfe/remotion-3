import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {FACES} from '../fonts';

/**
 * O Chromium do sandbox não tem fontes de sistema: carregamos as fontes do
 * projeto via FontFace e seguramos o render até estarem prontas.
 */
export const Fonts: React.FC = () => {
  const [handle] = useState(() => delayRender('carregando fontes'));

  useEffect(() => {
    const load = async () => {
      await Promise.all(
        FACES.map(async (f) => {
          const res = await fetch(staticFile(f.file));
          const buf = await res.arrayBuffer();
          const face = new FontFace(f.family, buf, {weight: f.weight});
          await face.load();
          document.fonts.add(face);
        }),
      );
      await document.fonts.ready;
    };
    load()
      .catch((err) => console.error('fonte falhou', err))
      .finally(() => continueRender(handle));
  }, [handle]);

  return null;
};
