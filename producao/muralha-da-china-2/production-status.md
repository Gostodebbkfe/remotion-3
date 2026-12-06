# Status de produção — A Muralha da China: como e por que foi construída (Short 90 s) — v2

> Vídeo 3 **v2**. A v1 (`../muralha-da-china/`, "A Muralha da China à noite") foi entregue e teve o ângulo
> **rejeitado** ("ficou muito aleatória, soltou muita informação aleatória"). A v2 refaz o vídeo com uma espinha
> única — **como a Muralha foi construída e por que** — no mesmo formato e processo (Fase 1 para aprovação → Fase 2).
> Diretório novo, copiado da v1 com `cp -a` (motor 3D, cenas, scripts e os 44 SFX); a v1 fica intacta.

## Estado atual (2026-12-04) — **ENTREGUE + 2ª revisão pós-entrega aplicada** (Fase 1 aprovada · Fase 2 concluída)

**Entrega:** `out/muralha-da-obra.mp4` — 90,00 s · 2700 quadros · 1080×1920 · 30 fps · 78,2 MB · **−14,0 LUFS** · pico real −1,5 dBFS · LRA 2,0.
Folha de entrega: `out/muralha-da-obra-sheet.png` (19 quadros-chave + cortes). Prévia: porta 3000 · Studio: porta 3001.

**Capa (thumbnail, 2026-12-05):** `out/muralha-da-obra-thumbnail.png` (1080×1920, 1,6 MB) + `.jpg` (263 KB). Quadro 2200 do vídeo (cena 7, portão + turma)
com título/selo/série sobre degradê; composição `Thumbnail` (`src/Thumbnail.tsx`), `scripts/thumbnail.mjs` (`FRAME`/`OUT` para variantes; `inputProps` precisa ir
em `getCompositions` **e** `renderStill`). Variantes em `out/thumb/`. Vídeo, narração e cortes **não** foram alterados.

**2ª revisão (pedido do cliente depois da 1ª): narração, cortes e duração intactos; segmentos re-renderizados: 862–2293 (cenas 4–7).**

| Pedido | O que mudou |
| --- | --- |
| "Na parte em que existe a celebração, remova" | A celebração da 1ª revisão (povo, bandeiras, confetes, etiqueta, trilhas `celebrate`/objeto `celebration` e o floco de taikos/gongo/coro na trilha) foi **removida por completo**; a cena 4 voltou ao que era na entrega original nesse trecho. `Celebration.tsx` apagado. |
| "Melhore a qualidade dos camponeses chegando na muralha no 0:37" | Novo `src/components/WorkerFigure.tsx`: figura instanciada com pernas, túnica com braços, cabeça, chapéu de palha, cesta nas costas e pilão, cor de túnica por instância (7 tons). Os camponeses da cena 4 (`People.tsx`, 132 figuras) agora **chegam continuamente**: entram pelo sul (z 7,2, fora do quadro), sobem a encosta até o pé do muro e seguem ao longo dele, com balanço de caminhada; 1 em 4 fica no topo com pilão. Antes eram cubos amarelos (só a cesta aparecia). |
| "Adicione mais trabalhadores e ajuste as camadas em TERRA SOCADA" | Turma de pilões de 4 → **8** (`RammerCrew`, duas fileiras de 4 dentro das formas). Bloco de terra socada refeito com **camadas horizontais** (como na técnica real; antes acompanhavam a rampa), 5 camadas de tons claro/escuro alternados com juntas escuras, **base de pedra** onde a crista é mais baixa, formas baixas na metade leste com a terra solta e a turma, metade oeste pronta com as camadas de frente. Câmera `hangtuClose` = `orbit([-12.3, 17.1, 0], 14, 325, 22)`. Rótulos 2D apontam para pilões, camadas e formas. |
| (consistência) | Os carregadores da trilha na cena 7 (`Carriers`) passaram a usar a mesma figura (`WorkerFigureSet`), com deslocamento lateral para a fila não ficar em linha única → cena 7 re-renderizada. Cena 6 re-renderizada porque a turma de pilões agora continua nos primeiros quadros (objeto `crew` também na cena 6; some junto com as camadas) e a encosta do corredor do voo até o corte Ming fica sem figuras (nada gigante em primeiro plano durante a câmera). |

Re-render dos segmentos → partes intactas re-codificadas CRF 16 do bruto anterior → `concat` com filtro CRF 17 (4 partes) → `loudnorm` → `audiocheck` (0 amostras ≥ −0,1 dBFS) → varredura + folha regeradas. A entrega original (pré-revisões) está em `out/muralha-da-obra-v2-entregue.mp4`.

**Declarações da revisão:** (7) as figuras são estilizadas (low-poly, sem rostos); o número de camadas mostradas (5, grossas) é didático — na técnica real as camadas são bem mais finas (≈ 13–18 cm), espessura exagerada para ler no quadro. (8) A base de pedra sob o trecho em obra é uma simplificação cenográfica (fundação do trecho na rampa).

| Etapa | Status |
| --- | --- |
| **Fase 1** (pesquisa, `narration.json`, `roteiro.md`, `scene-plan.ts`, storyboard, README/status) | ✅ aprovada 2026-12-04 |
| VO: `generate_speech` ×8 → `vo-raw/`; `prepare_vo_local.py --cap-sentence 0.30 --cap-comma 0.20` → `vo/` + `vo.json` REAL (85,9 s; cortes **0 · 259 · 583 · 862 · 1262 · 1567 · 1914 · 2294 · 2700**) | ✅ |
| Plano ajustado à mão ao enquadramento real; `plan-probe.ts` → 0 problemas | ✅ |
| 3D de dia: `People.tsx` (horda de dia; trabalhadores com pilões), `Towers.tsx` (`beacon.on`), `World.tsx`, `wallConstants.ts`; novas `Site.tsx` (trilha, carregadores, burros, formas), `Caravan.tsx` | ✅ |
| `Scene01–08.tsx` v2 (`KmBar`, rótulos, painéis, cotas, lupa); `LocationCard` virou cartá compacto (sem tela cheia); `theme.ts` palavras-chave | ✅ `tsc`/`eslint` OK |
| Stills 1:1 revisados (4 rodadas, câmera sondada) | ✅ |
| `music.py` v2 (motivo de pilão, 96 bpm) → `music.wav` 90 s; `check-audio.py` → 0 faltando | ✅ |
| Render completo (62 min) → correção de 2 pontos (intertítulo da s4; rótulo s6) por **render de segmentos** (s4: 862–1261, s6: 1567–1913) + concat com re-codificação CRF 17 → `loudnorm.py` → `audiocheck.py` (0 amostras ≥ −0,1 dBFS) → varredura 37 quadros + folha | ✅ |
| Prévia :3000 + Studio :3001 apontados para a v2 (as da v1 foram encerradas) | ✅ |

**Declarações de entrega:** (1) VO = TTS 24 kHz reamostrada; os tempos por palavra em `vo.json` são **estimados por casamento de pausas**, não alinhamento forçado — legendas palavra a palavra podem adiantar/atrasar ~0,1 s. (2) As imagens do storyboard são conceitos aprovados, não quadros finais; o enquadramento final foi definido no diorama real. (3) "Burros ajudavam" (s7) é relato tradicional (2 fontes), declarado em `roteiro.md` §5. (4) O portão da s3 não é nomeado; caravana = esquemática (rotulada em tela). (5) Cotas do corte Ming (≈ 7,5 · 6,5 · 5,8 m) = Badaling, figuras com ≥ 2 fontes. (6) A trilha usa um motivo de pilão como assinatura (efeito `thud` + tom), não gravação real.

## Decisões da Fase 1 (v2)

- **O que saiu** (de propósito, por servir a "informação aleatória"): mito do espaço, contador de visitantes de
  Badaling, 1644/portões abertos aos manchus, tabela do código de fogo, sentinela como fio, noite de lua.
- **O que ficou:** o diorama (cordilheira + muralha na crista + portão a leste + mar + capital ao sul + estepe/horda
  ao norte), a muralha que troca de material (`wall.era`), o corte transversal + lupa da argamassa, trabalhadores
  na crista — tudo **de dia**.
- **Rebalanceamento dos cortes:** a primeira distribuição ([10, 9.5, 10.5, 13, 11, 13.5, 12.5, 10]) deixava o fecho
  (s8, 28 palavras) em 10 s = 168 wpm — arriscado para "Agora você sabe". Nova: [10, 9, 10, 12.5, 10.5, 13, 12, 13]
  (s1–s3 tinham folga: 126–131 wpm). Cortes em frames: **0 · 300 · 570 · 870 · 1245 · 1560 · 1950 · 2310 · 2700**.
- **Continuidade entre cenas:** as trilhas ausentes de uma cena seguram o último valor (`evaluateTrack` resolve
  globalmente) → fogueira/fumaça da s7 seguem acesas na s8, carregadores ficam parados na trilha, trabalhadores
  permanecem na crista (pontos na plano geral). Só `cut.reveal` e `loupe.open` são fechados explicitamente para não
  "pular" no corte s6 → s7.
- **Câmera:** todas as poses são de dia e contínuas (última chave = primeira da seguinte); `hangtuClose` com
  elevação 12° para a câmera ficar acima do topo do muro e enxergar os pilões; `cutAway`/`mortarClose` idênticas às
  aprovadas na v1 (o corte mostra x > CUT_X, então a câmera fica a leste).
- **Rigor:** "burros ajudavam" (s7) é relato tradicional em 2 fontes — declarado em `roteiro.md` §5 com troca
  sugerida ("bois e carroças nos vales") se o usuário quiser rigor absoluto; o portão da s3 **não é nomeado**
  (a Rota da Seda cruzava os passos do oeste); 300 mil homens = ordem de grandeza mais citada (fontes vão até 1,5 mi).
- **Gerador do plano:** `scripts/gen-plan-v2.py` foi usado uma vez para produzir `scene-plan.ts`; a partir da
  aprovação o plano é editado à mão (o gerador não faz parte do pipeline). `sync-plan.py` teve o cabeçalho
  (título, imports) atualizado para a v2.

## Se precisar de alterações

- Legenda/rótulo: editar `src/scenes/Scene0N.tsx` → `npx tsc --noEmit` → still do quadro (`node scripts/stills.mjs <f>`) → render **do segmento** (`--frames=A-B`, limites = cortes) → extrair as outras partes com re-codificação CRF 16 → `concat` com filtro (CRF 17) → `loudnorm.py` → `audiocheck.py` → folha.
- Narração: mudar `scripts/narration.json` implica refazer VO, `vo.json`, plano (`sync-plan.py` + `plan-probe.ts`), trilha (`music.py`, âncoras por índice de palavra) e o render completo.
