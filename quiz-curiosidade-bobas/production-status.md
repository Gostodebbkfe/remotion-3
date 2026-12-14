# Produção — Quiz Curiosidade · Temas Bobos

Status: **em produção** (vídeo 8, v3 — bordão no gancho, recado na virada do nível 1 pro 2, **12 perguntas de 4 s** com 5 no nível 1; 75,5 s).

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

- **Timeline:** gancho 0–236 · nível 1 236–946 · chamada 946–1076 · nível 2 1076–1644 · chamada 1644–1722 · nível 3 1722–2148 · final 2148–2264 = **75,467 s**.
- **Pergunta:** 142 frames = 5 de entrada + **120 de cronômetro (4,0 s)** + 17 de revelação.
- **Voz:** bordão 7,67 s (sem acelerar); recado do nível 2 em 4,14 s (1,09×); chamada do nível 3 em 2,42 s (sem acelerar); final em 3,83 s (sem acelerar). Perguntas entre 1,76 s e 3,05 s para uma janela de 4,07 s — **nenhuma precisou de atempo**.

## Decisões

- **O gancho é o bordão do usuário**, sem o "Você acha que é curioso…" padrão: a bolha segura a provocação e a estrela troca de texto a cada frase da locução.
- **A chamada do nível 2 virou o recado**: cartão "LEMBRE-SE: TEM QUE ERRAR!", selo "ACERTOU MAIS DE UMA?" e bilhete "RECOMECE O VÍDEO!" — sincronizados com a fala (62 e 100 frames depois do início).
- **12 perguntas** (5 no nível 1, 4 no 2, 3 no 3) com **4 s de cronômetro** cada. A duração não foi travada em 60 s (não era pedido): o vídeo fecha em 75,5 s, do tamanho que as 12 perguntas de 4 s pedem.
- Primeira pergunta corrigida: era "quantos **lados**" com resposta 4 (ambíguo: frente/verso são 2); virou "quantas **faces** tem uma nota de dinheiro?" com resposta **2**.
- Perguntas bobas de propósito, com o nível 2 só um degrau acima.
