# production-status — EP01 "O dia em que tudo parou"

**Status: AGUARDANDO APROVAÇÃO — planejamento completo entregue; áudio, animação e MP4 NÃO gerados.**

**Histórico:** v1 (`253b61d`) → v2 com os 6 ajustes (`975db17`) → referência oficial do Bryan
(`402b27d`) → **v3** — desenvolvimento final do EP01: roteiro completo com planejamento visual
detalhado das 6 cenas (os 7 campos por cena), novo final ("algo terrível aconteceu, sem explicar"),
faixa 75–85 s validada (80,0 s), estilo cinematográfico realista (conflito com a escolha anterior
de ilustração sinalizado em `roteiro.md` §13.7), plano de áudio consolidado.

## Entregas desta etapa (Fase 1 — preparação e planejamento)

- `roteiro.md` (**v3**) — roteiro completo: briefing, tabela cronológica, **planejamento visual
  detalhado cena a cena** (cenário/iluminação, posição/expressão, câmera, movimentos corporais,
  efeitos visuais, efeitos sonoros, transições), diálogos, narração integral + verificação de
  duração, identidade visual, plano de áudio, ficha de continuidade, 10 critérios de aceite,
  sinalizações e registro de ajustes.
- `scene-plan.ts` (v2) — linha do tempo em frames (6 cenas, **2400 frames = 80,0 s** @ 30 fps) com
  tipos do contrato `references/scene-plan-contract.md`; cortes PLANNED; áudio sempre
  `status: "planned"`.
- Este arquivo.

## Leituras obrigatórias executadas

- `serie-bryan/BIBLIA-DA-SERIE.md`, `serie-bryan/TEMPORADA-1.md`,
  `serie-bryan/INSTRUCOES-PARA-ARENA.md` — integrais, via fetch de `origin/serie-bryan` sem troca
  de branch (sessão permanece em `arena/b4e0a6ed-remotion-3`).
- `ARENA_AGENT.md` (raiz) e `references/scene-plan-contract.md` — integrais.

## Verificações executadas (somente estas)

| Check | Resultado |
| --- | --- |
| `npx tsc --noEmit` em `examples/poco-artesiano` | ✅ TSC_OK |
| `scene-plan.ts` v1: `tsc --strict --skipLibCheck` + validação de continuidade em runtime | ✅ 6 cenas / 2340 frames |
| Cálculo de duração × narração (modelo 155 wpm + 0,30 s/frase) | ✅ v2: 123 tokens, fala 51,5 s em 80,0 s — todas as cenas com folga (menor: S4 1,5 s); margem 10,0 s p/ 90 s |
| Composição `PocoArtesiano` | 1080×1920, 30 fps (formato-alvo nativo) |
| `voiceover_piper.py --help` + modelo `pt_BR-faber-medium` | ✅ CLI OK; `.onnx` 63.201.294 B + config |
| `ffprobe`/`ffmpeg` + wrapper Chromium; font-mirror :8443; Studio :3020 | ✅ |
| Branch `serie-bryan` no remoto (`c6a490e`) | ✅ fetch OK |

Validações de render/bundle de sessões anteriores (registradas, não repetidas): `remotion bundle` ✓;
composições `--gl=swangle` exit 0 (1350 frames) ✓; E2E TTS→`prepare_vo`→`audiocheck`→ffprobe ✓.

## NÃO executado (por instrução)

- ❌ Nenhum render/still; ❌ nenhuma narração definitiva do EP01; ❌ nenhum arquivo técnico alterado
  (apenas `productions/serie-bryan-ep01/*`); ❌ nenhum documento da branch `serie-bryan` alterado.

## Pendências

1. **Aprovação final** do roteiro v2 e do plano de cenas (única pendência restante).

## Resolvido nesta iteração

- **Imagem de referência de Bryan RECEBIDA** do usuário e salva em
  `serie-bryan/referencias/perfil-personagem-bryan.png` (1774×887 RGB, 2.413.113 B, sha256
  `8dd1080139e5318f5d053a04cddeab132b08479f079399d2292d57ad93c6539c`). Folha traz 3 ângulos
  (frente/3-4/perfil), 6 expressões aprovadas, paleta e traaje — todos extraídos para o roteiro §7.1.

## Decisões registradas

- **Abordagem visual: ilustração sombria** (escolha do usuário). Tensão sinalizada com a bíblia §6
  ("fotografia realista") — mantemos paleta/composição/luz da bíblia dentro do estilo ilustrado
  (roteiro §11.7).
- **Voz:** Piper `pt_BR-faber-medium`, ~155 wpm (`--length-scale 1.5`).
- **Ajustes v2 aplicados:** S5 sem regra ("Medo sem nome"), S6 misterioso, ameaça invisível em
  todos os frames, silêncio ~1,5 s mantido, aparência de Bryan literal, duração recalculada
  (78,0 → **80,0 s**, S6 8→10 s p/ cartela).

## Próximos passos SOMENTE após aprovação final

1. Receber a imagem de Bryan (`serie-bryan/referencias/`); confirmar a versão aprovada.
2. Ler `references/pipeline-fase2.md` integralmente.
3. Gerar narração (`voiceover_piper.py`, faber, `--length-scale 1.5`); realinhar cortes com
   `prepare_vo.py`; validar com `audiocheck.py` e ffprobe.
4. Produzir as cenas em ilustração; revisar stills, legendas e continuidade.
5. Renderizar MP4 vertical 1080×1920/30 fps (≤90 s) e validar com ffprobe.
6. Marcar `CONCLUÍDO` somente com o MP4 existente e verificações essenciais aprovadas.
