# Produção — Quiz Curiosidade · Vintage Comic

Status: **entregue** (vídeo 16; 5 perguntas por nível, 15 no total, estilo revista antiga).

| Etapa | Estado |
| --- | --- |
| Roteiro (15 perguntas A/B/C, 5/5/5, temas misturados) | ✅ |
| Checagem anti-repetição (`scripts/perguntas.py checar`) | ✅ 15 inéditas (3 livres + 4 parecidas aceitas + 8 novas) |
| Estilo vintage comic (`src/comic.tsx`: meio-tom Ben-Day, tinta grossa, grão de jornal) | ✅ |
| Gancho padrão (VAMOS VER → COMO VOCÊ SE SAI) | ✅ intro 118 frames (4,9 s) |
| Mascote do GIF (5 poses) | ✅ emblema creme com contorno de tinta |
| Marca (QUIZ / CURIOSIDADE / VINTAGE COMIC) | ✅ |
| Trilha | ✅ 140 BPM, 71,46 s |
| Narração (19 falas) | ✅ |
| Mix + master | ✅ 71,458 s (loudness −14 LUFS, pico −1,5 dBTP) |
| Render H.264 + AAC | ✅ 31,4 MB · 1080×1920 · **24 fps** · 1715 frames = 71,47 s |
| Leve / embed / poster | ✅ 17,3 MB · 6,6 MB (540×960) · pôster em 8 s |
| Preview no painel | ✅ `check-preview.mjs` sem erros, readyState 4 |
| Commit + push | ✅ |

## Números

- **Formato:** 1080 × 1920 (9:16) a **24 fps** — padrão obrigatório da série desde o vídeo 15.
- **Timeline (24 fps):** gancho 0–118 · nível 1 118–578 · chamada 578–640 · nível 2 640–1100 · chamada 1100–1162 · nível 3 1162–1622 · final 1622–1715 = **1715 frames = 71,458 s**.
- **Pergunta:** 92 frames = 6 de entrada + **72 de cronômetro (3,0 s)** + 14 de revelação.
- **Voz:** 19 falas; q09 e q12 ficaram 10 ms além da janela (o ataque do acerto cobre) — o resto cabe com folga.
- **Áudio do vídeo:** −17,8 dB médio, −2,2 dB de pico.

## Decisões

- Assuntos misturados (casa, língua, bichos, corpo, ciência, mundo, geografia, espaço) — os mesmos 15 do primeiro corte deste vídeo, que foi aprovado no conteúdo.
- **Estilo trocado a pedido**: o paper cutout do primeiro corte foi descartado e refeito em **vintage comic** — fundo de papel-jornal com grão, bloco de cor chapada por nível (vermelho → verde-água → azul empoeirado), meio-tom Ben-Day em todas as peças, bordas de tinta de 6–9 px, sombra dura sem blur, linhas de velocidade e moldura de painel.
- A paleta antiga (laranja/vermelho de app) saiu de cena: agora tudo é creme, vermelho gasto, mostarda, verde-água e azul empoeirado, com tinta `#171310`.
- Trocas na checagem: "cor do céu", "dias da semana", "capital da Argentina", "maior país da América do Sul", "maior órgão", "primeiro homem na Lua", "rei da selva", "moeda do Japão", "quantos ossos", "Dom Casmurro", "planeta vermelho", "letras de CASA", "minutos de um dia", "osso mais longo", "insetos", "formato de bota", "cores da bandeira", "horas na semana", "semáforo" e "bebida de uva" — todas repetidas ou parecidas demais com vídeos anteriores. Entraram fusos horários, íris, evaporação, ultrassom, Everest, Newton, Sírius, Sena, vogais, camaleão, morcego e continente.
