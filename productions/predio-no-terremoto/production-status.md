# Status de Produção — Por que o prédio não cai no terremoto

- **Estado atual:** `AGUARDANDO APROVAÇÃO DO ROTEIRO (Fase 1 concluída) — storyboard e renderização não iniciados`
- **Versão do roteiro:** 1.0 (`productions/predio-no-terremoto/roteiro.md`)
- **Plano de dados:** `productions/predio-no-terremoto/scene-plan.ts` — 10 cenas, 115 s (3450 frames), validado na importação (`tsc --strict` + verificações internas).
- **Entrega:** ainda não há MP4. Este é o gate de aprovação da skill: nada de storyboard/mundo/render antes do roteiro aprovado.
- **Formato planejado:** 1080×1920 (9:16 vertical), 30 fps, 115 s (3450 frames), H.264 + AAC 48 kHz estéreo, loudness alvo −14 LUFS / −1 dBTP.
- **Voz:** `voice-00` (a escolhida pelo usuário no vídeo "construir no morro"; Piper rejeitado por erros de português). Narração estimada em 237 palavras; tempos por palavra calibrados com as 10 falas medidas do morro (0,0947 s/letra + 0,833 s por pausa) — folga mínima de 0,48 s por cena. Os cortes definitivos serão derivados da voz real na Fase 2.
- **Efeitos e trilha:** planejados com a mesma receita do morro (`scripts/sfx.py` com a biblioteca de 31 WAVs; `scripts/music.py` com 10 seções de 115 s). Só serão gerados após aprovação.
- **Render:** não iniciado. Previsão de método (idêntico ao morro): `--gl=swangle --browser-executable=/tmp/tools/bin/chromium-remotion --concurrency=2 --crf=17`, sem GPU, depois `loudnorm.py`.

## Checklist da Fase 1 (concluído em 2026-12-22)

1. [x] Pesquisa do tema (4 buscas: estrutura resistente, isolamento de base LRB, México 1985, NBR 15421).
2. [x] Narração escrita (10 falas, 237 palavras, ciclo problema → solução com CTA final "Comenta 10 pro próximo vídeo!").
3. [x] `scene-plan.ts` com geometria (GEO), poses (`P.*` + continuidade `SH.a`–`SH.i`), animações, badges, destaques, legendas provisórias e cues de áudio.
4. [x] Validação: `tsc --strict` limpo; importação roda as verificações (soma de 3450 frames, câmera contínua, âncoras de palavra, ranges de badge, animações não invertidas).
5. [x] `roteiro.md` (briefing, tabela cronológica de 7 colunas, state/props, áudio, critérios e fontes).
6. [x] `production-status.md` (este arquivo).

## Checklist da Fase 2 (após aprovação)

1. [ ] TTS com `voice-00` (10 falas) + tempos por palavra (`vo-timings.json`) e cortes derivados da voz real.
2. [ ] `scene-plan.ts` → `src/data/scenes.ts`; mundo em `components/world3d.ts` + `World.tsx` (quarteirão em corte, prédio de tijolo, pórtico moderno, mancais, fosso).
3. [ ] Efeitos (31 WAVs) e trilha de 10 seções; normalização −14 LUFS / −1 dBTP.
4. [ ] Storyboard (stills de enquadramento) para conferência antes do render.
5. [ ] Render + verificação de frames + entrega do MP4.

## Decisões registradas

- Tema escolhido pelo usuário entre 10 sugestões (fila: casa afunda, piscina, enchente, telhado, vento, ponte, muro, terremoto ✓, árvore, asfalto).
- Mesma receita do morro aprovada ("gostei, seguindo desse jeito"): voz `voice-00`, 10 cenas com CTA final, estrutura problema → solução, badges/setas/corte 3D.
- Duração 115 s (o morro v2 ficou em 112 s): a voz nova é mais pausada e o tema carrega mais termos técnicos; o ritmo segue a calibração medida, não uma meta de palavras por minuto do Piper.
- O prédio antigo desaba na cena 3 e vira ruína permanente — serve de contraponto no teste final (mesmo tremor, prédio novo de pé). Não há terceiro prédio de comparação: a comparação é ruína vs. moderno.
- Solo em corte com a camada mole (antigo leito de lago) destacada — é o gancho visual do caso do México 1985.
- Brasil entra só na cena 9 (NBR 15421, zona 0, risco baixo mas projeto sério); o fecho é "terremoto não se prevê: se projeta".
- Sem pessoas em cena; materiais opacos; superfícies não coplanares; legendas e badges só com fade.
- Nenhum serviço pago de voz sem autorização explícita (edge-tts segue bloqueado nesta rede).
