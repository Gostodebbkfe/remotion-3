# Internet — status de produção (Fase 2, revisão técnica)

Short vertical 1080×1920 · 30 fps · 2700 frames (90,0 s) · diorama 3D · voz neural pt-BR ·
legendas por palavra · badges · SFX · trilha = **"audio 2.mp3" do Google Drive**.

## Fase 1 (aprovada)

`roteiro.md` (12 planos, 199 palavras ≈ 133 ppm) + `scene-plan.ts` (contrato validado:
12 cenas, balões de integridade rodando no import).

## As 8 etapas pedidas — onde cada uma vive

| # | Etapa | Implementação | Arquivo |
| --- | --- | --- | --- |
| 1 | Geometria procedural | value noise 2D + fbm com PRNG semeado; continentes = plano subdividido deslocado com máscara de costa; cabo e fios = `TubeGeometry` sobre Catmull-Rom; globo = icosaedro deslocado com cor por vértice; partículas/objetos espalhados por `scatter` | `src/utils/procedural.ts` |
| 2 | PBR materials | `MeshStandardMaterial`/`MeshPhysicalMaterial` no lugar do toon (roughness, metalness, emissive, envMap opt-in, `flatShading` mantido); environment equirretangular procedural pré-filtrado com PMREM; tone mapping ACES | `Surface.tsx`, `studio.ts`, `StudioEnvironment.tsx` |
| 3 | GPU instancing | `Instances`/`Instance` do drei: grade do tabuleiro, 140 partículas, pacotes + halos, fichas do DNS, cercas das ilhas, repetidores do cabo, ícones do recap | `World.tsx` |
| 4 | Texturas procedurais | canvas 2D: placa de circuito (mapa emissivo do oceano), manchas de água (roughnessMap), metal escovado, página impressa, sprite de ponto; todas memoizadas | `src/utils/textures.ts` |
| 5 | Shadow mapping | luz-chave com volume ortho ±9 que segue o alvo da câmera por frame, shadow map 1536², `PCFShadowMap`, bias/normalBias calibrados para placas finas | `Lighting.tsx` |
| 6 | Depth of field | `EffectComposer` próprio (biblioteca `postprocessing` pura, sem wrapper) com `DepthOfFieldEffect` focado no alvo da câmera; `focusRange` 5,2 unidades, bokeh 2,0, resolução 0,25 | `Effects.tsx` |
| 7 | Scroll animation | offsets das texturas de oceano/água rolando por frame, deriva senoidal das partículas e parallax do fundo 2D; a câmera já desliza por spline | `textures.ts` (`scrollTexture`), `World.tsx`, `Background.tsx` |
| 8 | Emissive materials | janelas, telas (celular/roteador), pacotes, cabo, anéis do globo, ícones do recap e textos de camada com emissivo + bloom (limiar 0,90) | `World.tsx`, `Effects.tsx` |

## Áudio

- **Trilha**: `audio 2.mp3` do Drive (108,5 s, 44,1 kHz, estéreo) → `public/audio/music.wav`
  (90 s, fade 0,6/2,4 s) por `scripts/prepare_bed.py`. Números do mix medidos no arquivo:
  bed 0,55 · ducking 0,20 · ataque 6 frames · soltura 30 frames.
- **Narração**: 12 falas da voz escolhida na audição (`voice/s1…s12.mp3`), aparadas a −42 dB,
  fade 12 ms, RMS normalizado a −17 dBFS (`scripts/prepare_vo_neural.py`). Duração total
  narrada 77,5 s; respiro de 0,97 s entre falas (timeline fecha em 2700 frames).
- **SFX**: 28 sons sintetizados (`scripts/sfx.py`), 0,8 de ganho.
- **Máster**: `scripts/master.py` (ganho + limitador com lookahead) → −14 LUFS / −1,5 dBTP.

## Desempenho do render (chave para não errar a estimativa)

Máquina: 2 vCPU, 3 GB (software GL via `swangle`). Medições de 60 frames por variante:

| Configuração | s/frame | 2700 frames |
| --- | --- | --- |
| toon, sem pós-processamento, AA on | ~1,6 | ~72 min |
| PBR + sombra + IBL em toda a cena, AA on | ~4,6 | ~3,5 h |
| PBR + sombra + DOF + bloom, **AA off**, env só em metal | ~3,3 | ~2,5 h |
| PBR + sombra, **AA off**, sem pós | ~1,9 | ~1,5 h |

Decisões de custo que ficaram no código: `antialias: false` (MSAA é caríssimo em rasterização
de software), environment só nos materiais de metal/vidro (`Surface env`), sombra 1536²,
DOF em 0,25 de resolução. A profundidade de campo esconde o serrilhado do AA desligado.

## Entrega

| Item | Valor |
| --- | --- |
| Arquivo | `preview/internet.mp4` (49,9 MB, `+faststart`) |
| Vídeo | H.264 1080×1920 · 30 fps · 90,000 s · ~4,2 Mbps |
| Áudio | AAC 48 kHz estéreo 256 kbps — **−14,34 LUFS**, pico **−1,50 dBFS** (true peak) |
| Render bruto | `out/internet-raw.mp4` (assistido: 3,3–3,6 s/frame, 2700 frames) |
| Folha de contato | `folha-final.png` (12 cenas, um frame-herói cada) |
| Stills | `out/final-stills/s01…s12.png` + `full-s06.png`, `full-s12.png` |

`scripts/master.py out/internet-raw.mp4 ../../preview/internet.mp4` mediu −15,35 LUFS na
mixagem, aplicou +1,35 dB e o limitador de lookahead fechou em −14,34 LUFS / −1,50 dBFS.

## Nota de produção

O render só avança com a sessão do sandbox ativa: quando a sessão hiberna, o processo congela
junto e o `time remaining` do Remotion enlouquece (chegou a mostrar 364 h), porque o Node vê um
salto de relógio. O contador de frames é a única medida confiável — e ele ficou em 3,3–3,6 s por
frame do começo ao fim.
