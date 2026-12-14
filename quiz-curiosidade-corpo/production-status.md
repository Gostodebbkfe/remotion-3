# Produção — Quiz Curiosidade · Corpo Humano

Status: **entregue** (corpo humano; nível 2 apenas ~30% acima do nível 1).

| Etapa | Estado |
| --- | --- |
| Roteiro (12 perguntas A/B/C) | ✅ |
| Mascote do GIF (5 poses) | ✅ extraído do GIF e recortado em emblema circular |
| Marca (QUIZ / CURIOSIDADE / CORPO HUMANO) | ✅ em código (SVG + fontes) |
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

## Atualização v4 (gancho novo)

- Gancho trocado para **"Você acha que é curioso o suficiente? Então vamos ver como você se sai em um QUIZ"** (VO novo, 4,7 s).
- Para caber nos 60 s sem mexer nos 3 s por pergunta: intro 100 → **148 frames** e revelação 22 → **18 frames** (pergunta 119 → 115). Total segue 1800 frames.
- Estrela do gancho passou a ter dois beats: **VAMOS VER!** (frame 72) e **COMO VOCÊ SE SAI?** (frame 96), acompanhando a fala.

## Atualização v3

- Mascote trocado pelo do GIF enviado (`think`, `shout`, `shock`, `wink`, `laugh`), apresentado como emblema circular com anel dourado.
- Perguntas: nível 1 é o piso; nível 2 ~30% mais difícil (dentes, número de ossos, "o que não é osso"); nível 3 passo curto (insulina, câmaras do coração).
- Faixa da marca: **ESPAÇO**; gancho: "Você acha que é curioso o suficiente? Então vamos ver como você se sai em um quiz!".
- Tentativa descartada: keying por silhueta (o anel dourado e o globo são peças separadas do traço, o recorte comia o filete). O emblema circular preservou a arte original 1:1.

## Download

O preview é uma página HTML estática (sem bundle JS) com o `<video>` nativo da cópia 540×960 (~6 MB), que dá o menu do botão direito com "Salvar vídeo como…". O CSS vai **embutido no HTML** e o servidor responde com `cache-control: no-store` — cache antigo de CSS já fez o vídeo aparecer no tamanho natural, cortado. Downloads: 48 MB (original) e 23 MB (leve), como anexo. Rotas: `/video/*` inline e `/download/*` como anexo. Tentativa descartada: `<video>` com o arquivo de 48 MB no palco — travava carregando dentro do iframe.

## Ajuste de layout (v1 deste vídeo)

- Alternativa longa ("PRÓXIMA CENTAURI", "TEMPERATURA") estourava a plaqueta na revelação, porque o √ entrava no flex e comia 60 px do texto.
- Correção: o √ passou para **dentro do círculo da letra** e a largura útil ficou fixa em 336 px.

## Regra de perguntas (aplicada aqui)

O vídeo foi regravado depois de a regra "nunca repetir pergunta de vídeo anterior" entrar em vigor:
saíram "quantos dedos tem uma mão", "maior órgão do corpo" (as duas já usadas em vídeos anteriores) e
"quantos ossos tem o corpo humano" (mesmo fato do v1, com outra roupa). Entraram cérebro, costelas, bile.
Registro completo em `../perguntas-usadas.md`.
