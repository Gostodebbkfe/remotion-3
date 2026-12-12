# Produção — Quiz Curiosidade · Por Natureza

Status: **entregue** (v2, com o painel de acertos corrigido).

| Etapa | Estado |
| --- | --- |
| Roteiro (12 perguntas A/B/C) | ✅ |
| Mascote globo (5 expressões) | ✅ gerado + recortado por chroma key |
| Marca (QUIZ / CURIOSIDADE / POR NATUREZA) | ✅ em código (SVG + fontes) |
| Trilha 60 s | ✅ 140 BPM |
| SFX (10) | ✅ |
| Narração (16 falas) | ✅ |
| Mix + master | ✅ −14 LUFS |
| Render H.264 + AAC | ✅ 46 MB · 60,000 s · CRF 22 · 6,2 Mbps |
| Preview no painel | ✅ porta 35829 |

## Números

- **Timeline:** gancho 0–100 · nível 1 100–457 · chamada 457–535 · nível 2 535–1011 · chamada 1011–1089 · nível 3 1089–1684 · final 1684–1800.
- **Pergunta:** 119 frames = 7 de entrada + **90 de cronômetro (3,0 s)** + 22 de revelação.
- **Voz:** 16 clipes; a mais longa (q02) tem 3,14 s para uma janela de 3,13 s (10 ms de sobra no ataque do acerto — inaudível). Só q02, t2, t3 e o final precisaram de `atempo` (1,02× a 1,17×).
- **Alternativas:** a correta acende verde, recebe o ✓ e as outras caem para 34% de opacidade.

## Decisões

- Fundo: laranja → vermelho com raios girando e meio-tom (paleta muda de tom a cada nível).
- Placas brancas com borda dourada e contorno preto, como na referência.
- Cronômetro virou **barra que esvazia** (o número do app de referência não existe) — mais legível em 3 s do que um arco.
- O mascote é desenhado atrás das alternativas: a capa pode encostar na plaqueta, mas nunca cobre letra ou texto.

## Pendências

- Nada bloqueante. Para outra versão: trocar `src/data/quiz.json` e rodar o pipeline (prepare_vo → music → mix → render).
