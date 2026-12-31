# Como seria morar em Marte? (Shorts 9:16, Full HD) — v2

Formato: 1080x1920, 30 fps, ~93s. Estilo low-poly 3D. **O Téo NÃO narra**: a narração é voz off (masculina `voice-03`) e o Téo apenas reage/encena as piadas em silêncio (sem lip-sync). Proporções em escala humana: Téo ≈ 1,8 m; porta do módulo ≈ 2 m; sofá, geladeira, rover e relógio em tamanho real.

## Roteiro

1. **Mudança pra Marte** — "Quer morar em Marte? O aluguel é de graça! O problema é o boleto do oxigênio. E o vizinho mais perto está a duzentos milhões de quilômetros. Bom... bateu o arrependimento?" (Téo ao lado de caixa de mudança e mala, sorrindo sem falar.)
2. **38% de gravidade** — "Com trinta e oito por cento da gravidade, um tropeço vira voo! Você sai pra pegar um copo d'água e acorda em órbita. Cair em Marte? Só no mês que vem." (Téo voa da geladeira até o sofá.)
3. **Dia de 24h37** — "O dia em Marte dura vinte e quatro horas e trinta e sete minutos. Trinta e sete minutinhos extras... pra você esperar mais tempo o sinal da internet voltar." (Relógio maluco + Téo bocejando no banco.)
4. **-60°C e poeira** — "Mas faz menos sessenta graus! E quando vem a tempestade de poeira, meu amigo... até o robô quer entrar. Sair de casa é virar biscoito marciano crocante." (Capacete, tremedeira e poeira rolando.)
5. **Pôr do sol azul** — "E o pôr do sol é azul, coisa linda! O problema é que o ar é tão fino que a fofoca não chega no vizinho. E a mensagem demora vinte minutos. Amor à distância... interplanetário!" (Balão "OI?" → "..." → "oi ✓ (20 min depois)".)
6. **Rotina espacial** — "Banho? Água reciclada, com orçamento apertado. Café? Por canudinho. E abrir a janela pra ventilar? Nem pensar: lá fora é vácuo. Ar-condicionado, só na imaginação." (Janela com X vermelho, tubo de comida, tanque de água.)
7. **Quitinete espacial** — "Gravidade fraquinha, tempestade de poeira e vizinho a dois planetas daqui. Você trocaria seu apartamento por esse quitinete espacial? Comenta aí... se o sinal deixar."

## Produção

- Áudio: `audio/01.wav`–`07.wav` (24 kHz) → `video/scripts/audio.py` monta `video/public/audio/master.wav` + `video/src/data.json` (legendas e seções).
- Cena: `video/src/World.tsx` (7 cenas low-poly sincronizadas, Téo sem speech), `video/src/Film.tsx` (legendas/HUD), composição `MorarEmMarte` em `video/src/Root.tsx`.
- Render: `cd video && node scripts/render.mjs ../morar-em-marte-v2.mp4`
- Preview/download: `node preview-server.mjs` (porta 4272, somente o vídeo mais novo).
