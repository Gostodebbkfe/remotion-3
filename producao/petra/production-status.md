# Status — Vídeo 7 (Petra, Jordânia)

**Fase 1 APROVADA (2026-12-06)** · **FASE 2 ENTREGUE — v1 (2026-12-07)** · **AJUSTES v2 ENTREGUES (2026-12-07)**

## Fase 1
- [x] Pesquisa (tabela por fato em `roteiro.md` §5.1; ≥ 2 fontes por número da narração)
- [x] Roteiro: briefing, 8 cenas (espina: por que ali → 4 comos → por que ainda está de pé), inventário do mundo 3D, plano de
      áudio, critérios de aceite, declarações → `roteiro.md`
- [x] Narração 8 falas, 218 palavras → `scripts/narration.json`
- [x] Aprovação da Fase 1 (2026-12-06, "pode prosseguir pra fase 2")

## Fase 2 — áudio
- [x] Voz: audição (`add_voice`, pt-BR, narration) → **voice-04** escolhida pelo usuário
- [x] `generate_speech` ×8 → `public/audio/vo-raw/s1..s8.wav`
- [x] `prepare_vo_local.py` → `src/data/vo.json` + `public/audio/vo/s1..s8.wav` (12,07 · 8,81 · 11,79 · 9,68 · 9,63 ·
      10,04 · 12,54 · 11,30 s = 85,86 s; fala até ~89,45 s)
- [x] Plano com os cortes reais: **0 · 382 · 659 · 1026 · 1330 · 1633 · 1948 · 2337 · 2700** (validate · probe · tsc · eslint verdes)
- [x] SFX: `scripts/sfx.py` **56 WAVs** (10 novos: thunder-far, flood-rush, camel-steps, caravan-bell, coins, water-flow,
      echo-drip, wind-high, rock-slide, wood-beam); 100 cues sfx no plano, 35 nomes distintos, `check-audio.py` 44 ready / 0 faltando
- [x] Trilha: `scripts/music.py` reescrita (**94 bpm, hijaz em ré**: daf + ud + ney; bordão em ré com quinta aberta; grade
      calculada do `vo.json`) → `music.wav` 90,0 s · −14,5 dBFS RMS · silêncio 88,60 → 89,16 s (sob "Agora você") · último acorde em "sabe"

## Fase 2 — imagem
- [x] Mundo 3D novo (`siteConstants.ts`, `theme.ts`): maciços de rocha (Siq de 12 m entre paredes de 80 m, praça do Tesouro,
      vale da cidade, pátio do Mosteiro no alto, platôs de Wadi Musa), `Facade` (Tesouro 39 × 25 m, Mosteiro 47 × 48 m, Qasr,
      Túmulos Reais, fachadas pequenas), `Cliffs` (raio-x em camadas, onda de destaque, entalhe), `Siq` (canal coberto, tubos de
      cerâmica, represa de 48 blocos, túnel Al-Mudhlim, portão do pedágio, enchente, poços), `City` (16 blocos do Qasr, Leões
      Alados, Grande Templo, teatro de 45 fileiras, rua de 82 colunas + 46 lojas, casas, cisternas com água, ruína), `Caravan`
      (camelos + gente na rota do incenso), `People` (represa, bancada, rua, cidade, turistas, arqueólogos, êxodo), `Today`
      (Wadi Musa com telhados, trincheira, erosão), `World` (liga trilhas → props, terremoto), `Lighting` (dia / dourado /
      tempestade / noite / manhã), `Atmosphere` (chuva, poeira, névoa), `Background`
- [x] Cenas 2D ×8 (`petra2d.tsx`: Pin, Counter, Stamp, SectionPanel, RouteLine, NoScaffoldTag; régua 39/25 m, contador de anos,
      cotas, fichas ROMA/JORDÂNIA, painel de corte FACHADA = ROCHA, ficha 1985/2007, contador de visitas)
- [x] Stills com o timing real: 6 rodadas (`out/stills/sheet-A..H.png`). Correções: fendas do polígono M1 e pátio do Mosteiro
      aberto; gente "pipocando" (aparição escalonada); cisternas legíveis (água azul + casas transparentes no raio-x); túnel
      (cor escura sobre a rocha translúcida + câmera no eixo); luz lavada (key 2,0, hemi 0,62); Wadi Musa com telhados;
      contadores/selos/pinos fora do monumento; **câmeras**: planos gerais altos ilegíveis → poses mais baixas/próximas com o
      monumento no quadro; `valeFechado` dentro da boca do Siq; `rotaWide` sobre o wadi (caravana + portão); `tunnelView` no
      eixo do túnel via `damTop` (sobe na vertical); `siqTop` para entrar/sair do cânion; `monasteryWide` pelo pátio;
      `exitView` dentro do Siq; `finalEast` a 100 m do platô. **`scripts/camera-probe.ts`**: 0 frames com a câmera em rocha/piso
- [x] Continuidade: a represa só existe a partir da S3 (`dam_build=0` em S1/S2); o êxodo (S7) chega à boca do Siq em "A cidade
      esvazia" (0→0,47 em 8,5 s; ninguém parado no fim do caminho); rótulo INTACTAS ancorado aos Túmulos Reais
- [x] Capa: composição `Thumbnail` (o Tesouro de frente, 157 m, fachada inteira com a urna; título "COMO PETRA FOI CONSTRUÍDA —
      e por que ela ainda está de pé"; selo "AGORA VOCÊ SABE")
- [x] 1º render 2700 q (concurrency 1, 4989 s) → `loudnorm` → **−14,0 LUFS · LRA 3,1 LU · pico −1,36 dBFS · 0 amostras
      ≥ −0,1 dBFS** (51,5 MB) · QC: folha de entrega (33 quadros) + varredura 1 quadro/s (90 quadros) → **4 defeitos**:
      (a) fachadas pequenas dos paredões (nichos do Siq, Túmulos Reais, praça) renderizavam **brancas** — o `Instanced` só aplica a
      cor por instância com `color={null}`, nunca passado (o mesmo valia para o Qasr, as casas da cidade, as casas de Wadi Musa e
      os tubos de cerâmica); (b) o plano das **cisternas** (S3, ~2,5 s) era um quadro vazio marrom-escuro: o bloco de subsoil opaco
      escondia as garrafas e a câmera mirava entre as fileiras; (c) os seis **Counters** (y 1180) encostavam na legenda (1358) e o
      "≈ 0,0 CM / MILÊNIO" cortava o "≈" na borda; o pin "SAL (HALITA)" caía sobre a legenda; (d) selos 1985/2007 duravam 1,1 s.
- [x] Correções: `color={null}` em Cliffs (molduras/rebaixos), City (Qasr, casas), Siq (tubos), Today (Wadi Musa); lojas da rua em
      arenito; subsoil `BackSide` (corte do solo) + grade 3 × 3 compacta (x −425…−375 · z 195…245) + pose `cisternas` 300 m;
      Counters em y 1060 (S6 em y 430: os pins dos túmulos passam no meio); erosão em tamanho 84 ("TAXA DE EROSÃO"); pin do sal
      removido; selos 1985/2007 até W16/W19 · stills `out/stills/sheet-I..L.png` conferidos · tsc/eslint/camera-probe verdes
- [x] 2º render 2700 q (4998 s) → `loudnorm` → **−14,0 LUFS · LRA 3,1 LU · pico −1,36 dBFS**; QC (folha + varredura) → único resto:
      a caravana do incenso parada no portão no recuo final da S8 → `caravan_on=0` na S8, re-render dos quadros 2341–2699 (keyframe)
      emendado por cópia de fluxo (vídeo no limite do IDR; áudio amostra a amostra, lag 0 / −54 dBFS contra o render anterior)
- [x] Final `out/petra.mp4`: **90,00 s · 2700 q · 1080×1920 · −14,0 LUFS · LRA 3,1 LU · pico −1,29 dBFS · 0 amostras ≥ −0,1 dBFS ·
      49,7 MB** · `check-audio.py` 44 ready / 0 faltando · quadros 0–2340 idênticos ao render completo, emenda sem salto
- [x] Folha de entrega `out/petra-sheet.png` (33 quadros: 26-chave + 7 cortes) · capa `out/petra-thumbnail.png` (regenerada após as
      correções) · storyboard `storyboard/s1..s8.png` + `storyboard-sheet.png` (quadros do diorama, frames 300 · 530 · 800 · 1230 ·
      1545 · 1830 · 2270 · 2440)
- [x] Preview `scripts/preview-mp4.mjs 3013 out/petra.mp4` (HTTP 200/206) · preview 3007 do Coliseu encerrado (só o 3013 no ar)
- [ ] Preview `scripts/preview-mp4.mjs 3013 out/petra.mp4` (HTTP 200/206)

## Ajustes v2 (2026-12-07) — trabalhadores detalhados + fim do piscar
- [x] Pedido: *"dê mais detalhes aos trabalhadores"* · *"artefatos visuais que ficam piscando a textura do vídeo, corrija"*
- [x] Diagnóstico do piscar sobre a v1 (`scripts/flicker-probe.py`, quadros exatos por `select`; máscaras A→B→A em
      `out/stills/flicker-*.png` e `out/stills/ssaa/mask-*.png`): **poeira da erosão** = 36 quadrados de 0,5 u saltando
      2,5–5 u por quadro (f2552→2553: 15 872 px); **arestas finas** < 1 px trocando de cor com a câmera em movimento (MSAA 4×
      a 1×); **figuras brancas** ao redor do Qasr (cores por instância fixadas no 1º quadro do `Figure`) e malha instanciada
      cortada por frustum com esfera velha; riscos de chuva reaparecendo dentro do quadro. Sombras (câmera de sombra estática)
      e z-fighting descartados nos quadros examinados (f858–861, f1488–1491, f2248–2251, f2552): faces limpas; os saltos grandes
      de 1482–1490 são a transição rápida de câmera Qasr → teatro (por plano), não artefato
- [x] `Worker.tsx` (novo) + `People.tsx` reescrito com as cenas detalhadas (duplas de maço e ponteira, lenços de cabeça,
      cestos na cabeça, 6 arqueólogos…) · `tsc`/`eslint` verdes · stills `out/stills/workers/` conferidos (f1150 entalhadores,
      f1483 Qasr, f2600 turista)
- [x] Motes contínuos (`Today.tsx`), chuva sem pop (`Atmosphere.tsx`), `SsaaCanvas` 2× sem MSAA (`MainSequence`, `Thumbnail`)
      · teste: 20 q em 71 s incl. bundle (≈1,6 s/q) · `out/stills/ssaa/compare-aa.png` (arestas 1× MSAA vs 2× SSAA)
- [x] Render v2 completo 2700 q (concurrency 1, **11 245 s = 187 min, 4,16 s/q** com o canvas 2×) → `out/petra-raw-v2.mp4` (50,67 MB)
      → `loudnorm.py` → `out/petra.mp4` **90,01 s · 2700 q · 1080×1920 · −14,0 LUFS · LRA 3,1 LU · pico −1,36 dBFS · 0 amostras
      ≥ −0,1 dBFS · 50 596 655 B** (a v1 ficou em `out/petra-v1.mp4`)
- [x] QC v2: `check-audio.py` 44 ready / 0 faltando · `flicker-probe` antes/depois nos mesmos quadros: poeira do Tesouro
      f2553 A→B→A **15 872 → 1 021 px** (mediana da S8 a 540×960: 823 → 123; grãos agora movem 5–12 px por quadro);
      nas outras cenas a métrica é dominada pelo movimento de câmera e ficou igual (S1 25/24 · S2 264/300 · S3 464/547 ·
      S4 451/432 · S5 147/151 · S6 451/443 · S7 664/772 px de mediana) · arestas: `out/stills/ssaa/theater-v1-vs-v2.png`
      (3 quadros consecutivos, v1 em cima, v2 embaixo) · folha `petra-sheet.png` (33 q) regenerada e conferida · capa
      `petra-thumbnail.png` (507 089 B) regenerada · storyboard `s1..s8.png` + `storyboard-sheet.png` regenerados (quadros
      300 · 530 · 800 · 1230 · 1545 · 1830 · 2270 · 2440) · poster do preview regenerado (quadro 2440)
- [x] Docs (README, status, roteiro, README raiz) · commit local (sem push) · preview 3013 serve a v2 (HTTP 200/206)

## Entregas
`out/petra.mp4` (v2, 50,6 MB) · `out/petra-sheet.png` · `out/petra-thumbnail.png` · `out/petra-raw-v2.mp4` (render v2 cru) · `storyboard/storyboard-sheet.png` ·
`out/petra-v1.mp4` (final da v1, arquivado) · `out/petra-raw.mp4` (render v1 cru, com a caravana na S8)

## Pendências / observações
- A v2 é um render completo do zero (sem emendas): `out/petra-raw-v2.mp4` reproduz o final antes do loudnorm.
- Tempos por palavra da VO estimados (alinhamento local, não forçado) — declarado no README e em `roteiro.md` §5.2.
- Itens visuais conhecidos (não bloqueiam): o painel de corte "FACHADA = ROCHA" (S7) cobre a base do paredão por ~2 s (as
  fachadas ficam na metade de cima); o rótulo "INTACTAS HÁ 2 MIL ANOS" fica colado sob o badge; a trincheira (S8) é um retângulo
  escuro na areia visto de cima; os ~1 s de voo `riseSE → finalEast` (S8) mostram só topos de platô; a transição S1→S2 é um
  corte de 6 quadros por cima das paredes do Siq (acima de 80 m, sem cruzar rocha).
