# Status de Produção — Cristo Redentor

- **Estado atual:** `CONCLUÍDO (FASE 2 FINALIZADA — VÍDEO RENDERIZADO E VERIFICADO)`
- **Aprovação registrada:** Usuário confirmou `"sim, pode fazer"` em 2026-12-02 para o roteiro `v1.0` (`cristo-redentor/roteiro.md` e `cristo-redentor/scene-plan.ts`).
- **Formato final:** `1080 × 1920` (9:16 vertical), `30 fps`, `114.00 s` (`3420 frames`), H.264 High (`CRF 17`) + AAC `48 kHz` estéreo normalizado em 2 passes para `-14 LUFS` / `-1.49 dBTP` (`0` amostras `>= -0.1 dBFS`).
- **Arquivos finais entregues:**
  - Vídeo final: `cristo-redentor/render/cristo-redentor.mp4` (cópia também em `cristo-redentor/out/cristo-redentor.mp4`)
  - Folha de contato visual (12 stills das 9 cenas): `cristo-redentor/render/sheet.png`
  - Projeto Remotion + React Three Fiber completo: `cristo-redentor/src/`
  - Roteiro e contrato das 9 cenas: `cristo-redentor/roteiro.md`, `cristo-redentor/scene-plan.ts`
- **Verificações concluídas:**
  - `npx tsc --noEmit` — zero erros TypeScript
  - `npx eslint src` — zero erros/warnings ESLint (`@remotion/eslint-config-flat`)
  - QA visual de bordas, badges, legendas sincronizadas por palavra e diorama 3D persistente em todas as 9 cenas (`render/sheet.png`)
  - `python3 scripts/audiocheck.py` — RMS contínuo e pico máximo `-1.49 dBFS` sem clipping
