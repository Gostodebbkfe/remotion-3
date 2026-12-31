# Como seria morar em Marte? (Shorts 9:16, Full HD) — v7 (pulo das 0:15 vivo: impulso + pouso no sofá)

Formato: 1080x1920, 30 fps, ~86s. Gancho com texto grande nos 3 primeiros segundos; expressões do Téo (surpreso/pânico/preocupado/cansado) via prop `face`; voo com pose inclinada e câmera em travelling; trilha musical + SFX sintetizados (`video/scripts/sfx.py`); legendas e chips em zona segura do Shorts. **Cada verso tem uma animação própria** sincronizada ao seu tempo de legenda: placa de aluguel e envelope do boleto caindo, voo geladeira↔sofá por verso com câmera em travelling, relógio acelerando e sol se pondo verso a verso, baforadas geladas/rover fugindo/splat no capacete, mensagem viajando e coração, bolhas no tanque e vapor do café, pulinho/poeira/encolher de ombros e barrinhas de sinal falhando no final. Estilo low-poly 3D. **O Téo NÃO narra**: a narração é voz off (masculina `voice-03`) e o Téo apenas reage/encena as piadas em silêncio (sem lip-sync). Proporções em escala humana: Téo ≈ 1,8 m; porta do módulo ≈ 2 m; sofá, geladeira, rover e relógio em tamanho real.

## Roteiro

1. **Mudança pra Marte** — "Quer morar em Marte? O aluguel é de graça! O problema é o boleto do oxigênio. E o vizinho mais perto está a duzentos milhões de quilômetros. Bom... bateu o arrependimento?" (Téo ao lado de caixa de mudança e mala, sorrindo sem falar.)
2. **38% de gravidade** — "Com trinta e oito por cento da gravidade, um tropeço vira voo! Você sai pra pegar um copo d'água e acorda em órbita. Cair em Marte? Só no mês que vem." (Téo voa da geladeira até o sofá.)
3. **Dia de 24h37** — "O dia em Marte dura vinte e quatro horas e trinta e sete minutos. Trinta e sete minutinhos extras... pra você esperar mais tempo o sinal da internet voltar." (Relógio maluco + Téo bocejando no banco.)
4. **-60°C e poeira** — "Mas faz menos sessenta graus! E quando vem a tempestade de poeira, meu amigo... até o robô quer entrar. Sair de casa é virar biscoito marciano crocante." (Capacete, tremedeira e poeira rolando.)
5. **Pôr do sol azul** — "E o pôr do sol é azul, coisa linda! O problema é que o ar é tão fino que a fofoca não chega no vizinho. E a mensagem demora vinte minutos. Amor à distância... interplanetário!" (Balão "OI?" → "..." → "oi ✓ (20 min depois)".)
6. **Rotina espacial** — "Banho? Água reciclada. Café por canudinho. E abrir a janela? Nem pensar: lá fora é vácuo!" (Janela com X vermelho, tubo de comida maior, Téo cansado ao lado do ventilador.)
7. **Quitinete espacial** — "Gravidade fraquinha, tempestade de poeira e vizinho a um planeta daqui. Você trocaria seu apartamento por esse quitinete espacial? Comenta aí... se o sinal deixar."

## Produção

- Áudio: `audio/01.wav`–`07.wav` (24 kHz) → `video/scripts/audio.py` monta `video/public/audio/master.wav` + `video/src/data.json` (legendas e seções). Música/SFX: `video/scripts/sfx.py` → `video/public/audio/music.wav` e `sfx.wav`.
- Cena: `video/src/World.tsx` (7 cenas low-poly sincronizadas, Téo sem speech), `video/src/Film.tsx` (legendas/HUD), composição `MorarEmMarte` em `video/src/Root.tsx`.
- Render: `cd video && node scripts/render.mjs ../morar-em-marte-v7.mp4`
- Preview/download: `node preview-server.mjs` (porta 4277, somente o vídeo mais novo).

## Revisão v5 (pedido do usuário)
- Sempre que o Téo aponta (braço), a cabeça gira junto para o mesmo alvo (placa, Terra, janela, quitinete).
- 0:14: ele agacha com squash/inclina, pega impulso e sai flutuando alto — “nem precisava de tanto”.
- 0:36: termômetro com mercúrio caindo/congelando; Téo olha e se assusta (pânico). No vento, agarra a placa e se inclina contra a tempestade.
- Segundo personagem removido de todas as cenas; aparece só na Terra em miniatura recebendo a mensagem que o Téo envia do celular (pontinho viaja, ding, coração).
- 1:04: Téo de toalha + espuma, olhando a máquina de reciclagem encher; café no canudinho com sorvo; quase abre a janela e desiste no “Nem pensar”.

## Revisão v6 (segundo pedido)
- Olhar ao apontar reforçado: cabeça vira ~45° + corpo gira junto + pitch p/ a ponta do dedo (placa/Terra/janela/quitinete).
- Todos os saltos com a mesma preparação: agachar (squash + inclinar + joelhos) e impulsionar — geladeira→sofá, sofá→geladeira, geladeira→órbita; aterrissagens absorvem com agachamento.
- Termômetro: mercúrio caindo + segmentos acesos congelando de baixo p/ cima + seta azul descendo.
- Téo agarra o topo do poste da placa com a mão levantada e o corpo encostado/inclinado contra o vento.
- Rover refeito estilo Perseverance: corpo branco/dourado, mastro com 2 câmeras, antena, suspensão rocker-bogie e 6 rodas; foge em direção ao habitat.

## Revisão v7 (pulo das 0:15)
- Fim do pulinho: ele desce de volta p/ a geladeira; às 0:15 absorve o pouso, agacha de novo e explode no voo (poeira + mola sonora) — impulso visível.
- Em voo: pernas dobram/espalham (freefall), pedalada leve, braços abanam, corpo inclina seguindo a subida/descida e a cabeça olha na direção do movimento.
- Pouso no sofá: corpo desentorta, absorve fundo (joelhos + squash + sofá afunda junto), poeira do impacto e repique de mola recuperando.

## Revisão v8 (capacete, olhar, biscoito)
- Olhar ao apontar reforçado: cabeça gira 38° + corpo vira 0.5 rad + inclinação — dedo, rosto e tronco apontam juntos p/ o alvo (Terra, sol azul, céu, janela).
- Capacete (o da tempestade) em TODAS as cenas externas, travado dentro do grupo da cabeça: segue voo, inclinação e olhar — nunca mais sai/desalinha.
- Gotas de preocupação presas às têmporas (mesmo grupo): sempre em sincronia e posição com o Téo.
- Braço direito com manga da jaqueta na cena da tempestade (InspectArm usa a cor da jaqueta no ombro/cotovelo/antebraço).
- Rover menor (escala 0.8 na tempestade, 0.82 no pôr do sol) — proporção mais realista.
- "Biscoito marciano crocante": careta de pânico + susto no ar (sobe, inclina p/ baixo, pousa e amassa) na palavra; lama da tempestade respinga no capacete, escorre em gotas, migalhas caem e a viseira RACHA (linhas brancas), com glide sonoro extra.

## Revisão v9 (capacete maior, café e janela/vácuo)
- Capacete maior (bolha 0.47 + anel 0.37): margem visível ao redor da cabeça em todas as cenas externas; rachadura e gotas reposicionados p/ nova bolha.
- Café melhorado: xícara voa do balcão em ARCO girando e desacelerando até a mão dele (plim), canudinho vai à boca, sorvo com inclinação da xícara e vapor só quando ela está pousa/segura; devolve ao balcão ao levantar.
- Janela/vácuo (cena interior): após "E abrir a janela?" ele aponta, LEVANTA do banco, anda até a janela e abre (X some, painel escancara girando na dobradiça, faixas de vento sugam p/ fora) — planta, lâmpada-foguete, garrafa, xícara e livros saem janela afora; a TOALHA é arrancada dele (roupa muda: volta a jaqueta) e voa junto; ele se agarra, entra em pânico e BATE a janela de volta (X volta com bounce). SFX: vento do vácuo, whoosh da toalha e batida do fechamento.

## Revisão v10 (continuidade, café perto, apontar p/ placa, chat)
- Interior: roupa contínua — toalha do banho até o vácuo; na abertura da janela a toalha primeiro ESTICA puxada (visível) e só então rasga e voa, revelando a jaqueta com squash de impacto; espuma da cabeça derrete suavemente ao levantar (sem pop).
- Café: xícara mora no canto da mesa perto dele — voo curto em arco até a mão, pega, canudinho, sorvo.
- Abertura: câmera abre ANTES durante "aluguel é de graça" e a placa de aluga-se foi aproximada — ele aponta direto p/ a placa/habitat (nada de apontar pro vazio).
- Mensagem (pôr do sol): interface de chat "AMOR — sinal interplanetário" — bolha "Oi! Cheguei em Marte!", status "enviando… 09:41 / 20:00" com timer e barra de progresso sincronizados com a bolinha viajando Téo→Terra; aos 20:00 "entregue ✓" (verde) e resposta "Recebi! Te amo ♥" brota junto com o coração 3D. Substituí as bolhas "..." / "oi ✓" antigas.

## Revisão v11 (roupa de banho até o fim + espuma só após abrir)
- Correção do retorno aos 1:09: Téo mantém a ROUPA DE BANHO (toalha) a cena interior inteira — removidos o rasgo da toalha e a revelação da jaqueta (nada de "trocar de roupa" após abrir a janela). A ponta da toalha só esvoaça, presa ao corpo, enquanto a janela está aberta.
- Espuma do banho fica na cabeça durante banho, café, levantar e caminhar até a janela; só sai VOANDO (bolha por bolha, girando) depois que ele abre a janela, sugada pelo vácuo junto com planta/livros/xícara. SFX do rasgo substituído por pop da espuma.

## Revisão v12 (correção astronômica aos 1:18)
- Fato conferido pelo usuário: Terra é o 3º planeta e Marte o 4º — são vizinhos de órbita, UM planeta de distância (não dois). Linha do encerramento corrigida (narração regravada no mesmo tom/voz e legendas reaisinhadas): "e vizinho a um planeta daqui!" — mantém a piada da contagem e os ~200 milhões de km da abertura. Vídeo agora com 87,6s (2629f); resto da timeline inalterado.
