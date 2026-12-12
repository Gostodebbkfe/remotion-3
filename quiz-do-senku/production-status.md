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
| Render H.264 + AAC | ✅ 67,7 MB · 60,00 s |
| Revisão de frames (stills + contact sheet do mp4) | ✅ 22 frames conferidos |

## Números conferidos

- **Duração:** 1800 frames @ 30 fps = **60,000 s** (sem nenhum frame sobrando).
- **Blocos:** abertura 0–120 · nível 1 120–570 · nível 2 570–1110 · nível 3 1110–1650 · final 1650–1800.
- **Áudio:** 60,000 s, −14 LUFS, verdadeiro pico −1,5 dBFS, voz ~7 dB acima do leito musical.
- **Render:** ~1,3 s por frame neste sandbox (2 núcleos, Chromium `swangle`, concorrência 2) → ~40 min.
- **Entrega:** `video/quiz-do-senku.mp4` — 1080×1920, 30 fps, H.264 CRF 21, AAC 195 kbps, 60,00 s, 67,7 MB.
- **Conferência de áudio:** envelope do mp4 × mix com correlação 0,9999 e deslocamento 0,000 s.
- **Cortes de voz:** as pausas entre perguntas foram medidas (0,48 s a 1,00 s) e usadas como pontos de corte; 12/12 perguntas com fala própria.

## Cronômetro por nível

| Nível | Slot por pergunta | Contagem | Batidas | Janela de resposta |
| --- | --- | --- | --- | --- |
| 1 | 5,0 s | 3,0 s | a cada 1,0 s | 1,13 s |
| 2 | 4,5 s | 2,0 s | a cada 1,0 s | 1,83 s |
| 3 | 3,6 s | 1,5 s | a cada 0,5 s | 1,20 s |

## Pendências

- Nada bloqueante. Se quiser outra versão (outro tema, mais perguntas, voz diferente), basta editar `src/data/quiz.json` e rodar o pipeline de novo.
