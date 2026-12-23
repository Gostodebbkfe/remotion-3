# Status de Produção — Por que o prédio não cai no terremoto

- **Estado atual:** `ENTREGUE v2 — MP4 normalizado + correção de z-fighting no corte do solo (2026-12-23)`
- **Versão do roteiro:** 1.0 aprovada pelo usuário (`roteiro.md`); narração integral apresentada antes da produção.
- **Entrega:** `predio-no-terremoto.mp4` — 1080×1920 (9:16), 30 fps, **112,0 s / 3360 frames**, H.264 + AAC 48 kHz estéreo, 81,7 MB, loudness −14 LUFS / pico −1,45 dBFS (sem clipping).
- **Voz:** `voice-00` (10 falas geradas, aparadas com `vo_energy.py`, total de narração 101,27 s; cortes derivados da voz real).
- **Trilha:** `scripts/music.py` — 112,0 s exatos, 10 seções reancoradas nos momentos certos (TRANCO 3,86 s, MEXICO 21,99, DESABA 28,84, DUCTIL 35,08, XBRACE 50,42, CALOR 62,32, ISOLAR 67,18, DESLIZA 75,89, CONT 85,84, TEST 99,57, FINAL_HIT 109,28).
- **Efeitos:** 31 WAVs da biblioteca do morro (64 cues no roteiro) — todos presentes em `public/audio/sfx/`.
- **Render:** `remotion render` com chromium-remotion + `--gl=angle`, 3360/3360 frames, ~80 min em 2 cores; depois `loudnorm.py` (duas passagens, vídeo copiado sem reencode).

## Checklist da Fase 1 (concluído em 2026-12-22)

1. [x] Pesquisa do tema (4 buscas: estrutura resistente, isolamento de base LRB, México 1985, NBR 15421).
2. [x] Narração escrita (10 falas, 237 palavras, ciclo problema → solução com CTA final "Comenta 10 pro próximo vídeo!").
3. [x] `scene-plan.ts` com geometria (GEO), poses (`P.*` + continuidade `SH.a`–`SH.i`), animações, badges, destaques, legendas e cues de áudio.
4. [x] Validação: `tsc --strict` limpo; importação roda as verificações (soma de 3360 frames, câmera contínua, âncoras de palavra, ranges de badge, animações não invertidas).
5. [x] `roteiro.md` (briefing, tabela cronológica, state/props, áudio, critérios e fontes).
6. [x] `production-status.md` (este arquivo) — aprovação obtida do usuário.

## Checklist da Fase 2 (concluído em 2026-12-23)

1. [x] TTS com `voice-00` (10 falas) + tempos por palavra (`vo-timings.json`) e cortes derivados da voz real.
2. [x] `scene-plan.ts` → `src/data/scenes.ts`; mundo em `components/world3d.ts` + `Labels.tsx` (quarteirão em corte com camadas, prédio de tijolo com lag/colapso, pórtico moderno com mancais LRB, amortecedores, fosso, fissuras, ondas e setas de inércia).
3. [x] Trilha de 10 seções reancorada na voz real; 31 sfx; normalização −14 LUFS.
4. [x] Storyboard (11 stills conferidos: abertura, solo mole, colapso, pórtico, X, amortecedores, mancais, fosso, teste final, CTA).
5. [x] Render + verificação (frames exatos 104,0 s e 108,6 s conferidos contra os dados; áudio sem clipping) + entrega do MP4.

## Decisões registradas

- Tema escolhido pelo usuário entre 10 sugestões (fila: casa afunda, piscina, enchente, telhado, vento, ponte, muro, terremoto ✓, árvore, asfalto).
- Mesma receita do morro aprovada ("gostei, seguindo desse jeito"): voz `voice-00`, 10 cenas com CTA final, estrutura problema → solução, badges/setas/corte 3D.
- Duração final **112 s** (cláusula da voz real); a hipótese de 115 s foi descartada após medir os cortes.
- O prédio antigo desaba na cena 3 e vira ruína permanente — contraponto no teste final (mesmo tremor, prédio novo de pé).
- Solo em corte com a camada mole (antigo leito de lago) — gancho visual do caso do México 1985.
- Brasil só na cena 9 (NBR 15421, zona 0); fecho "terremoto não se prevê: se projeta".
- Sem pessoas em cena; materiais opacos; superfícies não coplanares; legendas e badges só com fade.
- Nenhum serviço pago de voz sem autorização explícita.

## Bloqueios resolvidos na Fase 2

- **v2 (2026-12-23): z-fighting no corte do solo corrigido.** A caixa da camada firme tinha limites iguais (`[bottom+1.6, rockAt(0)]` = [−3,4, −3,4]) — plano degenerado coplano com o topo da rocha, que piscava marrom↔cinza a cada frame (especialmente nos planos amplos das cenas 9–10) e deixava um buraco na camada firme real. Corrigido para `[rockAt(0), softAt(0)]` = [−3,4, −1,8]. Detector de flicker (alternância frame-a-frame): 99,8 s 0,321→0,020; 104,5 s 0,264→0,006; 90,0 s 0,216→0,005 (resto = legendas/setas em movimento). Re-render completo + loudnorm refeito.
- Cópia do clone do morro veio com `node_modules/zod` incompleto (faltava `v4/core/checks.cjs`) → quebra do webpack (`export 'nonnegative' not found`); re-copiado o pacote inteiro.
- Entrega de imagens de QA do ambiente embaralhava arquivos; contornada com filmstrips carimbados, mapas ASCII de flicker e extração de frames exatos do MP4 final.
