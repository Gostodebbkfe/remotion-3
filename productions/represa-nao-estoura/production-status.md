# Status de Produção — Por que a represa não estoura

- **Estado atual:** `ENTREGUE — v2 publicada (MP4 1080×1920@30, 108,0 s, loudnorm −14 LUFS; v1 arquivada)`
- **Versão do roteiro:** 1.0 (`roteiro.md`) — narração integral apresentada antes da produção, conforme a regra de aprovação.
- **Plano de dados:** `scene-plan.ts` — 10 cenas, 3450 frames (115 s), 240 palavras, 63 cues de efeito, câmera contínua `SH.a`–`SH.i`.
- **Voz planejada:** `voice-00` (única aprovada pelo usuário; Piper rejeitado). Nenhum serviço pago sem autorização.
- **Trilha:** `scripts/music.py` (linha dos vídeos anteriores), a ser gerada na Fase 2 com os momentos ancorados na voz real.
- **Efeitos:** todos os 63 cues usam WAVs já existentes em `public/audio/sfx/` (31 bibliotecas do morro) — nenhum novo necessário.
- **Próximo passo (após aprovação):** clonar `/tmp/morro` → `/tmp/represa` (cópia integral de node_modules), TTS `voice-00` × 10, tempos por palavra, `scene-plan.ts` → `src/data/scenes.ts`, `world3d.ts` (vale cortado, barragem em seção, reservatório/vertedouro, fundação com cortina e drenos, instrumentação), trilha, storyboard em stills, render 1080×1920@30, loudnorm −14 LUFS.

## Checklist da Fase 1 (em 2026-12-22)

1. [x] Pesquisa do tema (4 buscas: estabilidade de barragens; subpressão/drenagem; vertedouro/borda livre; Itaipu e Tucuruí).
2. [x] Narração escrita (10 falas, 240 palavras, ciclo problema → solução com CTA final "Comenta 10 pro próximo vídeo!").
3. [x] `scene-plan.ts` com geometria (GEO do vale cortado), poses (`P.*` + continuidade `SH.a`–`SH.i`), animações, badges, destaques, legendas e cues de áudio.
4. [x] Validação: importação roda as verificações (soma de 3450 frames, câmera contínua, âncoras de palavra dentro da cena, ranges de badge, animações não invertidas) e `esbuild`+`node` confirmam "IMPORTA E VALIDA — 10 cenas, 3450 frames, 240 palavras, 63 sfx"; `tsc --strict` limpo.
5. [x] `roteiro.md` (briefing, tabela cronológica, state/props, áudio, critérios e fontes).
6. [x] `production-status.md` (este arquivo) — **aprovação pendente**.

## Decisões registradas

- Tema escolhido pelo usuário: **represa** ("Por que a represa não estoura?"), com o **arco** aprovado como vídeo seguinte ("Represa primeiro").
- Mesma receita aprovada ("gostei, seguindo desse jeito"): voz `voice-00`, 10 cenas com CTA final, estrutura problema → solução, badges/setas/corte 3D.
- Duração planejada **115 s**; folga estimada mínima 0,38 s (s8), média 0,60 s — os cortes serão reancorados na voz real na Fase 2 (cláusula do vídeo anterior).
- Arcos das cenas: empuxo (s1), deslizamento (s2), tombamento (s3), subpressão (s4), piping (s5), galgamento/vertedouro (s6), instrumentação (s7), Itaipu/Tucuruuí (s8), Lei 12.334 + cheia de projeto (s9), CTA (s10).
- Geometria herda a lição do z-fighting: camadas com `bottom` exatos (nunca coplanares), gráficos (setas, triângulo, partículas, fluxos) deslocados em `zf + 0,02…0,06`.
- Números oficiais arredondados na fala: Itaipu 196 m ≈ 65 andares; Tucuruí 110 mil m³/s e "mais de 1.800 instrumentos" (1.837 reais).
- Sem pessoas em cena; materiais opacos; superfícies não coplanares; legendas e badges só com fade.
- Nenhum serviço pago de voz sem autorização explícita.

## Riscos/pendências para a Fase 2

- Clonar `/tmp/morro` → `/tmp/represa` com `cp -a` **antes** de qualquer `generate_speech` (lição do zod incompleto).
- `world3d.ts` do terremoto NÃO serve para este tema (mesmo `box()` helper simétrico, mas cenas próprias) — reescrever para o vale cortado, mantendo o anti-z-fighting.
- `music.py` do morro tem âncoras de seção do terremoto (riser `QUEDA−1.4−(CHUVA−0.4)`) — reancorar nos momentos da represa; duração nova 115 s.
- Stills de QA saem em escala 0.5 (540×960) — dividir coordenadas por 2 ao amostrar.


## Fase 2 — produção (2026-12-24)

1. [x] Clone integral `/tmp/morro` → `/tmp/represa` (node_modules completo).
2. [x] Narração `voice-00` × 10 (`s1..s10.mp3`); tempos reais em `vo.json` — VO total **100,65 s**; linha do tempo reancorada: **108 s / 3240 frames** (GAPS 0,6 s, fala termina em 106,50 s).
3. [x] `timing.ts`, `scenes.ts` (10 cenas, 63 cues), `world3d.ts` (vale cortado: reservatório, barragem em seção com soleira/vão/parapeito, cortina+drenos+galeria, piping com filtro, vertedouro com nappe, instrumentação), `Labels.tsx` (rótulos projetados por câmera), `Root.tsx` (id `PorQueARepresaNaoEstoura`).
4. [x] Trilha `music.wav` 108,0 s reancorada nos momentos da represa (EMPURRA → … → FINAL_HIT).
5. [x] `tsc --noEmit` limpo; storyboard em 2 lotes de stills + correções (enquadramentos s2/s3/s9-s10, contorno dourado do caso, fade da subpressão, rótulo RESERVATÓRIO); SFX 20/20 existentes.
6. [x] Render completo 3240/3240 (concurrency 1, gl angle) → `represa-v1.mp4` 46,6 MB.
7. [x] Loudnorm duas passagens → **−14,07 LUFS / −1,41 dBTP**; QA textual de5 frames finais (assinaturas de cor corretas, sem frames pretos).

**Entrega:** `productions/represa-nao-estoura/represa-nao-estoura-v1.mp4` (v1).


## v2 — correção de falta de animação durante a narração (2026-12-24)

**Análise (método):** MP4 amostrado a 4 fps, diferença de pixels por zona (mundo × legendas × badges), limiar mundo<1,0. v1 tinha **5 trechos parados = 13,75 s (12,7%)** + ~6 s de movimento imperceptível (total ~17%), sendo o pior s8 (~8 s) e s3 (4,75 s).

**Causa raiz:** poses de continuidade `SH.x` quase idênticas às poses `P.*` (pernas de interpolação de4-9 s virando movimento <1 px/quadro) + animações pontuais com estados segurados + close em superfícies lisas.

**Correções aplicadas:**
1. **Câmera viva:** novas poses `P.sectionSwing`, `P.case3`, `P.test3`, `P.cta`; `P.sectionClose`/`P.test2`/`P.close10`/`SH.i` reaproximados com Δ real; chaves extras em s3 (W7), s8 (W19), s9 (W17), s10 (W9); easings `linear` nas pernas mortas (sem cauda de `soft`).
2. **s3:** marcador de **centro de gravidade** (trilhas `cg.show`/`cg.pos`) que desce da seção estreita até a base alargada em `W(17,base)→W(24,no)` — casa com a fala "centro de gravidade no lugar certo".
3. **s8:** respiração do contorno dourado (`case.show` 1→0,7→1 em4 ciclos) + **3 pulsos de instrumento** (`instr.pulse` em "vigia", "mais", "1.800").
4. **s9:** **rótulo CHEIA DE MIL ANOS** subindo com `water.level` + **deriva de espuma e brilho da napa** (`spill.phase` 0→0,95).
5. **s10:** **push-in contínuo** no CTA (chave `P.cta` em "Comenta" + `P.close10` linear até o fim).

**Verificação pós-render (mesma métrica):** **0 trechos parados ≥1,5 s** (v1:5). Janelas-mortas do v1 agora: s3#1 média1,40 · s3#2 1,23 · s8#4 **2,64** · s9#6 1,44 · s10#7 1,25 (todas ≥1,0 na maior parte). Percentis do mundo subiram (p50 1,85→2,78). `tsc` limpo; stills de QA confirmaram CG, rótulo e novos enquadramentos.

**Entrega:** `productions/represa-nao-estoura/represa-nao-estoura-v2.mp4` (v2 — vigente).
