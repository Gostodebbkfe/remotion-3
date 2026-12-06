# Status de produção — A Muralha da China à noite (Short 90 s)

> Vídeo 3 (tema escolhido pelo usuário: "Murralha da china" → Muralha da China; ângulo travado: à noite, fogueiras
> de sinalização). Mesmo motor dos vídeos 1–2 (`../cristo-redentor-2/`), conteúdo novo. Processo em duas fases:
> Fase 1 (pesquisa → roteiro → plano de cenas → storyboard) para aprovação, depois Fase 2 (build → render → entrega).

## Estado atual (2026-12-04) — FASE 2 CONCLUÍDA, ENTREGUE PARA REVISÃO

**Fase 1 aprovada em 2026-12-04 ("pode prosseguir").** Fase 2 concluída no mesmo dia: `out/muralha-da-china-noite.mp4`
(1080×1920 · 30 fps · 2700 frames · 90,00 s · −14,0 LUFS · −1,4 dBTP · 68,6 MB). Render completo (2 h 18 min),
revisão quadro a quadro do MP4 final (varredura de 37 quadros + folha de contato), correção do rótulo da lupa na
cena 6 com render de segmento e remontagem (`v2`), loudnorm, audiocheck, folha de contato, README. A v1 fica em
`out/muralha-da-china-noite-v1.mp4`. Preview: porta 3000 = player HTML5 do MP4 final; Studio na 3001.

| Etapa | Status |
| --- | --- |
| Fase 1: pesquisa (fontes em `roteiro.md` §5), `narration.json` (216 palavras), `roteiro.md`, `scene-plan.ts`, storyboard | ✅ aprovada 2026-12-04 |
| Narração TTS (voice-00) → `prepare_vo_local.py --cap-sentence 0.30 --cap-comma 0.20` → `vo.json` (89,48 s) | ✅ |
| Cortes reais (frames): 0 · 313 · 666 · 935 · 1288 · 1660 · 1979 · 2265 · 2700 | ✅ |
| Motor 3D: `Ridge`, `Wall` (tijolo ↔ terra socada, corte), `Towers`, `Fire`, `People`, `Gate`, `Capital`, `Sea`, `Atmosphere`, `Lighting`, `Background`, `World` | ✅ |
| Camadas 2D: `Scene01…08.tsx` + `common.tsx` (`InfoPanel`, `Tag`, `LocationCard`, `DimLine`, `ScaleBar`) + `WorldLabel` | ✅ |
| `sfx.py` + 8 timbres (fire-low, ignite, crackle, boom, gallop, paper, gate, crowd) → 44 WAVs; `check-audio.py` corrigido (lê as chamadas `sfx("…")`/`narration("sN")`) → 32 arquivos citados, 0 faltando | ✅ |
| `music.py` reescrito (92 BPM, pentatônica de Ré → Fá no "Hoje"; momentos presos a palavras da `vo.json`); `HAS_MUSIC=true` | ✅ |
| Revisão por stills (smoke1–6, ov1–ov5) e correções (câmera da s1, painel da s4, rótulos da s5/s6, portão/manchus/turistas da s8, flash "hoje" curto) | ✅ |
| Render completo (2700 frames, 2 núcleos, 2 h 18) → varredura do MP4 → segmento da cena 6 + remontagem (v2) → `loudnorm.py` → `audiocheck.py` → folha de contato → README | ✅ |
| Revisão do usuário | ⏳ aguardando |

## Decisões e correções da Fase 2

- **Horda na cena 1:** em plano fechado a crista esconde o centro da horda; o rótulo "HORDA" foi removido da s1
  (a horda aparece visualmente na s3, `relayFar`). `hookWide2` deslocada para orbitar à direita ([2,12,0]) para a
  coluna surgir no horizonte durante o avanço.
- **Cena 4 (terra socada):** a pose `earthWall` ficou em orbit([−2,13,0],34,−35,8) depois de três retentativas; o
  painel **VÁRIAS MURALES, 2 MIL ANOS** tinha título "DINASTIAS" e agora some com `dynasty.hide` (o fade estava
  invertido: `opacity={(1-hide)*…}` → `hide*…`).
- **Cena 5:** rótulos PEDRA · BASE / TIJOLO ancorados a oeste da torre (x −8,5) com offsets negativos para não
  saírem pela borda direita; o "TIJOLO," fantasma visto em f1380 é a **legenda palavra a palavra** (destaque da
  narração), não um rótulo duplicado — mantido.
- **Cena 6:** o Tag "PEDRA · TIJOLO · MIOLO" saía antes da lupa; título da lupa em uma linha ("ARGAMASSA
  (ESQUEMÁTICO)" → "COM ARROZ: CRISTAIS PEQUENOS"). No MP4 final o título colidia com a cota "≈ 7,5 m" → movido
  para cima da lupa; cena re-renderizada (quadros 1660–1978) e remontada com ffmpeg (v2).
- **Cena 8:** alvo do portão deslocado para dentro do túnel (z 3) e azimute reduzido (fachada mais frontal);
  manchus com 16 cavaleiros, coluna fechada, cores mais claras + tochas em pontos aditivos + luz quente no túnel
  (somem no escuro); turistas ~1,4× para ler de longe; `todayWide` mais perto (28). Flash "hoje" encurtado para
  ~0,3 s (3 frames subindo, 6 caindo, opacidade 0,85).
- **Luz da noite** um pouco mais alta (ambient 0,26 · hemi 0,65 · key 0,7) para o tijolo ler em close.
- **Quadro escuro em "221 a.C." (cena 4):** é a `LocationCard` com fundo `#0b1a2e` (cartão de título, mesma
  gramática do vídeo 2), não falha de iluminação — verificado com `cam-probe` (câmera já em `earthWall`, dia).
- **Ficha "E A PRÓXIMA…" (cena 3)** encosta na borda esquerda porque a T0 está fora de quadro em `relayWide`
  (limitação conhecida); fica ~2 s, legível.
- Render: 4,6 s/quadro nas cenas noturnas (fogueiras + luzes pontuais) e 1,8–3 s/quadro nas diurnas — 2 h 18 no
  total; `check-audio.py` agora lê as chamadas `sfx("…")`/`narration("sN")` de `scenes.ts` (32 arquivos, 0 faltando).

## Observações

- `prepare_vo_local.py`: os tempos por palavra são **estimados** por casamento de pausas (não há alinhamento
  forçado) — declarar na entrega.
- TTS de nomes próprios ("Shanhaiguan", "Jiayuguan", "Hushan") conferido por audição/`words-probe`; se o usuário
  ouvir algo estranho, regerar só a fala correspondente (`generate_speech`) e rodar `prepare_vo_local.py` de novo.
- Preview: porta 3000 = player HTML5 do MP4 final (`scripts/preview-mp4.mjs`); Studio na 3001.
- O vídeo 2 pode ser re-mixado com os SFX (que não entraram na mixagem dele) sem re-renderizar — só se o usuário pedir.
