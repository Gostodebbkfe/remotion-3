# Produção — Quiz Curiosidade · Temas Variados (vol. 7)

Status: **entregue** (vídeo 15; 5 perguntas por nível, 15 no total, temas variados).

| Etapa | Estado |
| --- | --- |
| Roteiro (15 perguntas A/B/C, 5/5/5, temas misturados) | ✅ |
| Checagem anti-repetição (`scripts/perguntas.py checar`) | ✅ 15 livres |
| Gancho padrão (VAMOS VER → COMO VOCÊ SE SAI) | ✅ intro 148 frames |
| Mascote do GIF (5 poses) | ✅ emblema circular |
| Marca (QUIZ / CURIOSIDADE / TEMAS VARIADOS) | ✅ |
| Trilha | ✅ 140 BPM, 71,5 s |
| Narração (19 falas) | ✅ |
| Mix + master | ✅ 71,500 s |
| Render H.264 + AAC | ✅ 59,8 MB · 71,500 s · 1080×1920 · 30 fps |
| Leve / embed / poster | ✅ 28,4 MB · 8,1 MB (540×960) · pôster em 8 s |
| Preview no painel | ✅ `check-preview.mjs` sem erros, readyState 4 |
| Commit + push | ✅ |

## Números

- **Timeline:** gancho 0–148 · nível 1 148–723 · chamada 723–801 · nível 2 801–1376 · chamada 1376–1454 · nível 3 1454–2029 · final 2029–2145 = **71,500 s**.
- **Pergunta:** 115 frames = 7 de entrada + **90 de cronômetro (3,0 s)** + 18 de revelação.
- **Voz:** 19 falas; q09 e q13 ficaram 10–20 ms além da janela (o ataque do acerto cobre) — o resto cabe com folga.

## Decisões

- Assuntos misturados (calendário, casa, cores, mundo, geografia, Brasil, corpo, natureza, bichos, ciência, espaço).
- Trocas na checagem: "maior rio do Brasil" e "estado mais populoso" (família "maior do Brasil"), "estrela mais próxima da Terra" (86% do Espaço), "país de origem do sushi" (84% da pizza), "unidade de pressão" (79% da unidade de energia do vol. 5) e "animais com penas" (79% de "animais põe ovo") — entraram região da Bahia, fotossíntese, planeta anão e nitrogênio.
