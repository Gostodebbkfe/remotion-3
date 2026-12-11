# Machu Picchu (vídeo 9) — status de produção

## Fase 1a — roteiro + narração (2026-12-09)
- [x] Scaffold do projeto (scripts/pipeline copiados do Taj v2.2: render/stills/loudnorm/QC/preview, PNG, SSAA 2×)
- [x] `roteiro.md`: 8 cenas, ~231 palavras, fontes (Wright/ASCE via NOVA-PBS, MDPI Water 2021, WaterHistory, UNESCO) e simplificações declaradas
- [x] Narração voice-05: 8 clips `vo-raw/` → `prepare_vo_local.py` → `vo/` + `src/data/vo.json` (85,85 s de fala, timeline 89,45 s)
- [x] NUM_WORDS do prepare_vo estendido (1450, 2.430, 1550, 1911, 1983)
- [ ] `scripts/gen-plan-machu.py` (cenas, cortes, câmeras, trilhas) — `scene-plan.ts`/`scenes.ts` ainda são placeholder do Taj
- [ ] Trilha `music.py` (pentatônica andina) + `sfx.py` (vento, chuva, água, pedra, tremor, floresta)
- [ ] Motor 3D (`src/components/`) e overlays (`src/scenes/`)
- [ ] Storyboard para aprovação
- [ ] Render + QC + folha + capa + commit de entrega

## Fase 1b — motor 3D v1 (concluído)
- Componentes: Terrain (crista, terraços N/S, pedreira, floresta, falhas/rota), City (muro, praça,
  30 edifícios c/ palha, Templo do Sol, Intihuatana, muro-demo), Water (nascente, canal 749 m,
  16 fontes em vala, drenos), Underground (testemunho de camadas + drenos + vista explodida no s8),
  People (construtores/turistas), Effects (névoa, chuva, poeira sísmica, fantasma de deslizamento).
- Trilhas convertidas p/ alvo único (faults, route, rain, cut) após bug de semântica on/off.
-Storyboard: storyboard/sheet-v1.png (16 quadros, 8 cenas) — aguardando aprovação.

## Fase 2 — render + QC (concluído, v1)
- Render completo: 2700 quadros em 6468 s (1h48), concurrency=1 → out/machu-raw.mp4 (25,7 MB).
- Loudnorm: input −18,35 LUFS → out/machu.mp4 (25,0 MB) −14 LUFS; pico −1,45 dBFS; 0 amostras ≥ −0,1 dBFS.
- RMS por segundo: −14 a −22 dBFS (dinâmica consistente com a série).
- flicker-probe (900–1020 e 2500–2620): holds limpos (diff 0,00–0,08, sem pops); picos apenas em
  movimentos de câmera e springs de badges (aliasing de movimento, aceitável).
- delivery-sheet: out/delivery-sheet.png (44 quadros) — sequência contínua, sem quadros pretos/quebrados.
- Thumbnail: out/machu-thumbnail.png (1080×1920).
- Áudio: 30 arquivos citados como ready (8 VO + 21 SFX + trilha).

## v2 — overlays 2D + câmeras (re-render concluído)
- Motivo: v1 foi renderizado com Scene01-08 vazios (sem overlays 2D) e com câmeras wide
  ocluídas pelos cones dos picos (gancho abrindo em "parede verde", s7/s8 idem).
- v2: overlays 2D nas 8 cenas (InfoPanel por cena, Tags projetadas em falha/rota/dreno/fonte
  imperial/muro, DimLines de cota, ScaleBar de altitude, ScreenTitles de abertura/fecho);
  câmeras wide movidas para o eixo L-O (hookWide az 90, ridgeHigh az 270, todayWide az 275,
  cityFull az 300) — crista abre sem oclusão.
- Re-render: 2700q em 4965 s (1h22); loudnorm −14 LUFS; pico −1,45 dBFS; 30/30 áudios ready.
- flicker-probe 20-140: holds limpos; picos = aliasing do crane c/ planos de névoa (aceito,
  mesma classe do QC v1). delivery-sheet 44q regenerada; thumbnail regenerada.

## v3 — passe de closes (re-render concluído)
- Motivo (user): enquadramentos wide "parecem miniaturas, mal dá pra ver"; gancho devia abrir no
  monumento JÁ CONSTRUÍDO, como nos vídeos anteriores.
- v3: 11 poses de close (45–420 m) no gen-plan: hookWide 300 m abrindo em casas+turistas névoa leve,
  cutEast 260 m no testemunho, terrSide 260 m sobre terraços, quarryClose 95 m, wallClose 48 m,
  springView 230 m, fountClose 55 m, ghostCut 300 m; névoa do hook 4 → 0,55.
- Re-render: 2700q em 5158 s (1,91 s/f); loudnorm −14 LUFS (input −18,35 / tp −2,51 / lra 2,30);
  pico −1,45 dBFS; sheet 44q + thumbnail regenerados.
- flicker-probe 300–420 (v3): 54 pops >400 px — diagnosticado no v3.1 (abaixo).

## v3.1 — defeitos de perto + flyover s1 (re-render concluído)
- A sheet v3 vista de perto expôs 4 defeitos invisíveis de longe: (1) falhas como X vermelho gigante
  (box 520 m) → box [260, 0.8, 2.6] + opacity 0,5·faults; (2) cauda da s3 e abertura da s4 em encosta
  vazia → cauda s3 em cutEast e s4 abre em cutEast (continuidade) revelando terrSide no meio;
  (3) springView az 175 colocava a câmera DENTRO do cone do Machu → az 80; (4) névoa 0,55 → 0,35.
- flicker-probe 300–420 do v3: spike de 1 quadro em f334 (402k px A→B→A) = a varredura ridgeHigh→
  hookWide (az −90°→+75°, lerp numérico passando por az 0 = sul) MERGULHAVA no cone do Machu
  (z+420, r210, h620). Corrigido com key intermediária flyOver orbit([0,40,0],740,10,60) em W26:
  a varredura passa SOBRE o cume (pior margem +111 m verificada em scripts/debug-clear.ts).
  Transientes restantes na janela = chuva + sweep (conteúdo por design, classe aceita no QC v1/v2).
- Thumbnail: heredado do Taj (textos/pose do espelho d'água) → convertido: pose do gancho v3,
  selo "2.430 M · ~1450 / Machu Picchu · Cusco, Peru", título "COMO MACHU PICCHU FOI CONSTRUÍDA".
- preview-mp4.mjs: carimbo ?v= agora por requisição (mtime em s; antes fixo no boot e com wrap 32-bit).
- Re-render: 2700q em 5348 s (1,98 s/f); loudnorm −14 LUFS; pico −1,5 dBFS; out/machu.mp4 25.536.380 B;
  sheet 44q + thumbnail regenerados; preview :3015 servindo o v3.1.

## v4 — roteiro novo (mitos vs. engenharia) + animações novas (re-render concluído)
- User pediu "refaça tudo: roteiro novo e animações novas" (tema e formato da série mantidos:
  90 s · 8 cenas · 9:16). Voz nova auditionada (voice-06); VO novo processado (85,8 s de fala).
- Roteiro: cada cena abre um mito (badge negativo) e a engenharia responde (badge positivo/info):
  1 lendas (deuses/gigantes/aliens) · 2 mãos humanas + A SUBIDA · 3 subsolo · 4 terraços ·
  5 encaixe/sismo · 6 água · 7 abandono · 8 verdade (1911 guias locais, UNESCO, "não foi magia").
- Cena 2 nova (pedido do user): CORTE TRANSVERSAL da montanha com TODAS as etapas da subida —
  diagrama 2D animado (maciço em corte + estratos + rio) sobre o wide da crista: trilha desenhada
  rio→topo com ponto-operário (trilha climb.draw) e 5 etapas etiquetadas (trilha do rio, pedreira,
  rampas, terraços-plataforma, cidade no topo) + cotas RIO ~2.000 M / TOPO 2.430 M.
  (Tentativas 3D literal falharam: az 90 baixo = face sem detalhes; sul = cone do Machu oclui.)
- Animações novas: linguagem de MAQUETE GIRANDO (cada cena fecha com turn de azimuto, poses "T")
  + ARCO DE LUZ: amanhecer dourado (sun.low) no gancho → dia → tempestade (storm.amount) no
  abandono → crepúsculo no fecho. Overlays 2D reescritos na gramática mito→realidade.
- Render: 2700q em 5288 s (1,96 s/f); loudnorm −14 LUFS (input −18,09 / tp −3,85 / lra 2,00);
  pico −2,0 dBFS; out/machu.mp4 26.998.107 B. flicker-probe: s2 (380–460) limpo; s1 turn limpo;
  s8 2526–2531 = aliasing de movimento do turn c/ pedestres (classe aceita no QC v1/v2).
- Sheet 44q + thumbnail regenerados; preview :3015 com carimbo por requisição servindo o v4.

## v4.1 — correção visual pós-entrega v4: mostrar cada etapa da subida em 3D (re-render concluído)

Reclamação atendida: "continuo vendo miniaturas, pessoas-palito sem animação, a montanha são só explicações".
- `People.tsx`: `Figure` articulada (tronco/cabeça/membros com pivô, ciclo de caminhada, inclinação, carga às costas); modos walk/carry/hammer/photo/stand; operários deambulam; lavradores nos terraços.
- `Ascent.tsx` (novo): trilha de obra em ziguezague SOBRE o chão visível (vale→encosta→pedreira→platô), fitas reveladas por `climb.draw`, fila de 14 carregadores por `climb.walk`, rochas/arbustos de encosta.
- `Terrain.tsx`: topo da caixa do cânion baixado de y=-30 para y=-140 (a saia leste e a trilha estavam enterradas); tampa do platô reduzida a z -110..70 → terraços em degraus com espelhos de pedra ficam visíveis (corrige também s4).
- Cena 2 sem diagrama 2D: montagem de closes 3D por etapa falada (trilha 2,5-7,5 s · pedreira · rampas · terraços · cidade no topo), tags 2D projetadas em cada etapa; closes com `zoom` próprio (FOV 28-38°).
- QC: loudnorm -14 LUFS (input -18,09 / tp -3,85 / lra 2,00), pico -2,0 dBFS; flicker-probe 380-470 e 540-700 sem pops (só movimento/aliasing de arestas aceito); render 4.922 s (1,82 s/f).
- Entrega: out/machu.mp4 26.296.020 B; sheet 44 q; thumbnail regen; preview :3015 com carimbo mtime.

## v5 — virada de estilo + roteiro/VO novos (entrega 2026-12-11)
- Motivo: v4.1 rejeitada ("muito ruim"); usuário escolheu manter o 3D com outro estilo + regravar VO.
- Estilo: texturas canvas (grama/pedra/trilha/modulação de cursos) em terreno/cidade/trilha; luz key
  quente 2.1 #ffdf9e, ambient/hemi reforçados; SceneFog #c9d8ea 300-1100 + 4 nuvens derivando;
  Grade 2D (vinheta quente + soft-light); figuras 1,85x com chapéu e alça de carga; FOV 30 (closes
  preenchem o quadro).
- Roteiro v5 (8 cenas, gancho "2.430 m / duas falhas / 5 séculos" + 6 mitos + fecho "foi engenharia");
  VO regravada voice-06: 85,88 s de fala / 89,48 s de timeline; cues recasados pelos word-starts reais
  (72 cues; cena 2 = 4 etapas casadas com trilha→pedreira→rampas→terraços).
- Poses corrigidas por probe numérico de projeção (trailClose/trailMid/haulClose/quarryClose/
  terrClose/terrSide/springView): closes anteriores apontavam para encosta vazia.
- Render: preset x264 medium era o gargalo com conteúdo texturizado (35 s/f + crash do browser por
  ENOSPC em /tmp); render.mjs ganhou --preset (veryfast) e --disable-dev-shm-usage; render fatiado em
  7 chunks foreground (sessões curtas) + concat -c copy: 2700q / 90,05 s, emendas de áudio limpas.
- QC: loudnorm −14 LUFS (offset −0,06); pico −1,5 dBFS; flicker-probe 600/602 = só movimento
  (cargueiros + sombra), hold 1100/1102 limpo (1 px); delivery-sheet 44 quadros; thumbnail v5;
  preview :3015 servindo out/machu.mp4 novo.
- Commits: 766673f (estilo+roteiro+poses), 2a50333 (preset render), + docs/entrega.
