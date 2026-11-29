# Produção — Como o motor boxer funciona (10 s)

**Status:** render final em andamento → entrega em `download/boxer-10s.mp4`

## Fase 1 — Roteiro e storyboard (aprovado implicitamente pelo pedido do vídeo)

| Documento | Conteúdo |
| --- | --- |
| `storyboard.md` | fala, texto na tela, badge e ação 3D por cena, direção de arte e fatos conferidos |
| `storyboard.png` | prancha visual: um frame real de cada cena + legenda técnica |
| `video/src/data/scenes.ts` | scene-plan tipado (contrato do repositório) com câmera, trilhas, badges e cues de áudio |

### Narração (5 falas, 7,78 s de fala; 10 s de vídeo)

| # | Fala | Duração | Cena |
| --- | --- | --- | --- |
| s1 | "No boxer, os pistões deitam." | 1,33 s | 01 · pistões deitados |
| s2 | "Dois a dois, frente a frente." | 1,69 s | 02 · 180° entre os bancos |
| s3 | "Cada par divide um pino." | 1,55 s | 03 · um pino por par |
| s4 | "Um sobe enquanto o outro desce." | 1,78 s | 04 · alternados |
| s5 | "Baixo, curto e sem vibração." | 1,43 s | 05 · baixo e curto |

Cortes derivados da fala real (`utils/timing.ts`): 0 · 2,00 · 3,97 · 5,77 · 7,87 · 10,00 s
(frames 0–59, 60–118, 119–172, 173–235, 236–299). Cada badge entra antes do corte da sua cena
e sai 2 frames antes do fim.

## Fase 2 — Implementação

- **Motor 3D low-poly:** virabrequim com duas rodas de manivela, quatro cilindros translúcidos com
  aletas e cabeçotes, bielas, pistões com anéis; combustão acende a coroa no ponto alto.
- **Cinemática real:** `s(θ) = R·cos θ + √(ℓ² − R²·sen²θ)` por pino (pares defasados 180°), então
  o movimento "um sobe / outro desce" é consequência da geometria, não uma animação arbitrária.
- **Continuidade:** o ângulo do virabrequim é uma trilha global — gira continuamente em todos os
  cortes (≈310° no vídeo), sem reset.
- **Câmera:** poses orbitais interpoladas em coordenadas esféricas (dolly-in, tracking, órbita,
  dolly-out), com faixa segura validada por projeção antes do render.
- **Áudio:** voz `voice-00` (Arena TTS), efeitos sintetizados (whoosh, badge, metal, pressure,
  shimmer, ding) e trilha mecânica com pulso + pad, com ducking sob a voz.

## Verificações executadas

- `npx tsc --noEmit` limpo.
- `npx tsx scripts/frame-check.mts 5` → **zero** avisos de corte/sobreposição de badges e legendas
  em todos os 300 frames (projetando a geometria com a mesma câmera do vídeo).
- Stills revisados em 3 rodadas (9–10 frames cada), com correções de câmera e de legenda.
- Áudio: pico −1,1 dBFS, −15,9 LUFS antes do loudnorm; RMS por segundo entre −13 e −21 dB (sem
  buracos); MP4 final normalizado a −14 LUFS pelo `mux.py`.
- MP4 conferido com ffmpeg: duração, streams, resolução, fps.

## Limitações declaradas

- **Não ouço áudio**: a qualidade foi medida (loudness, picos, duração), não escutada.
- O texto foi encurtado em 3 rodadas para caber em 10 s: as falas finais têm 6 a 8 sílabas. Pausas
  internas do TTS foram encurtadas para 100 ms e a fala acelerada em 5,5% (`atempo`, sem mudar o
  tom), porque o limite de geração de voz do turno foi atingido.
- A leitura do motor é **didática**, não um corte técnico de verdade: mostra o princípio dos
  cilindros opostos com um par por pino, sem válvulas, comando ou ignição reais.

## Como regerar

```bash
cd video
npm install
python3 scripts/prep_vo.py     # se trocar as falas (mp3 em public/audio/vo)
python3 scripts/music.py && python3 scripts/sfx.py
bash scripts/build.sh          # bundle + 300 frames + mixagem + MP4
```
