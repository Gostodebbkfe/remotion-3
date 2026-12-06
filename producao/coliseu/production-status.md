# Status — Vídeo 6 (Coliseu de Roma)

**Fase 1 APROVADA (2026-12-06)** · **FASE 2 ENTREGUE — v1 (2026-12-06)** · **v2 (rodada de AJUSTES) ENTREGUE (2026-12-06)**

## Fase 1
- [x] Pesquisa (16 fontes; ≥ 2 por número) → `roteiro.md` §5.1
- [x] Narração 8 falas, 216 palavras → `scripts/narration.json`
- [x] Plano de cena → `scene-plan.ts` + `scenes.ts` (validado, sondado, tsc/eslint limpos)
- [x] Esboço 3D → `World.tsx` (`Colosseum`, `Terrain`, `Site`, `Crowd`); stills em 20+ quadros-chave
- [x] Storyboard (8 quadros do diorama + folha) → `storyboard/storyboard-sheet.png`
- [x] Aprovação da Fase 1 ("pode prosseguir pra fase 2")

## Fase 2 — áudio
- [x] Voz: audição (`add_voice`, pt-BR, narration) → **voice-02** escolhida pelo usuário
- [x] `generate_speech` ×8 → `public/audio/vo-raw/s1..s8.wav` (108 s crus; a voz é mais lenta que a do vídeo 5)
- [x] `prepare_vo_local.py --tail 1.0`: VAD → compressão de pausas → **atempo 1,139** → −18 dBFS → alinhamento por palavra
      (**novo:** pontuação opcional, fusão de pausas divididas pelo VAD, custo posicional por sílabas) → `src/data/vo.json` +
      `public/audio/vo/s1..s8.wav` (11,47 · 9,50 · 11,61 · 10,57 · 9,13 · 10,25 · 13,35 · 9,58 s = 85,47 s; fala até 89,07 s)
- [x] Plano regenerado com os cortes reais: **0 · 364 · 662 · 1024 · 1355 · 1642 · 1963 · 2377 · 2700** (validate · probe · tsc · eslint verdes)
- [x] SFX: `scripts/sfx.py` 43 → **58 WAVs** (15 novos); 72 cues no plano, 36 nomes distintos, `check-audio.py` 0 faltando
- [x] Trilha: `scripts/music.py` reescrita (92 bpm, ré menor; grade calculada do `vo.json`; âncoras por palavra) → `music.wav`
      90,0 s · silêncio 88,21 → 88,77 s (sob "Agora você") · último acorde em "sabe"

## Fase 2 — imagem
- [x] Mundo completo: 80 arcos × 3 níveis + ático instanciados por `build`; cavea; piso com corte no quadrante SE; hipogeu de
      2 andares (jaulas, cabrestantes, alçapão, elevador); 240 mastros + lona em 24 setores; anel sul caindo por `ruin`;
      mato; piso moderno; contrafortes de Stern/Valadier; lago da Domus Aurea com drenagem; raio-x da fundação; estrada para
      Tívoli; pedreira; cidade; palácios; colinas baixas (Célio) para não fechar as câmeras
- [x] Cenas 2D ×8 (régua 48 m, ficha ROMA, cota 12 m, painel MATERIAIS, rótulo TÍVOLI · 30 KM, cota 189 m, rótulos
      240 MASTROS / 1 000 MARINHEIROS, painel HIPOGEU, rótulo ALÇAPÃO, TERRENO MAIS MOLE, PALÁCIOS DE ROMA, CONTRAFORTE · 1820)
- [x] Stills com o timing real: 32 quadros (`out/stills/sheet-a..d.png`); correções: label "Ferro (grampos nas juntas)" →
      "Ferro (grampos)" (valor saía da borda do painel); contraforte entra no fim da S7
- [x] Capa: composição `Thumbnail`, quadro 60 do gancho (o Coliseu inteiro do sudeste, acima do título)
- [x] 1º render 2700 q (concurrency 2, 91 min) → `loudnorm` → **−14,0 LUFS · LRA 2,9 · pico −1,46 dBFS** · QC quadro a quadro
      (folha + varredura 1 quadro/s) → **único defeito: a abertura da S7** (piso fechado e jaula sumida ainda no close do
      hipogeu + chicotada de 6 quadros) → corrigida no gerador (S7 abre no estado final da S6: jaula desce, piso fecha,
      plateia esvazia em "Os jogos acabam"; recuo soft ~2 s para `ruinSouth` em "o prédio vira pedreira"); stills
      f1963–f2054 conferidos (`out/stills/sheet-e.png`)
- [x] 2º render 2700 q (90 min) → `out/coliseu-raw.mp4` → `loudnorm` → **−14,0 LUFS · LRA 2,9 LU · pico −1,46 dBFS · 0 amostras
      ≥ −0,1 dBFS** · 90,00 s · 1080×1920 · 60 MB (`audiocheck.py`, `check-audio.py` 45 ready / 0 faltando)
- [x] Folha de entrega `out/coliseu-sheet.png` (25 quadros: 18-chave + 7 cortes) · capa `out/coliseu-thumbnail.png` (quadro 60)
- [x] Storyboard regenerado com os cortes reais (`storyboard/s1..s8.png` nos frames 352 · 439 · 762 · 1115 · 1470 · 1870 · 2170 · 2600)
- [x] Preview `scripts/preview-mp4.mjs 3006 out/coliseu.mp4` (HTTP 200/206) · preview 3005 do vídeo 5 encerrado (só o 3006 no ar)

## v2 — rodada de ajustes (4 pedidos do usuário)
- [x] **Casas em volta do Coliseu**: `Terrain.tsx` reescrito — cidade em malha de ruas com casas de 1–3 pavimentos (telhados de 4 águas,
      beirais, chaminés, janelas por face, portais), árvores, templo no Palatino, teatro de Marcelo; corredores de câmera no `clearOf`;
      `city.on` vira aparição estável por casa e cresce 35% → 100% durante a S3 (sem pulo nos cortes)
- [x] **Travertino de Tívoli**: jazida fora do Esquilino (colina recuada) — morro em 3 terraços com frentes de corte segmentadas,
      trincheiras, poço, blocos, cascalho, escada, andaime, grua, guincho, rampa, 13 operários + 3 carregadores; `quarryView` 240 m
- [x] **Saída das jaulas (S6)**: poço do elevador com paredes de tufa, polia, 4 cordas, guincho com tambor/corda/manivela, jaula de
      barras com piso de tábuas, `Lion.tsx` na jaula e em 3 das 11 jaulas do hipogeu; `hypoClose` 62 m
- [x] **Museu/hoje (S8)**: `Today.tsx` (praça pavimentada, cerca, totems, bilheteiras, pinheiros) + turistas parados/circulando;
      push-in final `todayEnd` (360 m, az 345, el 12) mostra praça e carcaça sul de perto
- [x] **Queda do anel sul (S7)**: tombamento → despenco em cascata com fragmentos; lajes dos ambulatórios sul caem; anel interno perde
      3º andar e ático no sul (carcaça radial exposta); poeira em 2 camadas (96 partículas); entulho em montão (340 blocos)
- [x] Continuidade nos cortes: S5→S6 (mastros/velário/marinheiros persistem; baixam fora de quadro na S7), S3→S4 (carroças), S4→S5 e
      S7→S8 (cidade 100%, palácios/jazida) — `cuts-v2a/b.png` com os 7 cortes conferidos
- [x] Bug: buraco do solo sob a arena mostrava o céu com `build = 0` (S3, ~1 s) → tampa de grama `arenaOpen` com crossfade para a areia
- [x] Cadeia gen → sync → validate → probe → tsc → eslint verde; stills `sheet-r1..r10.png`
- [x] Render v2 (2700 q, concurrency 2, 5575 s + 2º render final) → `loudnorm` → **−14,0 LUFS · LRA 2,9 LU · pico −1,46 dBFS · 0 amostras
      ≥ −0,1 dBFS** · 90,00 s · 1080×1920 · 65 MB · `check-audio.py` 45 ready / 0 faltando
- [x] Folha de entrega `out/coliseu-sheet.png` (25 quadros) · storyboard regenerado · docs atualizados · preview 3006 reiniciado

## Entregas
`out/coliseu.mp4` (65 MB, v2) · `out/coliseu-sheet.png` · `out/coliseu-thumbnail.png` · `out/coliseu-raw.mp4`

## Pendências / observações
- Tempos por palavra da VO estimados (alinhamento local, não forçado) — declarado no README e em `roteiro.md` §5.2.
- Itens visuais conhecidos (não bloqueiam): a cavea de mármore aparece inteira também na ruína/hoje (declarado em §5.2); a régua
  "189 m" tem pouco contraste na fachada clara (S4); o rótulo "1 000 MARINHEIROS" fica sobre a parede clara em parte do plano (S5);
  o alçapão do guincho é um quadrado escuro (ferro) no piso da arena — intencional (`Colosseum.tsx`), visível em close (S6/S7);
  o mato já aparece na cavea quando a câmera recua na abertura da S7 (salto de estado no corte, escondido pelo close do hipogeu);
  na S2 → S3 a chicotada de 6 quadros passa por dentro do solo translúcido do raio-x (2 quadros, transição desenhada); no push-in
  final da S8 a encosta sul do Palatino ocupa o terço inferior por ~1 s no meio do movimento.
