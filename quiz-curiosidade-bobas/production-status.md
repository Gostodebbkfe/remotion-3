# Produção — Quiz Curiosidade · Temas Bobos

Status: **entregue** (vídeo 8; bordão longo no gancho, 9 perguntas de 4 s, temas bobos; nível 2 ~30% acima do nível 1).

| Etapa | Estado |
| --- | --- |
| Roteiro (9 perguntas A/B/C, temas bobos) | ✅ |
| Checagem anti-repetição (`scripts/perguntas.py checar`) | ✅ 9 livres (2 "parecidas" só por padrão de frase) |
| Bordão no gancho (4 batidas da estrela) | ✅ intro própria, 268 frames |
| Mascote do GIF (5 poses) | ✅ emblema circular |
| Marca (QUIZ / CURIOSIDADE / TEMAS BOBOS) | ✅ |
| Trilha 60 s | ✅ 140 BPM |
| Narração (13 falas) | ✅ intro 7,70 s |
| Mix + master | ✅ 60,000 s |
| Render H.264 + AAC | ✅ 49,4 MB · 60,000 s · CRF 22 · 6,6 Mbps |
| Preview no painel | ✅ porta 35829 (embed 540×960, 6,6 MB) |

## Números

- **Timeline:** gancho 0–268 · nível 1 268–688 · chamada 688–766 · nível 2 766–1186 · chamada 1186–1264 · nível 3 1264–1684 · final 1684–1800.
- **Pergunta:** 140 frames = 5 de entrada + **120 de cronômetro (4,0 s)** + 15 de revelação.
- **Voz:** intro 7,70 s (bordão inteiro, sem acelerar); perguntas de 1,95 s a 3,18 s para uma janela de 4,07 s até a revelação — nenhuma pergunta precisou de `atempo`.
- **Chamadas:** t2 acelerado 1,17×; t3 1,14×; final 1,02×.

## Decisões

- O gancho é o **bordão do usuário**, sem o "Você acha que é curioso…" padrão: a bolha segura a provocação e a estrela troca de texto a cada frase da locução.
- 9 perguntas (3/3/3) em vez de 12, porque cada pergunta dura 4 s — assim o cronômetro fica maior sem estourar os 60 s.
- Perguntas bobas de propósito (semáforo, meia hora, lados da nota), com o nível 2 só um degrau acima.
