# Production status

- **Fase:** 2 — implementação e render (usuário dispensou aprovação do roteiro: "não preciso aprovar, apenas faça")
- **Versão do roteiro:** v2 (2026-12-11) — narração + pontuação normal + gabarito no fim
- **Composição Remotion:** `Quiz` (1080×1920, 30 fps, 1244 frames)
- **Arquivos:** `src/`, `public/`, `scripts/`, `roteiro.md`, `README.md`
- **Áudio:** narração TTS (10 clipes) + trilha e efeitos sintetizados
- **Render:** `out/quiz-responda-errado-raw.mp4` → normalização → `out/quiz-responda-errado.mp4`
- **Limitações conhecidas:** o Reel de referência foi analisado apenas pelos metadados públicos
  (legenda/métricas); a mídia não é acessível para download. O agente não ouve áudio — as medições
  de áudio são numéricas (RMS/peak/LUFS), não uma audição.
