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
| Render H.264 + AAC | ✅ 68,5 MB · 60,00 s |
| Revisão de frames (stills + contact sheet do mp4) | ✅ 22 frames conferidos |

## Números conferidos

- **Duração:** 1800 frames @ 30 fps = **60,000 s** (sem nenhum frame sobrando).
- **Cronômetro:** 3,0 s para as 12 perguntas (90 frames), com 22 frames de resposta na tela.
- **Blocos:** abertura 0–96 · nível 1 96–453 · chamada 453–531 · nível 2 531–1007 · chamada 1007–1085 · nível 3 1085–1680 · final 1680–1800.
- **Áudio:** 60,000 s, −14 LUFS, verdadeiro pico −1,5 dBFS, voz ~7 dB acima do leito musical.
- **Render:** ~1,3 s por frame neste sandbox (2 núcleos, Chromium `swangle`, concorrência 2) → ~40 min.
- **Entrega:** `video/quiz-do-senku.mp4` — 1080×1920, 30 fps, H.264 CRF 21, AAC 195 kbps, 60,00 s, 68,5 MB.
- **Conferência de áudio:** envelope do mp4 × mix com correlação 1,0000 e deslocamento 0,000 s.
- **Cortes de voz:** as pausas entre perguntas foram medidas (0,48 s a 1,00 s) e usadas como pontos de corte; 12/12 perguntas com fala própria + 2 chamadas de nível.

## Cronômetro por nível

| Nível | Slot por pergunta | Contagem | Batidas | Janela de resposta |
| --- | --- | --- | --- | --- |
| 1 | 3,97 s (119f) | 3,0 s | a cada 1,0 s | 0,73 s |
| 2 | 3,97 s (119f) | 3,0 s | a cada 1,0 s | 0,73 s |
| 3 | 3,97 s (119f) | 3,0 s | a cada 1,0 s | 0,73 s |

Chamadas de nível: 2,6 s cada (78 frames), com fala própria acelerada 1,17× para caber.

## Pendências

- Nada bloqueante. Se quiser outra versão (outro tema, mais perguntas, voz diferente), basta editar `src/data/quiz.json` e rodar o pipeline de novo.
