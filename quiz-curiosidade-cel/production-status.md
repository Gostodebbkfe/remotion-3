# Produção — Quiz Curiosidade · Cel Shading + Low Poly

Status: **entregue** (vídeo 16; 5 perguntas por nível, 15 no total).

| Etapa | Estado |
| --- | --- |
| Roteiro (15 perguntas A/B/C, 5/5/5, temas misturados) | ✅ |
| Checagem anti-repetição (`scripts/perguntas.py checar`) | ✅ 15 inéditas |
| Estilo cel shading + low poly (`src/cel.tsx`) | ✅ |
| Gancho padrão (VAMOS VER → COMO VOCÊ SE SAI) | ✅ intro 118 frames (4,9 s) |
| Mascote do GIF (5 poses) | ✅ emblema creme com contorno de tinta |
| Marca (QUIZ / CURIOSIDADE / CEL SHADING) | ✅ sobre placa navy chanfrada |
| Trilha | ✅ 140 BPM, 71,46 s |
| Narração (19 falas) | ✅ |
| Mix + master | ✅ 71,458 s (loudness −14 LUFS) |
| Render H.264 + AAC | ✅ 21,6 MB · 1080×1920 · **24 fps** · 1715 frames = 71,47 s |
| Leve / embed / poster | ✅ 12,5 MB · 4,4 MB (540×960) · pôster em 8 s |
| Preview no painel | ✅ `check-preview.mjs` sem erros, readyState 4 |
| Commit + push | ✅ |

## Números

- **Formato:** 1080 × 1920 (9:16) a **24 fps** — padrão obrigatório da série desde o vídeo 15.
- **Timeline (24 fps):** gancho 0–118 · nível 1 118–578 · chamada 578–640 · nível 2 640–1100 · chamada 1100–1162 · nível 3 1162–1622 · final 1622–1715 = **1715 frames = 71,458 s**.
- **Pergunta:** 92 frames = 6 de entrada + **72 de cronômetro (3,0 s)** + 14 de revelação.
- **Voz:** 19 falas; q09 e q12 ficaram 10 ms além da janela (o ataque do acerto cobre) — o resto cabe com folga.
- **Áudio do vídeo:** −17,8 dB médio, −2,2 dB de pico.

## Decisões

- **Terceiro estilo deste vídeo**: o conteúdo (15 perguntas) ficou; o visual foi refeito em **cel shading + low poly** — céu em bandas duras com malha de triângulos, cordilheira poligonal, painéis em prisma com bisel de luz/sombra, selos hexagonais, paleta de 3 tons por cor e troca de destaque por nível (ouro → turquesa → roxo).
- Antes foram testados (e descartados pelo usuário): paper cutout e vintage comic.
- Assuntos misturados (casa, língua, bichos, corpo, ciência, mundo, geografia, espaço).
