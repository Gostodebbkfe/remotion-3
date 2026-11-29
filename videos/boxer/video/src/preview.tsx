import React from "react";
import { createRoot } from "react-dom/client";
import { MainSequence } from "./MainSequence";
import { DURATION, FPS, HEIGHT, WIDTH } from "./utils/timing";

// Entrada de preview/render por frames (usada por scripts/serve-bundle.mjs).
// Não é a entrada do Remotion Studio: o Studio usa src/index.ts -> registerRoot.
// Aqui montamos a composição dentro do <Player> e expomos uma API de frames simples:
//   window.__remotionFrameApi__.renderFrame(n)  -> posiciona em n e espera a pintura.

type Api = { seek: (f: number) => void; renderFrame: (f: number) => Promise<boolean>; info: { comp: string; durationInFrames: number; fps: number } };

declare global {
  interface Window {
    __remotionFrameApi__?: Api | null;
    __BOXER_COMPONENTS__?: Record<string, React.FC>;
  }
}

window.__BOXER_COMPONENTS__ = { Boxer10s: MainSequence };

const mount = async () => {
  const { Player } = await import("@remotion/player");
  const framesMode = new URLSearchParams(location.search).get("renderMode") === "frames";
  const compId = new URLSearchParams(location.search).get("comp") ?? (window as unknown as { __COMP__?: string }).__COMP__ ?? "Boxer10s";
  const Comp = window.__BOXER_COMPONENTS__?.[compId] ?? MainSequence;

  let playerRef: React.RefObject<{ seekTo: (f: number) => void; pause: () => void } | null> | null = null;

  const App: React.FC = () => {
    const ref = React.useRef(null);
    playerRef = ref as unknown as typeof playerRef;
    return (
      <Player
        component={Comp as React.FC<Record<string, unknown>>}
        durationInFrames={DURATION}
        compositionWidth={WIDTH}
        compositionHeight={HEIGHT}
        fps={FPS}
        style={{ width: WIDTH, height: HEIGHT }}
        controls={!framesMode}
        autoPlay={false}
        loop={false}
        initiallyMuted
        ref={ref}
      />
    );
  };

  const root = createRoot(document.getElementById("root")!);
  root.render(<App />);
  await new Promise((r) => setTimeout(r, 600));

  const api: Api = {
    seek: (f: number) => {
      playerRef?.current?.pause();
      playerRef?.current?.seekTo(f);
    },
    renderFrame: (f: number) =>
      new Promise<boolean>((resolve) => {
        const p = playerRef?.current;
        if (!p) return resolve(false);
        p.pause();
        p.seekTo(f);
        requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => resolve(true), 30)));
      }),
    info: { comp: compId, durationInFrames: DURATION, fps: FPS },
  };
  window.__remotionFrameApi__ = api;
  document.body.dataset.ready = "1";
};

mount().catch((e) => {
  console.error("preview mount failed", e);
  document.body.dataset.error = String((e as Error)?.message ?? e);
});
