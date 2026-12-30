# Produção — Quiz Curiosidade · Papel Recortado

Status: **entregue** (vídeo 16; 5 perguntas por nível, 15 no total, estilo paper cutout).

| Etapa | Estado |
| --- | --- |
| Roteiro (15 perguntas A/B/C, 5/5/5, temas misturados) | ✅ |
| Checagem anti-repetição (`scripts/perguntas.py checar`) | ✅ 15 livres (3 livres + 4 parecidas aceitas + 8 novas) |
| Gancho padrão (VAMOS VER → COMO VOCÊ SE SAI) | ✅ intro 118 frames (4,9 s) |
| Mascote do GIF (5 poses) | ✅ emblema circular |
| Marca (QUIZ / CURIOSIDADE / TEMAS VARIADOS) | ✅ |
| Trilha | ✅ 140 BPM, 71,46 s |
| Narração (19 falas) | ✅ |
| Mix + master | ✅ 71,458 s (loudness −14 LUFS, pico −1,5 dBTP) |
| Estilo paper cutout (`src/paper.tsx`, grão de fibra, folhas empilhadas) | ✅ |
| Render H.264 + AAC | ✅ 19,3 MB · 1080×1920 · **24 fps** · 1715 frames = 71,47 s |
| Leve / embed / poster | ✅ 11,3 MB · 3,9 MB (540×960) · pôster em 8 s |
| Preview no painel | ✅ `check-preview.mjs` sem erros, readyState 4 |
| Commit + push | ✅ |

## Números

- **Formato:** 1080 × 1920 (9:16) a **24 fps** — obrigatório a partir deste vídeo (os vídeos 1–14 ficaram em 30 fps).
- **Timeline (24 fps):** gancho 0–118 · nível 1 118–578 · chamada 578–640 · nível 2 640–1100 · chamada 1100–1162 · nível 3 1162–1622 · final 1622–1715 = **1715 frames = 71,458 s**.
- **Pergunta:** 92 frames = 6 de entrada + **72 de cronômetro (3,0 s)** + 14 de revelação.

- **Voz:** 19 falas; q09 e q12 ficaram 10 ms além da janela (o ataque do acerto cobre) — o resto cabe com folga.

## Decisões

- Assuntos misturados (casa, língua, bichos, corpo, ciência, mundo, geografia, espaço).
- **Estilo novo**: paper cutout — tudo é folha de papel recortada à mão (`cutRect`), com segunda folha deslocada, sombra projetada, grão de fibra em `soft-light` e fitas washi. Tinta marrom em vez de preto.
- Trocas na checagem: "cor do céu", "dias da semana", "capital da Argentina", "maior país da América do Sul", "maior órgão", "primeiro homem na Lua", "rei da selva", "moeda do Japão", "quantos ossos", "Dom Casmurro", "planeta vermelho", "letras de CASA", "minutos de um dia", "osso mais longo", "insetos", "formato de bota", "cores da bandeira", "horas na semana", "semáforo" e "bebida de uva" — todas repetidas ou parecidas demais com vídeos anteriores. Entraram fusos horários, íris, evaporação, ultrassom, Everest, Newton, Siriús, Sena, vogais, camaleão, morcego e continente.
