# Status de Produção — Por que a represa não estoura

- **Estado atual:** `ENTREGUE — v1 publicada (MP4 1080×1920@30, 108,0 s, loudnorm −14,07 LUFS)`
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
