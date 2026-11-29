# Storyboard — Como o motor boxer funciona (10 s · 1080×1920)

![prancha do storyboard](storyboard.png)

**Formato:** vertical (Shorts/Reels) · 1080×1920 · 30 fps · 300 frames · pt-BR
**Tema central:** os pistões ficam **deitados e opostos dois a dois**; cada par tem o **seu próprio
pino de manivela**; eles **alternam** (um sobe quando o outro desce) — daí o motor ser **baixo,
curto e com pouca vibração**.
**Público:** leigos curiosos; tom didático, sem fórmula.

## Ficha técnica

| Item | Valor |
| --- | --- |
| Roteiro | 5 falas curtas, 7,78 s de fala, 10 s de vídeo |
| Narração | voz pt-BR, pausas internas encurtadas para caber no tempo |
| Visual | diorama 3D low-poly (virabrequim, bielas, pistões, cilindros), câmera em órbita, badges e legendas palavra a palavra |
| Áudio | voz + efeitos sintetizados + trilha discreta com ducking (−14 LUFS no final) |

## Roteiro e divisão da tela

| # | Tempo | Fala (narração) | Texto na tela (legenda) | Badge | O que acontece no 3D |
| --- | --- | --- | --- | --- | --- |
| 1 | 0,00 – 2,00 s | "No boxer, os pistões deitam." | `No boxer, os pistões deitam.` | ℹ **PISTÕES DEITADOS** | Plano geral do motor montando em sequência: carter → dois bancos → 4 pistões. O virabrequim gira devagar. Câmera dá um dolly-in. |
| 2 | 2,00 – 3,97 s | "Dois a dois, frente a frente." | `Dois a dois, frente a frente.` | ? **180° ENTRE OS BANCOS** | A câmera sobe para o ângulo de 3/4 e mostra os dois bancos se afastando em V raso de 180°; pistões 1/3 à esquerda, 2/4 à direita. Rótulos **BANCO A** e **BANCO B**. |
| 3 | 3,97 – 5,77 s | "Cada par divide um pino." | `Cada par divide um pino.` | ✔ **UM PINO POR PAR** | Fecha no virabrequim: os pinos de manivela aparecem; bielas ligam cada par de pistões ao seu pino. Brilho/pulso no pino (rótulos **PINOS** e **BIELAS**). |
| 4 | 5,77 – 7,87 s | "Um sobe enquanto o outro desce." | `Um sobe enquanto o outro desce.` | ℹ **ALTERNADOS** / *1 e 4 sobem · 2 e 3 descem* | A câmera orbita; a combustão "acende" (flash quente) no par que está no ponto alto enquanto o outro par desce. Movimento bem legível: pistões em oposição de fase. |
| 5 | 7,87 – 10,00 s | "Baixo, curto e sem vibração." | `Baixo, curto e sem vibração.` | ✔ **BAIXO E CURTO** | Afasta para o plano-herói do motor completo; aparecem a cota de **CURSO** e a etiqueta **4 EM LINHA CURTA**; fade final. |

## Storyboard desenhado (quadro a quadro)

![storyboard](storyboard.png)

*(5 painéis com um frame real renderizado de cada cena + fala, duração e badge)*

## Direção de arte

- **Paleta:** cinza-aço e grafite para o bloco; laranja/âmbar para a câmara de combustão; azul
  elétrico para o eixo/bielas em destaque; verde só para o "✔ resolvido", amarelo para atenção.
- **Câmera:** órbitas curtas e dollys; nada de cortes secos dentro da cena — o "flash de corte"
  entre cenas dá o ritmo.
- **Legibilidade:** zona segura vertical (badges a partir de 262 px, legendas a partir de 1300 px);
  todo assunto principal fica na faixa central, verificado por projeção antes de renderizar.
- **Erro comum a evitar:** não mostrar os pistões "de pé" (motor em linha); o diferencial do boxer
  é o par deitado e oposto — é isso que a cena 2 e a cena 4 provam.

## Fatos conferidos (para a legenda/badge)

- Boxer = motor de cilindros opostos, um par por pino de manivela; bancos a 180° um do outro.
- Em um flat-four boxer, 1 e 3 ficam de um lado; 2 e 4 do outro; a ordem de ignição costuma ser
  1-3-2-4, com os pistões opostos se movendo em sentidos contrários (um sobe, o outro desce).
- Vantagens: altura reduzida, curso curto e forças alternadas que se cancelam → menos vibração.
  (É a arquitetura clássica da Subaru e dos antigos VW/Porsche a ar.)

## Ordem de produção

1. ~~roteiro + storyboard~~ (este documento) → **sua confirmação**
2. cenas 3D + narração + áudio → render 300 frames
3. MP4 final com loudness de plataforma + verificação visual
