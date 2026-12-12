# Status de produção — Quiz do Senku

| Etapa | Estado |
| --- | --- |
| Arte do personagem (5 expressões, recorte com alpha) | ✅ |
| Timeline 1800 frames = 60,000 s | ✅ |
| HUD (logo, pílulas, cartão, cronômetro, selo, bolinhas, trilha de níveis) | ✅ |
| Abertura, transições de nível, final | ✅ |
| Trilha 140 BPM (60 s) + 10 efeitos | ✅ |
| Narração (14 falas, cortadas por pergunta) | ✅ |
| Mix + ducking + masterização | ✅ |
| Render H.264 + AAC | ✅ 57 MB · 60,00 s · CRF 22 (v3: perguntas bobas 1–9, degrau na 10–12) |
| Revisão de frames (stills + contact sheet do mp4) | ✅ 22 frames conferidos |

## Números conferidos

- **Duração:** 1800 frames @ 30 fps = **60,000 s** (sem nenhum frame sobrando).
- **Cronômetro:** 3,0 s para as 12 perguntas (90 frames), com 22 frames de resposta na tela.
- **Blocos:** gancho 0–126 · nível 1 126–477 · chamada 477–555 · nível 2 555–1023 · chamada 1023–1101 · nível 3 1101–1686 · final 1686–1800.
- **Áudio:** 60,000 s, −14 LUFS, verdadeiro pico −1,5 dBFS, voz ~7 dB acima do leito musical.
- **Render:** ~1,3 s por frame neste sandbox (2 núcleos, Chromium `swangle`, concorrência 2) → ~40 min.
- **Entrega:** `video/quiz-do-senku-2.mp4` — 1080×1920, 30 fps, H.264 CRF 22 (7,7 Mbps), AAC 195 kbps, 60,000 s, 57 MB.
- **Gancho:** voz de 3,76 s; o selo "VAMOS VER!" dispara no frame 94 e a fala entra no 96 (2 frames de antecedência).
- **Conferência de áudio:** envelope do mp4 × mix com correlação 1,0000 e deslocamento 0,000 s.
- **Cortes de voz:** as pausas entre perguntas foram medidas (0,48 s a 1,00 s) e usadas como pontos de corte; 12/12 perguntas com fala própria + 2 chamadas de nível.

## Cronômetro por nível

| Nível | Slot por pergunta | Contagem | Batidas | Janela de resposta |
| --- | --- | --- | --- | --- |
| 1 | 3,9 s (117f) | 3,0 s | a cada 1,0 s | 0,67 s |
| 2 | 3,9 s (117f) | 3,0 s | a cada 1,0 s | 0,67 s |
| 3 | 3,9 s (117f) | 3,0 s | a cada 1,0 s | 0,67 s |

Chamadas de nível: 2,6 s cada (78 frames), com fala própria acelerada 1,17× para caber.

## Pendências

- Nada bloqueante. Se quiser outra versão (outro tema, mais perguntas, voz diferente), basta editar `src/data/quiz.json` e rodar o pipeline de novo.

- **Ajuste do vol. 2:** a quebra de linha do cartão e o tamanho da resposta passaram a ser medidos com `canvas.measureText` (largura real do Archivo Black). As perguntas deste volume são mais longas que as do vol. 1 e, com a estimativa antiga por número de caracteres, duas delas estouravam o cartão.
