# Produção — Quiz Curiosidade · Temas Variados (vol. 7)

Status: **entregue** (vídeo 15; 5 perguntas por nível, 15 no total, temas variados).

| Etapa | Estado |
| --- | --- |
| Roteiro (15 perguntas A/B/C, 5/5/5, temas misturados) | ✅ |
| Checagem anti-repetição (`scripts/perguntas.py checar`) | ✅ 15 livres |
| Gancho padrão (VAMOS VER → COMO VOCÊ SE SAI) | ✅ intro 118 frames (4,9 s) |
| Mascote do GIF (5 poses) | ✅ emblema circular |
| Marca (QUIZ / CURIOSIDADE / TEMAS VARIADOS) | ✅ |
| Trilha | ✅ 140 BPM, 71,46 s |
| Narração (19 falas) | ✅ |
| Mix + master | ✅ 71,458 s (loudness −14 LUFS, pico −1,5 dBTP) |
| Render H.264 + AAC | ✅ 51,7 MB · 1080×1920 · **24 fps** · 1715 frames = 71,47 s |
| Leve / embed / poster | ✅ 24,1 MB · 7,2 MB (540×960) · pôster em 8 s |
| Preview no painel | ✅ `check-preview.mjs` sem erros, readyState 4 |
| Commit + push | ✅ |

## Números

- **Formato:** 1080 × 1920 (9:16) a **24 fps** — obrigatório a partir deste vídeo (os vídeos 1–14 ficaram em 30 fps).
- **Timeline (24 fps):** gancho 0–118 · nível 1 118–578 · chamada 578–640 · nível 2 640–1100 · chamada 1100–1162 · nível 3 1162–1622 · final 1622–1715 = **1715 frames = 71,458 s**.
- **Pergunta:** 92 frames = 6 de entrada + **72 de cronômetro (3,0 s)** + 14 de revelação.

- **Voz:** 19 falas; q09 e q13 ficaram 10–20 ms além da janela (o ataque do acerto cobre) — o resto cabe com folga.

## Decisões

- Assuntos misturados (calendário, casa, cores, mundo, geografia, Brasil, corpo, natureza, bichos, ciência, espaço).
- Trocas na checagem: "maior rio do Brasil" e "estado mais populoso" (família "maior do Brasil"), "estrela mais próxima da Terra" (86% do Espaço), "país de origem do sushi" (84% da pizza), "unidade de pressão" (79% da unidade de energia do vol. 5) e "animais com penas" (79% de "animais põe ovo") — entraram região da Bahia, fotossíntese, planeta anão e nitrogênio.
