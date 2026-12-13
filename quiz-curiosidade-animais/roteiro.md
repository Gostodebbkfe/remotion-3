# Roteiro — Quiz Curiosidade · Mundo Animal (60 s)

Voz: masculina, jovem, confiante e provocadora, pt-BR. A narração lê a pergunta; a alternativa correta acende em verde junto com o som de acerto. Os efeitos marcam cada batida do cronômetro.

## Gancho — 0 a 4,9 s

- Flash + marca "QUIZ CURIOSIDADE" entra na pancada (lâmpada, átomo e livro).
- Bolha de fala: "**VOCÊ ACHA QUE É CURIOSO O SUFICIENTE?**", com o mascote entrando pela esquerda.
- Em "Então vamos ver" estoura a estrela **VAMOS VER!**; em "como você se sai" ela troca para **COMO VOCÊ SE SAI?**.
- **VO:** "Você acha que é curioso o suficiente? Então vamos ver como você se sai em um quiz!"

## Nível 1 — 4,9 a 16,4 s · 3 s por pergunta · fundo laranja

| # | Categoria | Pergunta | Alternativas | Certa | VO |
| --- | --- | --- | --- | --- | --- |
| 01 | ANIMAIS | QUAL ANIMAL FAZ AU AU? | GATO · CACHORRO · VACA | **B** | "Qual animal faz au au?" |
| 02 | MAMÍFEROS | QUANTAS PATAS TEM UM CACHORRO? | 2 · 4 · 6 | **B** | "Quantas patas tem um cachorro?" |
| 03 | AVES | QUAL DESTES ANIMAIS PÕE OVO? | GALINHA · CACHORRO · GATO | **A** | "Qual destes animais põe ovo?" |

## Chamada do nível 2 — 16,4 a 19,0 s

Tela cheia sobre explosão vermelha: pílula **NÍVEL 2**, placa "**ESTÁ PREPARADO PRO NÍVEL 2?**",
selo dourado "**ENTÃO VAMOS LÁ!**", burst atrás do mascote e varredura de luz.
**VO:** "Está preparado pro nível dois? Então vamos lá!"

## Nível 2 — 19,0 a 34,4 s · 3 s por pergunta

| # | Categoria | Pergunta | Alternativas | Certa | VO |
| --- | --- | --- | --- | --- | --- |
| 04 | OCEANO | QUAL ANIMAL VIVE NA ÁGUA? | LEÃO · PEIXE · MACACO | **B** | "Qual animal vive na água?" |
| 05 | INSETOS | QUANTAS PATAS TEM UMA FORMIGA? | 4 · 6 · 8 | **B** | "Quantas patas tem uma formiga?" |
| 06 | ANIMAIS | QUAL É O ANIMAL MAIS ALTO DO MUNDO? | ELEFANTE · GIRAFA · CAVALO | **B** | "Qual é o animal mais alto do mundo?" |
| 07 | MAMÍFEROS | O MORCEGO É UM... | PÁSSARO · MAMÍFERO · RÉPTIL | **B** | "O morcego é um pássaro, um mamífero ou um réptil?" |

## Chamada do nível 3 — 34,4 a 37,0 s

Mesma tela, em vermelho profundo: **NÍVEL 3** / "**ESTÁ PREPARADO PRO NÍVEL 3?**" / "**ENTÃO VAMOS LÁ!**".
**VO:** "Está preparado pro nível três? Então vamos lá!"

## Nível 3 — 37,0 a 56,1 s · 3 s por pergunta

| # | Categoria | Pergunta | Alternativas | Certa | VO |
| --- | --- | --- | --- | --- | --- |
| 08 | OCEANO | QUANTOS CORAÇÕES TEM UM POLVO? | 1 · 3 · 5 | **B** | "Quantos corações tem um polvo?" |
| 09 | INSETOS | QUAL INSETO PRODUZ MEL? | ABELHA · FORMIGA · MOSCA | **A** | "Qual inseto produz mel?" |
| 10 | AVES | QUAL É A MAIOR AVE DO MUNDO? | AVESTRUZ · ÁGUIA · CONDOR | **A** | "Qual é a maior ave do mundo?" |
| 11 | MAMÍFEROS | QUAL DESTES MAMÍFEROS BOTA OVO? | BALEIA · ORNITORRINCO · MORCEGO | **B** | "Qual destes mamíferos bota ovo?" |
| 12 | ANIMAIS | QUAL ANIMAL DORME DE PÉ? | CAVALO · GATO · COELHO | **A** | "Qual animal dorme de pé?" |

Cada pergunta: 7 frames de entrada do cartão, **90 frames (3 s) de cronômetro** em barra (o mascote pensa; no último segundo entra em pânico, o relógio pulsa) e **18 frames de revelação** — a alternativa certa fica verde com √, as outras apagam, o mascote comemora e os acertos sobem.

## Final — 56,1 a 60 s

Troféu, confete, marca, pílulas **12/12** e **JOGAR NOVAMENTE**, placa "**COMENTA SUA PONTUAÇÃO E SEGUE PRA REVANCHE!**".
**VO:** "Acha que ganhou? Comenta sua pontuação e segue pra revanche!"

## Áudio

- VO em 16 clipes (`public/audio/vo/clips`), normalizado a −18 dB RMS com compressão suave e corte de graves.
- Trilha de tensão/energia gerada por síntese (`scripts/music.py`), ducking sob a voz no `scripts/mix.py`.
- Efeitos: whoosh de entrada, tick por segundo, acerto/erro, sino de nível, fanfarra no final.
