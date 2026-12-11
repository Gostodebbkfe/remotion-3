# Roteiro — Quiz "Responda Certo" (41,5 s · 1080×1920 · 30 fps)

**Gancho:** "Responda CERTO se for capaz." · **Promessa:** 4 perguntas fáceis, 3 segundos cada,
1 ponto por acerto, gabarito somado no final.
**Narração:** voz masculina PT-BR (TTS), 10 falas curtas sincronizadas com a ação.

Convenção de tempo: `MM:SS:FF` (FF de 00 a 29). Intervalos semiabertos `[início, fim)`.

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 - 00:05:13 | 0 - 163 | "Responda certo se for capaz! Quatro perguntas fáceis, três segundos cada." (f2) | Tela cheia, fundo índigo com aurora violeta; texto entra em blocos. | Selo "NÍVEL: FÁCIL", kicker, RESPONDA, CERTO, "se for capaz", regras, promessa e 3 chips A/B/C. | RESPONDA: `spring` em −6 (já visível no frame 0); shake de 20 px em 0–20; gradiente verde→amarelo no CERTO; chips `spring` em 58/64/70; saída 156–164. | RESPONDA CERTO · 4 PERGUNTAS FÁCEIS · 3 SEGUNDOS CADA · "cada acerto vale 1 ponto." |
| 00:05:13 - 00:12:13 | 164 - 373 | "Quanto é dois mais dois?" (f167) · "Quatro! Mais um ponto." (f313) | Pergunta 1: cartão central, barra de tempo, 3 alternativas, contagem 3·2·1, revelação verde. | Cartão de vidro, HUD (4 barras + PONTOS), barra drenando, caixa do contador, alternativas A/B/C, selo verde. | Cartão `spring` em 0; alternativas em 8/15/22; barra `interpolate` 55→145; em 145 a certa fica verde (scale 1.03), as outras apagam; "+1" sobe da pílula e o placar vai a 1; selo entra em 157. | PERGUNTA 1/4 · PONTOS 1 · +1 · RESPOSTA CERTA · CONTA SEUS ACERTOS |
| 00:12:13 - 00:19:13 | 374 - 583 | "Qual animal faz miau?" (f377) · "O gato! Mais um ponto." (f523) | Pergunta 2 — acento ciano. | Idem; correta = Gato. | Mesmas curvas; placar vai a 2. | PERGUNTA 2/4 · PONTOS 2 · RESPOSTA CERTA |
| 00:19:13 - 00:26:13 | 584 - 793 | "Quantos lados tem um triângulo?" (f587) · "Três! Mais um ponto." (f733) | Pergunta 3 — acento amarelo, pergunta em duas linhas. | Idem; correta = 3. | Idem; placar vai a 3. | PERGUNTA 3/4 · PONTOS 3 · RESPOSTA CERTA |
| 00:26:13 - 00:33:13 | 794 - 1003 | "Qual é a capital do Brasil?" (f797) · "Brasília! Mais um ponto." (f943) | Pergunta 4 — acento verde; última rodada. | Idem; correta = Brasília. | Idem; placar vai a 4; corte seco para o placar. | PERGUNTA 4/4 · PONTOS 4 · RESPOSTA CERTA |
| 00:33:13 - 00:41:00 | 1004 - 1243 | "Fechou o gabarito! Se você acertou tudo, são quatro pontos. Comenta sua pontuação e me segue pra revanche." (f1010) | Gabarito: título, 4 linhas com a resposta certa, total 4/4, CTA e follow. | Selo PLACAR FINAL, GABARITO, linhas com ✔, 4/4, chip "ACERTOS POSSÍVEIS", botão amarelo, seta. | Kicker em 2, título em 8, linhas `spring` em 22/29/36/43, total em 66, CTA em 104, follow em 132, rodapé em 152. | GABARITO · 4/4 · ACERTOS POSSÍVEIS · COMENTA SUA PONTUAÇÃO · SEGUE PRA REVANCHE |

## Áudio

- **Narração:** 10 clipes TTS em `public/audio/vo/clips/`, cortados (silêncio), high-pass 85 Hz e
  normalizados; tempos em `src/data/narration.json`. A trilha abaixa 6 dB enquanto a voz fala.
- **Trilha** (128 BPM, Lá menor, 41,5 s): kick 4x4, clap, hats, baixo com sidechain, pads e arpejo;
  bateria para ~0,5 s antes de cada revelação e volta 0,6 s depois; riser para o placar.
- **Efeitos:** `pop` nas alternativas, `tick` na contagem, `buzzer` na revelação, `ding` na resposta
  certa, `stamp` no selo, `riser` + `score` no placar.
- Master normalizado a −14 LUFS / −1,5 dBTP.

## Critérios de aceite

- Gancho legível em 1 s; a regra (1 ponto por acerto) é dita antes da primeira pergunta.
- Cada rodada em 7 s: pergunta falada, 3 s de contagem, resposta falada + selo.
- Placar visível somando 1 → 4 ao longo do vídeo e gabarito completo no fim.
- Alternativas com no máximo 13 caracteres; nada importante acima de 100 px ou abaixo de 1700 px.
- Voz sempre inteligível sobre a trilha (ducking medido, pico ≤ −1 dBTP após normalização).
