# Como seria morar em Marte? (Shorts 9:16, Full HD)

Formato: 1080x1920, 30 fps, ~100s. Estilo low-poly 3D com Téo (WalkerCartoon), narração masculina `voice-03`, legendas sincronizadas e lip-sync por energia de voz.

## Roteiro

1. **Mudança para Marte** — "E se você se mudasse para Marte? A boa notícia: o aluguel caiu muito. A ruim: o condomínio cobra oxigênio, e o vizinho mais próximo está a duzentos milhões de quilômetros."
2. **38% de gravidade** — "Com só trinta e oito por cento da gravidade, qualquer passo vira pulo de canguru. Ótimo pra chegar rápido ao sofá... péssimo pra levantar. O Téo tentou ontem: ainda está no ar."
3. **Dia de 24h37** — "Um dia marciano dura vinte e quatro horas e trinta e sete minutos. Trinta e sete minutinhos extras todo dia! Parece presente... até o prazo vencer antes de você acordar."
4. **Tempestade de poeira** — "Faz menos sessenta graus, e tempestades de poeira cobrem o planeta por semanas. Sair de casa não é dar uma volta: é virar biscoito marciano crocante. Com capacete, claro."
5. **Pôr do sol azul** — "E o céu? O pôr do sol em Marte é azul, lindo... mas o ar é tão fino que a voz não se espalha. Briga com o vizinho? Só por mensagem. E com até vinte minutos de atraso."
6. **Rotina em tubo** — "No cardápio: comida em tubo, café por canudinho e banho... bem, água reciclada com orçamento apertado. E abrir a janela? Nem pensar: é vácuo."
7. **Você aceitaria?** — "No fim, dá pra morar em Marte sim. Só precisa aceitar academia obrigatória, poeira em todo lugar e vizinhos que demoram pra responder um oi. Você trocaria seu apartamento por esse? Conta nos comentários!"

## Produção

- Áudio: `audio/01.wav`–`07.wav` (24 kHz) → `video/scripts/audio.py` monta `video/public/audio/master.wav` + `video/src/data.json` (legendas, seções e lip-sync).
- Cena: `video/src/World.tsx` (7 cenas low-poly sincronizadas), `video/src/Film.tsx` (legendas/HUD), composição `MorarEmMarte` em `video/src/Root.tsx`.
- Render: `cd video && node scripts/render.mjs ../morar-em-marte.mp4`
- Preview/download: `node preview-server.mjs` (porta 4271).
