# Status de Produção — Como construir no morro

- **Estado atual:** `RENDERIZADO E ENTREGUE (v2) — narração nova (voice-00), setas ajustadas e cena de encerramento com chamada para o próximo vídeo`
- **Versão do roteiro:** 1.0 (`productions/construir-no-morro/roteiro.md`) + fala de encerramento pedida pelo usuário
- **Plano de dados:** `productions/construir-no-morro/scene-plan.ts` (base de 9 cenas/90 s; o projeto final tem 10 cenas/112 s — ver `src/utils/timing.ts` no zip)
- **Storyboard (prévia de enquadramento, gerada do plano):** `storyboard-contato.png` (18 painéis) e `storyboard-sequencia.png`, nesta pasta. Não é o vídeo.
- **Entrega:** `construir-no-morro.mp4` (v2) nesta pasta; projeto-fonte em zip: `construir-no-morro.zip`.
- **Formato medido:** 1080×1920 (9:16 vertical), 30 fps, 3360 frames, 112,000 s (vídeo e áudio), H.264 + AAC 48 kHz estéreo
- **Loudness medido (ffmpeg ebur128 no arquivo final):** integrado −14,0 LUFS, true peak −1,4 dBFS (alvo −14 LUFS / −1 dBTP), LRA 2,4 LU
- **Voz (v2):** Arena `voice-00` (escolhida pelo usuário em amostra de audition, 2026-12-22). Substituiu a Piper `pt_BR-faber-medium`, que o usuário apontou como com erros de português. 10 falas geradas (s1–s9 + encerramento); tempos por palavra estimados por energia do clipe e escalados para a fala medida (`scripts/out/vo-timings.json`, provider `arena-generate-speech`).
- **Voz medida (`scripts/prepare_vo.py`):** 103,75 s de fala no total; timeline fecha em 109,35 s (limite 111,6 s de 112). Cortes derivados da voz real. Ritmo ≈147 wpm (faixa didática 145–170).
- **Cena 10 — encerramento (pedida pelo usuário):** "É assim que se constrói em barrancos, gostou? Comenta 10 pro próximo vídeo!" (ortografia corrigida: constrói/próximo). Duração 7,5 s, legenda palavra a palavra, sino em "gostou?", som final no fim, fade preto nos últimos 22 frames. A trilha ganhou a seção 10 (DUR 112 s).
- **Setas ajustadas (pedido do usuário):** setas vermelhas de empurrão e verdes de peso desenhadas só no muro em cena (o muro inferior gerava setas cortadas na borda direita apontando para o nada); empurrões terminam antes da brita e ficam mais esbeltas; seta de altura do corte gigante movida para dentro do triângulo (era cortada na borda esquerda).
- **Efeitos:** `scripts/sfx.py` com 31 WAVs (hammer, rewind, slide acrescentados nesta produção).
- **Trilha:** `scripts/music.py` com 10 seções (DUR 112 s), momentos ancorados nas palavras reais; `HAS_MUSIC = true`.
- **Render (v2):** `out/morro-v2-raw.mp4` (pico −0,51 dBFS, 0 amostras ≥ −0,1) → `loudnorm.py` → `construir-no-morro.mp4`. Sem GPU: `--gl=swangle --concurrency=2 --crf=17`, ~78 min para 3360 frames.
- **Verificado por mim (sem áudio):** stills do plano e frames extraídos do MP4 final (34 s, 46 s, 104,9 s, 107,3 s, 110,4 s), duração/resolução/fps/loudness por ffprobe/ebur128, nenhuma animação estourando o fim de cena, câmera contínua entre as 10 cenas (checagem na importação). **Não verificado:** o som em si (não posso ouvir) — conferir narração nova, efeitos e trilha no playback.

## Checklist da Fase 2 (concluído; v2 em 2026-12-22)

1. [x] Narração medida + cortes derivados da voz real (v2: voz `voice-00` escolhida pelo usuário).
2. [x] `scene-plan.ts` → `src/data/scenes.ts`; mundo em `components/world3d.ts` + `World.tsx`.
3. [x] Efeitos e trilha sintetizados; normalização −14 LUFS / −1 dBTP.
4. [x] Correção de legenda: `columnGap = 30`.
5. [x] Render com `--gl=swangle --browser-executable=/tmp/tools/bin/chromium-remotion --concurrency=2 --crf=17 --timeout=120000`.
6. [x] Stills e frames do MP4 final revisados (v1 e v2).
7. [x] Setas corrigidas (pedido do usuário).
8. [x] Cena de encerramento com a chamada para o próximo vídeo (pedido do usuário).

## Decisões registradas

- 10 cenas, 112 s (v1: 9 cenas/90 s; a voz nova é mais pausada e a fala de encerramento foi acrescentada — o usuário pediu as duas coisas).
- Solução mostrada: casa em dois degraus, muros de arrimo em L, drenagem (brita + tubo furado + saídas), estacas até o chão firme, canaletas até a rua e grama.
- Sem trabalhadores em cena (a escavadeira é o único "ator").
- O desenho é esquemático: os afastamentos casa–muro e casa–borda ficam abaixo do mínimo geral de 3 m citado pela Defesa Civil do ES. A narração não dá medidas; o fechamento manda falar com prefeitura e engenheiro. Ver item 5 do roteiro.
- O edge-tts (`pt-BR-AntonioNeural`) foi testado e está bloqueado nesta rede (`speech.platform.bing.com:443`); ElevenLabs é pago e não foi usado sem autorização.
- A fala de encerramento mantém as palavras do usuário com ortografia corrigida: "constrói", "próximo".
