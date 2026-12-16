# production-status — EP01 "O dia em que tudo parou"

**Status: AGUARDANDO APROVAÇÃO — implementação e renderização não iniciadas.**

## Entregas desta etapa (Fase 1 — preparação e planejamento)

- `roteiro.md` — roteiro completo do EP01: briefing, tabela cronológica com os 7 campos por cena
  (duração, ação, enquadramento, movimento de câmera, áudio, narração, transições), diálogos,
  narração integral, referências visuais, assinatura sonora, ficha de continuidade, critérios de
  aceite e pontos sinalizados para validação.
- `scene-plan.ts` — linha do tempo em frames (6 cenas, 2340 frames = 78,0 s @ 30 fps) com tipos do
  contrato `references/scene-plan-contract.md`; cortes PLANNED; áudio sempre `status: "planned"`.
- Este arquivo.

## Leituras obrigatórias executadas

- `serie-bryan/BIBLIA-DA-SERIE.md`, `serie-bryan/TEMPORADA-1.md`,
  `serie-bryan/INSTRUCOES-PARA-ARENA.md` — integrais, via `git fetch origin serie-bryan` +
  `git show origin/serie-bryan:…` (sem troca de branch; a sessão permanece em
  `arena/b4e0a6ed-remotion-3`).
- `ARENA_AGENT.md` (raiz) — integral.
- `references/scene-plan-contract.md` — integral (formato do scene-plan e das 7 colunas).

## Verificações técnicas executadas nesta sessão (somente estas)

| Check | Resultado |
| --- | --- |
| `git ls-remote origin` — branch `serie-bryan` existe no remoto | ✅ `c6a490e` (fetch OK) |
| `npx tsc --noEmit` em `examples/poco-artesiano` | ✅ TSC_OK |
| Composição `PocoArtesiano` em `src/Root.tsx` | 1080 × 1920, 30 fps, 1350 frames (formato-alvo já existe) |
| `python3 scripts/voiceover_piper.py --help` | ✅ CLI OK; padrões `--length-scale 1.5` (≈155–158 wpm = referência da bíblia), `--sentence-pause 0.30` |
| Modelo Piper `.tools/piper-voices/pt_BR-faber-medium/` | ✅ `.onnx` 63.201.294 B + `.onnx.json` 4.855 B |
| `import piper_tts` | ✅ (piper-tts instalado) |
| `ffprobe -version` / `ffmpeg` (symlinks) | ✅ N-66595 static |
| Wrapper `chromium-remotion` + `/usr/local/bin/ffmpeg|ffprobe` | ✅ presentes |
| Font-mirror HTTPS :8443 (servidor responde) | ✅ ativo (404 na raiz = servidor deu resposta) |
| Studio Remotion :3020 | ✅ HTTP 200 |
| `productions/` inexistente antes desta entrega | ✅ slug único `serie-bryan-ep01` |
| `git status` limpo antes da entrega | ✅ |

Validações de render/bundle realizadas em sessões anteriores (registradas, não repetidas aqui):
`npx remotion bundle` ✓; composições com `--gl=swangle --browser-executable=/usr/local/bin/chromium-remotion`
exit 0 (1350 frames) ✓; E2E completo do `voiceover_piper.py` → `prepare_vo.py` → `audiocheck.py` →
ffprobe ✓.

## NÃO executado (por instrução)

- ❌ Nenhum render de vídeo/still; ❌ nenhuma narração definitiva gerada (TTS do EP01);
- ❌ nenhuma alteração em arquivos técnicos existentes (apenas arquivos novos em
  `productions/serie-bryan-ep01/`);
- ❌ nenhuma mudança de história além do sinalizado no roteiro §11.

## Confirmação de prontidão para episódios de até 90 s

- Formato exigido (1080×1920, 30 fps, 9:16) = exatamente o formato da composição já existente;
  90 s = 2700 frames = **2× o tamanho já renderizado com sucesso** (1350 frames) no mesmo ambiente
  (2 CPU, 3,8 GB RAM, `--gl=swangle`, Chromium wrapper). Render de 90 s **não foi testado agora**
  (não autorizado nesta etapa) — é a extrapolação declarada, não um resultado medido.
- TTS offline: contrato `voiceover_piper.py` → `scripts/out/vo-timings.json` → `prepare_vo.py`
  (original intocado) → `vo.json` validado end-to-end na sessão anterior (52 = 52 palavras, timeline
  monotônica, peak −4,58 dBFS).
- Pipeline de áudio/legendas/folhas de contato: conforme `references/pipeline-fase2.md` (a ler na
  Fase 2, após aprovação).

## Pendências (bloqueios antes da produção)

1. **Imagem de referência de Bryan não existe em nenhuma ref do git** (verificadas: `main`,
   `origin/serie-bryan`, `origin/Gostodebbkfe-remotion`, todas as tags e o histórico completo de
   objetos). Precisa ser enviada pelo usuário e guardada em `serie-bryan/referencias/`.
2. Aprovação explícita do roteiro e do plano de cenas (roteiro §11: 8 pontos sinalizados).
3. Definição da abordagem visual (recomendado: 2.5D com stills) — decisão pós-aprovação.

## Próximos passos SOMENTE após aprovação explícita

1. Confirmar qual versão foi aprovada; guardar a imagem de Bryan.
2. Ler `references/pipeline-fase2.md` integralmente.
3. Gerar narração com `voiceover_piper.py` (`pt_BR-faber-medium`, `--length-scale 1.5`); realinhar
   cortes com `prepare_vo.py` (original); validar com `audiocheck.py` e ffprobe.
4. Produzir cenas/estados, revisar stills, legendas e continuidade.
5. Renderizar MP4 vertical 1080×1920/30 fps (≤90 s) e validar com ffprobe.
6. Marcar `CONCLUÍDO` somente com o MP4 existente e verificações essenciais aprovadas.
