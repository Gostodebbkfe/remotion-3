# Prompt de execução — renderizar e validar o Poco Artesiano

> Entregue este arquivo à IA executora com acesso ao GitHub e capacidade de executar Remotion. Ela deve trabalhar no projeto existente e coordenar a revisão visual como parte obrigatória da mesma execução.

## Repositório e branch obrigatória

Repositório: https://github.com/Gostodebbkfe/remotion-3  
Branch de trabalho: `feature/camera-motion-and-visual-critic`  
PR de referência: https://github.com/Gostodebbkfe/remotion-3/pull/9  
Projeto: `examples/poco-artesiano`  
Composição: `PocoArtesiano`  
Formato esperado: 1080×1920, 30 fps, 45 segundos, 1350 frames.

**Trabalhe na branch indicada, que já contém a movimentação contínua das câmeras e a infraestrutura de crítica visual.** Não crie outra branch se ela estiver disponível. Confirme o nome e o HEAD antes de editar. Não faça push em `main`, não faça merge e não feche o PR #9. Se a branch não existir ou não estiver acessível, pare e informe o bloqueio; não escolha outra silenciosamente.

Leia antes de agir:
- `README.md`
- `MOTION_TEST.md`
- `VISUAL_REVIEW.md`
- `VISUAL_REVIEW_AGENT.md`
- este prompt.

Preserve arquitetura, oito cenas, roteiro e elementos 3D, exceto quando uma correção visual comprovada exigir ajuste. **Este é um pré-render sem narração: áudio e arquivos WAV não fazem parte do escopo nem são critério de bloqueio.**

## Papéis obrigatórios: dois agentes na mesma execução

- **Agente 1 — executor/diretor de produção:** você. Inspeciona o projeto, renderiza, captura os quadros, chama o revisor, decide quais correções aplicar e entrega o resultado.
- **Agente 2 — crítico visual independente:** uma chamada separada a um modelo com visão, com contexto novo e instruções próprias. Ele deve analisar imagens reais do render sem receber previamente as hipóteses, a lista de defeitos ou as correções sugeridas pelo Agente 1.

O Agente 1 deve iniciar o Agente 2 durante a mesma execução, usando `npm run review:critic` e uma chave `OPENAI_API_KEY` autorizada, ou uma ferramenta real de subagente/visão disponível no ambiente. O script existente usa a OpenAI Responses API; essa chamada separada é o mecanismo de revisão por segundo modelo. Configure `VISUAL_REVIEW_MODEL` se necessário para um modelo com visão. Não confunda a chamada do crítico com uma inspeção feita pelo próprio Agente 1.

O Agente 2 recebe a folha de contato, os PNGs selecionados em alta resolução e o contrato de revisão. Não recebe o relatório nem as conclusões do Agente 1 antes de emitir sua crítica. O Agente 1 deve guardar o relatório independente e só depois compará-lo com sua própria inspeção.

Se não houver chave, autorização, conectividade ou modelo com visão, não invente nem simule a crítica. Registre claramente o bloqueio e solicite ao usuário um revisor visual disponível. Não declare o pipeline de dois agentes concluído.

## Etapa 1 — verificar e renderizar

1. Confira o estado do Git, branch, HEAD e alterações existentes. Preserve alterações preexistentes.
2. Entre em `examples/poco-artesiano`.
3. Instale dependências com `npm install`.
4. Rode `npm run lint` e `node scripts/camera-motion-check.mjs`.
6. Abra o Remotion Studio e confira a composição `PocoArtesiano`.
7. Renderize o MP4 completo, ajustando a concorrência à memória disponível:
   ```bash
   npx remotion render PocoArtesiano out/poco-artesiano-review.mp4 --gl=angle --concurrency=2 --crf=17
   ```
8. Confirme com `ffprobe` que o arquivo existe e é reproduzível, com resolução, fps, duração e frames esperados. Não exija faixa de voz nem arquivos WAV: a ausência de narração é intencional neste pré-render. Não declare render concluído se o processo falhar ou o arquivo estiver incompleto.

## Etapa 2 — capturar e inspecionar o MP4 real

1. Execute `npm run review:visual` para gerar a folha de contato e os stills de referência.
2. Extraia também quadros do MP4 final, não apenas da composição/previews: início, meio e fim de cada cena, além dos dois lados de cada corte e momentos de maior movimento.
3. Abra a folha de contato e amplie os PNGs individuais em resolução nativa.
4. Inspecione enquadramento, hierarquia, clipping, objetos flutuantes, interseções, z-fighting, escala, materiais, iluminação, contraste, legibilidade, sobreposição de textos/badges/legendas e continuidade entre cenas.
5. Registre suas próprias observações em arquivo separado, sem incluí-las na entrada do Agente 2.

## Etapa 3 — chamar o Agente 2 e comparar críticas

1. Depois de gerar os quadros, execute:
   ```bash
   npm run review:critic
   ```
2. O Agente 2 deve analisar visualmente os quadros recebidos e salvar `out/visual-critic-report.md`.
3. Só depois de o relatório independente existir, compare-o com a inspeção do Agente 1.
4. Para cada achado, registre frame, cena, gravidade, evidência, impacto e correção mínima. Diferencie defeito comprovado de preferência subjetiva.
5. Não aplique automaticamente todas as sugestões: preserve apenas as sustentadas por evidência visual ou impacto didático/funcional.

## Etapa 4 — no máximo duas rodadas de correção

**Rodada 1**
- Corrija os defeitos comprovados de maior impacto.
- Não faça redesign geral nem alterações cosméticas sem justificativa.
- Rode lint, TypeScript e verificações de movimento.
- Re-renderize e inspecione os quadros afetados e as transições.
- Peça ao Agente 2 uma nova crítica independente da versão corrigida, sem revelar previamente a lista de correções.

**Rodada 2 (última)**
- Aplique somente correções justificadas que ainda sejam necessárias.
- Re-renderize e revalide os quadros afetados.
- Pare após essa rodada. Não faça uma terceira rodada.

Se não houver correções comprovadas, não force alterações. Se a crítica independente não puder ser executada, não use a segunda rodada como se ela tivesse acontecido; documente a limitação.

## Etapa 5 — entrega e relatório

Entregue:
1. MP4 final real, com link ou caminho acessível.
2. Branch e commit exatos.
3. Lista de arquivos alterados e motivo.
4. Resultado dos testes e dados medidos pelo ffprobe.
5. Folha de contato e quadros do MP4.
6. Relatório independente do Agente 2 e comparação com a inspeção do Agente 1.
7. Correções aplicadas em cada rodada e itens rejeitados, com justificativa.
8. Limitações, credenciais, custos ou falta de ferramenta de subagente/modelo com visão. Não liste ausência de WAV/narração como pendência: o pré-render é intencionalmente sem voz.

Não exija áudio ou narração para aprovar este pré-render. Não diga que assistiu ao vídeo se só verificou metadados. Não diga que a crítica independente foi concluída sem uma chamada real do Agente 2 e um relatório produzido. Não faça merge na branch principal sem autorização explícita.

## Critério de aceite

O trabalho só está concluído quando o MP4 final existe, passa nas verificações técnicas, seus quadros foram inspecionados e o Agente 2 realizou uma crítica visual independente real (ou a limitação foi claramente registrada). Não ultrapasse duas rodadas de correção.