# Status — Vídeo 7 (Petra, Jordânia)

**Fase 1 APROVADA (2026-12-06)** · **FASE 2 ENTREGUE — v1 (2026-12-07)**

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

## Entregas
`out/petra.mp4` (49,7 MB) · `out/petra-sheet.png` · `out/petra-thumbnail.png` · `out/petra-raw.mp4` (2º render completo, com a caravana na S8) · `storyboard/storyboard-sheet.png`

## Pendências / observações
- `out/petra-raw.mp4` é o 2º render completo (quadros 2341–2699 ainda com a caravana); o final `petra.mp4` veio de um MKV intermediário
  (vídeo do 2º render até o quadro 2340 + re-render da S8 + áudio emendado), apagado após o loudnorm. Um render completo com o
  plano atual (já com `caravan_on=0`) reproduz o final desde o zero.
- Tempos por palavra da VO estimados (alinhamento local, não forçado) — declarado no README e em `roteiro.md` §5.2.
- Itens visuais conhecidos (não bloqueiam): o painel de corte "FACHADA = ROCHA" (S7) cobre a base do paredão por ~2 s (as
  fachadas ficam na metade de cima); o rótulo "INTACTAS HÁ 2 MIL ANOS" fica colado sob o badge; a trincheira (S8) é um retângulo
  escuro na areia visto de cima; os ~1 s de voo `riseSE → finalEast` (S8) mostram só topos de platô; a transição S1→S2 é um
  corte de 6 quadros por cima das paredes do Siq (acima de 80 m, sem cruzar rocha).
