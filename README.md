# Remotion 3 — central de produção de vídeos

Este repositório reúne a skill de produção, o motor Remotion reutilizável e projetos de exemplo.

## Comece por aqui

1. Abra `ARENA_AGENT.md` e siga as instruções como agente executor.
2. Extraia o pacote `remotion-problem-resolve-video.zip` em uma pasta temporária e leia `remotion-problem-resolve-video/SKILL.md` integralmente.
3. Integre os diretórios `assets/`, `examples/`, `references/` e `scripts/` à raiz somente depois de verificar colisões.
4. Para cada novo vídeo, crie uma pasta própria em `productions/<tema-slug>/`. Nunca sobrescreva uma produção anterior.

## Fluxo

- **Fase 1 — Planejamento:** briefing, roteiro, tabela cronológica, scene plan e status. Parar e aguardar aprovação explícita.
- **Fase 2 — Produção:** somente após aprovação, gerar voz, sincronizar cenas, implementar 3D/2D, validar frames e renderizar MP4.
- **Entrega:** informar caminho do MP4, duração/resolução/FPS medidos, verificações executadas e limitações.

## Estrutura esperada após a extração

```text
.
├── ARENA_AGENT.md
├── README.md
├── remotion-problem-resolve-video.zip
├── remotion-problem-resolve-video/SKILL.md
├── assets/template/
├── examples/poco-artesiano/
├── references/
├── scripts/
└── productions/<tema-slug>/
    ├── roteiro.md
    ├── scene-plan.ts
    └── production-status.md
```

## Preservação e segurança

- Não apague nem substitua o ZIP original.
- Não sobrescreva arquivos existentes; em colisões, compare e crie uma alternativa ou peça orientação.
- Não publique vídeos nem envie arquivos a terceiros.
- Não use serviços pagos ou gere mídia paga sem autorização específica.
- Nunca informe que build, render, inspeção visual ou análise de áudio foi realizada sem executar a verificação.
