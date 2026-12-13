# Roteiro — Quiz Curiosidade · Espaço (60 s)

Voz: masculina, jovem, confiante e provocadora, pt-BR. A narração lê a pergunta; a alternativa correta acende em verde (com √ no círculo da letra) junto com o som de acerto.

## Gancho — 0 a 4,9 s

- Flash + marca "QUIZ CURIOSIDADE" entra na pancada.
- Bolha de fala: "**VOCÊ ACHA QUE É CURIOSO O SUFICIENTE?**".
- Em "Então vamos ver" estoura a estrela **VAMOS VER!**; em "como você se sai" ela troca para **COMO VOCÊ SE SAI?**.
- **VO:** "Você acha que é curioso o suficiente? Então vamos ver como você se sai em um quiz!"

## Nível 1 — 4,9 a 16,4 s · aquece · 3 s por pergunta

| # | Categoria | Pergunta | Alternativas | Certa | VO |
| --- | --- | --- | --- | --- | --- |
| 01 | ESPAÇO | QUAL É O NOME DO NOSSO PLANETA? | MARTE · TERRA · LUA | **B** | "Qual é o nome do nosso planeta?" |
| 02 | ESPAÇO | O QUE A GENTE VÊ NO CÉU DE DIA? | O SOL · A LUA · AS ESTRELAS | **A** | "O que a gente vê no céu de dia?" |
| 03 | ESPAÇO | QUAL É O SATÉLITE NATURAL DA TERRA? | MARTE · O SOL · A LUA | **C** | "Qual é o satélite natural da Terra?" |

## Chamada do nível 2 — 16,4 a 19,0 s

Pílula **NÍVEL 2**, placa "**ESTÁ PREPARADO PRO NÍVEL 2?**", selo "**ENTÃO VAMOS LÁ!**".
**VO:** "Está preparado pro nível dois? Então vamos lá!"

## Nível 2 — 19,0 a 34,4 s · entram as pegadinhas

| # | Categoria | Pergunta | Alternativas | Certa | VO |
| --- | --- | --- | --- | --- | --- |
| 04 | SISTEMA SOLAR | QUANTOS PLANETAS TEM O SISTEMA SOLAR? | 7 · 8 · 9 | **B** | "Quantos planetas tem o sistema solar?" |
| 05 | ESPAÇO | QUAL PLANETA É CONHECIDO COMO PLANETA VERMELHO? | MARTE · VÊNUS · JÚPITER | **A** | "Qual planeta é conhecido como planeta vermelho?" |
| 06 | SISTEMA SOLAR | QUAL É O MAIOR PLANETA DO SISTEMA SOLAR? | SATURNO · TERRA · JÚPITER | **C** | "Qual é o maior planeta do sistema solar?" |
| 07 | SISTEMA SOLAR | QUAL É O PLANETA MAIS QUENTE DO SISTEMA SOLAR? | MERCÚRIO · VÊNUS · MARTE | **B** | "Qual é o planeta mais quente do sistema solar?" |

## Chamada do nível 3 — 34,4 a 37,0 s

**NÍVEL 3** / "**ESTÁ PREPARADO PRO NÍVEL 3?**" / "**ENTÃO VAMOS LÁ!**".
**VO:** "Está preparado pro nível três? Então vamos lá!"

## Nível 3 — 37,0 a 56,1 s · degrau

| # | Categoria | Pergunta | Alternativas | Certa | VO |
| --- | --- | --- | --- | --- | --- |
| 08 | ASTRONOMIA | QUANTO TEMPO A LUZ DO SOL LEVA PRA CHEGAR NA TERRA? | 8 SEGUNDOS · 8 HORAS · 8 MINUTOS | **C** | "Quanto tempo a luz do Sol leva pra chegar na Terra?" |
| 09 | ASTRONOMIA | QUAL É A ESTRELA MAIS PRÓXIMA DO SOL? | SÍRIUS · PRÓXIMA CENTAURI · POLARIS | **B** | "Qual é a estrela mais próxima do Sol?" |
| 10 | SISTEMA SOLAR | QUAL PLANETA GIRA DEITADO? | URANO · NETUNO · SATURNO | **A** | "Qual planeta gira deitado?" |
| 11 | ASTRONOMIA | UM ANO-LUZ MEDE O QUÊ? | TEMPO · DISTÂNCIA · TEMPERATURA | **B** | "Um ano-luz mede o quê?" |
| 12 | SISTEMA SOLAR | QUAL É O PLANETA MAIS FRIO DO SISTEMA SOLAR? | URANO · SATURNO · NETUNO | **C** | "Qual é o planeta mais frio do sistema solar?" |

Cada pergunta: 7 frames de entrada, **90 frames (3 s) de cronômetro** em barra e **18 frames de revelação**.

## Final — 56,1 a 60 s

Troféu, confete, pílulas **12/12** e **JOGAR NOVAMENTE**, placa "**COMENTA SUA PONTUAÇÃO E SEGUE PRA REVANCHE!**".
**VO:** "Acha que ganhou? Comenta sua pontuação e segue pra revanche!"

## Áudio

- VO em 16 clipes (`public/audio/vo/clips`), normalizado a −18 dB RMS.
- Trilha sintetizada (`scripts/music.py`) com ducking sob a voz (`scripts/mix.py`).
- Efeitos: whoosh, tick por segundo, acerto/erro, sino de nível, fanfarra.

## Nota de layout

Alternativas usam fonte auto-ajustada por `canvas.measureText` (largura útil de 336 px). O √ da revelação fica **dentro do círculo da letra** justamente para não roubar largura do texto — com "PRÓXIMA CENTAURI" e "TEMPERATURA" o √ ao lado estourava a plaqueta.
