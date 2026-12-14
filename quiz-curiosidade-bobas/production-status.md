# Produção — Quiz Curiosidade · Temas Bobos

Status: **em produção** (vídeo 8, v2 — bordão no gancho, recado na virada do nível 1 pro 2, **12 perguntas** com 5 no nível 1).

| Etapa | Estado |
| --- | --- |
| Roteiro (12 perguntas A/B/C, 5/4/3, temas bobos) | ✅ |
| Primeira pergunta revisada (faces da nota = 2) | ✅ |
| Checagem anti-repetição (`scripts/perguntas.py checar --exceto`) | ✅ 12 livres |
| Bordão no gancho (4 batidas da estrela) | ✅ intro própria, 236 frames |
| Chamada N1→N2 com o recado | ✅ 130 frames, texto na tela + locução própria |
| Mascote do GIF (5 poses) | ✅ emblema circular |
| Trilha 60 s | ✅ 140 BPM |
| Narração (16 falas) | ✅ bordão 7,67 s · recado 4,14 s |
| Mix + master | ✅ 60,000 s |
| Render H.264 + AAC | ⏳ |
| Preview no painel | ⏳ |

## Números

- **Timeline:** gancho 0–236 · nível 1 236–761 · chamada 761–891 · nível 2 891–1311 · chamada 1311–1381 · nível 3 1381–1696 · final 1696–1800.
- **Pergunta:** 105 frames = 4 de entrada + **88 de cronômetro (2,93 s)** + 13 de revelação.
- **Voz:** bordão 7,67 s (sem acelerar, 1,00×); recado do nível 2 em 4,14 s (1,09×); chamada do nível 3 em 2,14 s (1,29×, é a fala curta padrão); final 3,30 s (1,14×). Perguntas entre 1,76 s e 2,97 s para uma janela de 2,97 s até a revelação — nenhuma passou (q11 no limite, 1,03×).

## Decisões

- **O gancho é o bordão do usuário**, sem o "Você acha que é curioso…" padrão: a bolha segura a provocação e a estrela troca de texto a cada frase da locução.
- **A chamada do nível 2 virou o recado**: cartão "LEMBRE-SE: TEM QUE ERRAR!", selo "ACERTOU MAIS DE UMA?" e bilhete "RECOMECE O VÍDEO!" — sincronizados com a fala (62 e 100 frames depois do início).
- **12 perguntas** (5 no nível 1, 4 no 2, 3 no 3). Com o bordão de 7,7 s e o recado de 4,3 s dentro dos 60 s, o cronômetro de cada pergunta cai para 2,93 s — o de 4 s só caberia com 9 perguntas.
- Primeira pergunta corrigida: era "quantos **lados**" com resposta 4 (ambíguo: frente/verso são 2); virou "quantas **faces** tem uma nota de dinheiro?" com resposta **2**.
- Perguntas bobas de propósito, com o nível 2 só um degrau acima.
