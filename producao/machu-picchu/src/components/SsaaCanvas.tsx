import type { ReactNode } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useVideoConfig } from "remotion";
import { CAMERA } from "../theme";

// Canvas 3D com superssampleragem: o Three desenha em SSAA× a resolução do vídeo (mesmo aspecto, mesma câmera) e o
// navegador reduz a camada para o tamanho do quadro — redução exata 2:1 = filtro 2×2 sobre 4 subamostras por pixel. É o
// que impede as arestas finas (colunas, fileiras do teatro, estratos dos paredões, gradis, gente) de "piscar" quadro a
// quadro enquanto a câmera se move: abaixo de 1 px elas mudavam de cor a cada quadro; com 2 px de largura no buffer,
// a cobertura fica estável. O MSAA fica desligado de propósito: as 4 subamostras do 2×2 fazem o papel das 4 amostras do
// MSAA pelo mesmo custo de rasterização (2× + MSAA 4× = 16 amostras ficou ~4× mais lento no SwiftShader).
// O R3F mede o contêiner pelo offsetWidth/Height (resize offsetSize), que ignora o transform: o buffer continua
// com o tamanho cheio e só a composição final é reduzida.
// v7: SSAA 2x + downscale CSS piscava nas arestas (filtro bilinear do browser tem fase);
// 1x + MSAA dá o mesmo custo no SwiftShader com AA geométrico estável.
export const SSAA = 1;

export const SsaaCanvas: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { width, height } = useVideoConfig();
  const w = width * SSAA;
  const h = height * SSAA;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transform: `scale(${1 / SSAA})`, transformOrigin: "0 0" }}>
        <ThreeCanvas width={w} height={h} gl={{ antialias: SSAA === 1 }} shadows="percentage" flat camera={{ fov: CAMERA.fov, near: CAMERA.near, far: CAMERA.far, position: [8, 6, 30] }}>
          {children}
        </ThreeCanvas>
      </div>
    </div>
  );
};
