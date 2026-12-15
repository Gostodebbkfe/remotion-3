# Machu Picchu — roteiro v8 · "A jornada de uma pedra"

Refaz o projeto do zero (conceito, roteiro, sets, câmera). Narração masculina (voice-08), 90 s,
1080×1920·30 fps, 8 cenas. Tese mantida: **nunca foi magia — foi engenharia**; agora contada
seguindo UM bloco de granito (a "pedra-herói", tom claro #cfc4ae) da pedreira até a parede que
os visitantes fotografam hoje.

## Estrutura (frames @30 fps)

| # | cena | frames | segundos | o que a câmera faz | evento de construção diante da câmera |
|---|------|--------|----------|--------------------|----------------------------------------|
| 1 | a crista | 0–329 | 0–11 | push-in baixo, silhueta de capim em 1º plano | cidade-minúscula aparece no ombro da montanha |
| 2 | pedreira | 330–659 | 11–22 | close lateral na face de rocha | 3 cinzeladores soltam a pedra-herói (lasca + pó opaco) |
| 3 | a viagem | 660–989 | 22–33 | travelling lateral seguindo o bloco | bloco em roletes + 4 puxadores + cordas cruza ponte e sobe rampa |
| 4 | o subsolo | 990–1319 | 33–44 | corte fechado na trincheira | camadas deslizam para dentro + brita vertida + sapê; bloco espera no trenó |
| 5 | a parede | 1320–1649 | 44–55 | frontal baixa na fiada | pau-de-carga ergue a pedra-herói vào o vão; sismo: dança e reassenta |
| 6 | a cidade respira | 1650–1979 | 55–66 | grua abrindo | terraços + 16 fontes + canais com fluxo; manada de lhamas; parede-herói ao fundo |
| 7 | o silêncio | 1980–2309 | 66–77 | mesmo enquadre, céu fechando | vegetação sobe, família sai andando, névoa |
| 8 | hoje | 2310–2699 | 77–90 | push-in lento na parede | turistas em fila, fotógrafo, restauração; pausa de 1,95 s antes de "Nunca foi magia." |

## Narração (PT-BR, voz masculina)

1. Entre dois abismos, no ombro de uma montanha, existe uma cidade que não devia existir. Quem colocou cada pedra dela no lugar?
2. Tudo começa na pedreira. Um bloco de granito, cinzelado por mãos humanas, separa-se da rocha-mãe. Ele ainda não sabe, mas vai atravessar a história.
3. Arrastado sobre troncos, cruzando ponte e rampa, o bloco vence a crista. Cordas, alavancas e dezenas de braços. Nenhuma roda. Nenhum deus.
4. Mas ninguém assenta pedra sobre terra fofa. Sob a cidade, sessenta por cento da obra: brita, dreno e contrapeso. Camadas que ninguém vê.
5. Na parede, o bloco encontra seu par, sem argamassa. Quando a terra treme, as pedras dançam um instante e reassentam, exatas.
6. Ao redor, a cidade respira: terraços que são caixas de cultivo, dezesseis fontes em fila, água descendo no declive calculado a olho.
7. Um século de silêncio. A floresta sobe nas paredes, a cidade esvazia, e a pedra fica esperando quem saiba ler.
8. Nunca foi magia. Hoje o mundo fila para ver, e encontra uma aula de engenharia que ainda funciona, pedra sobre pedra.

## Regras de projeto (lições das rodadas anteriores, obrigatórias)

- Materiais 3D 100% opacos; nada translúcido novo; SSAA 1× + MSAA.
- Folgas >= 4 cm entre superfícies; bases enterradas; nenhum par coplanar.
- Todo prop móvel tem agente visível antes do movimento; trilhas com >= 2,5 m de folga.
- Legendas e badges SEM scale/translate fracionários (fade apenas).
- Cada cena: um movimento de câmera lento + vida contínua (ciclos <= ~0,5 Hz).
- 1º plano escuro em todas as cenas (profundidade); paleta por clima de cena.
- Pausa assinada de 1,95 s antes de "Nunca foi magia." (abre a cena 8).
