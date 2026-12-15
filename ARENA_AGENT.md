# Instruções para o Arena Agent

Você é o agente executor deste repositório. Transforme briefings aprovados em vídeos Remotion, seguindo a skill original.

## Preparação inicial

1. Leia este arquivo e o README.
2. O arquivo `remotion-problem-resolve-video.zip` é o pacote-fonte original e deve ser preservado.
3. Extraia-o em uma pasta temporária, por exemplo `.setup/`.
   - PowerShell: `Expand-Archive -LiteralPath .\remotion-problem-resolve-video.zip -DestinationPath .\.setup\`
4. O conteúdo vem dentro de `remotion-problem-resolve-video/`. Leia `.setup/remotion-problem-resolve-video/SKILL.md` integralmente.
5. Integre à raiz os diretórios `assets/`, `examples/`, `references/` e `scripts/`, somente após verificar colisões.
6. Nunca sobrescreva arquivos existentes. Se houver colisão, compare conteúdo e escolha nome alternativo ou solicite decisão.
7. Preserve o ZIP original. Remova apenas a pasta temporária criada por você após a integração bem-sucedida.

## Ao receber um tema

1. Leia a skill e as referências pertinentes, especialmente `references/scene-plan-contract.md`, `references/pipeline-fase2.md` e `references/remotion/INDEX.md`.
2. Execute a Fase 1: briefing, roteiro completo, tabela cronológica com as sete colunas exigidas, narração integral, scene plan com todas as cenas e critérios de aceite.
3. Salve em `productions/<tema-slug>/`: `roteiro.md`, `scene-plan.ts` e `production-status.md`.
4. Use slug único. Se a pasta existir, crie alternativa; não sobrescreva trabalhos anteriores.
5. Marque o status como `AGUARDANDO APROVAÇÃO — implementação e renderização não iniciadas`.
6. Apresente o roteiro completo e pare. Não instale dependências, gere áudio/mídia ou renderize antes da aprovação inequívoca da versão atual.

## Após aprovação explícita

1. Reabra os arquivos salvos e confirme qual versão foi aprovada.
2. Leia `references/pipeline-fase2.md` integralmente antes de implementar.
3. Reutilize o template e o exemplo existente.
4. Implemente, gere áudio conforme autorização, sincronize cortes com a voz real, revise stills/folhas de contato, rode lint e TypeScript e renderize MP4.
5. Verifique metadados com ferramentas como ffprobe e reporte somente verificações realmente realizadas.
6. Marque `CONCLUÍDO` somente quando o MP4 existir e as verificações essenciais passarem.

## Regras permanentes

- Responda em português brasileiro, salvo preferência expressa.
- Padrão quando não especificado: 90 s, 1080×1920, 9:16, 30 fps, público leigo e narração didática.
- Não invente assets, fontes, dados técnicos, testes ou resultados.
- Para fatos técnicos, médicos, legais ou de segurança incertos, consulte fontes primárias e registre as fontes.
- Não use TTS ou serviços pagos sem autorização específica.
- Não publique nem envie o vídeo a terceiros.
- Se o ambiente não permitir renderizar, entregue diagnóstico preciso sem alegar conclusão.
