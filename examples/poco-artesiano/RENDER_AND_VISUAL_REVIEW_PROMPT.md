# Prompt de execução — renderizar e validar o Poco Artesiano

> Entregue este arquivo à IA que tem acesso ao GitHub e capacidade de executar Remotion/renderizar MP4. Ela deve trabalhar no repositório existente, não reconstruir o projeto.

## Repositório e escopo

Repositório: https://github.com/Gostodebbkfe/remotion-3

Projeto: `examples/poco-artesiano`  
Composição: `PocoArtesiano`  
Formato esperado: 1080×1920, 30 fps, 45 segundos, 1350 frames.

Leia antes de agir:
- `README.md`
- `MOTION_TEST.md`
- `VISUAL_REVIEW.md`
- `VISUAL_REVIEW_AGENT.md`
- este prompt.

Use a branch de trabalho atual ou crie uma branch separada. Não faça push direto na branch principal. Preserve a arquitetura, as oito cenas, o roteiro, a narração e os elementos 3D existentes, exceto quando uma correção visual comprovada exigir ajuste.

## Etapa 1 — verificar o projeto e renderizar

1. Confira o estado do Git e leia as alterações existentes antes de modificar arquivos.
2. Entre em `examples/poco-artesiano`.
3. Instale dependências com `npm install`.
4. Rode `npm run lint` e `node scripts/camera-motion-check.mjs`.
5. Verifique se os arquivos de narração originais existem em `public/audio/vo/s1.wav` até `s8.wav`. Se estiverem ausentes, não apresente silêncio placeholder como narração final; informe a limitação.
6. Abra o Remotion Studio e confira a composição `PocoArtesiano`.
7. Renderize o MP4 completo:
   ```bash
   npx remotion render PocoArtesiano out/poco-artesiano-review.mp4 --gl=angle --concurrency=4 --crf=17
   ```
8. Confirme com `ffprobe` que o arquivo existe e é reproduzível, com resolução, fps, duração, frames e áudio esperados. Não declare render concluído se o processo falhar ou o arquivo estiver incompleto.

## Etapa 2 — capturar e inspecionar quadros

1. Execute `npm run review:visual`.
2. Abra `out/visual-review-contact.png` e os PNGs individuais em resolução ampliada.
3. Além dos stills do timeline, extraia quadros do MP4 final no início, meio e fim de cada cena e imediatamente antes/depois de cada corte. A revisão deve corresponder ao MP4 efetivamente renderizado.
4. Inspecione enquadramento, hierarquia, clipping, objetos flutuantes, interseções, z-fighting, escala, materiais, iluminação, contraste, legibilidade, sobreposição de textos/badges/legendas e continuidade entre cenas.
5. Registre problemas com frame, cena, evidência visual, gravidade e correção mínima. Não invente problemas e separe defeitos objetivos de preferências estéticas.

## Etapa 3 — crítica independente

Solicite a um segundo agente/modelo com capacidade de visão uma crítica independente, usando o contrato e o prompt de `VISUAL_REVIEW_AGENT.md`. O revisor deve receber as imagens e o contexto das cenas, não apenas o código.

Se estiver autorizado e houver uma chave configurada, o revisor automatizado do repositório pode ser executado com:
```bash
npm run review:critic
```
Esse comando usa a OpenAI Responses API e pode gerar custos. Não use chave ou conta sem autorização. Se não houver credencial, conectividade ou modelo com visão, registre o bloqueio e peça ao agente visual disponível para revisar as imagens. Nunca simule a crítica independente.

Leia o relatório completo e compare-o com sua própria inspeção. Aplique somente correções sustentadas por evidência visual.

## Etapa 4 — no máximo duas rodadas de correção

**Rodada 1**
- Corrija os defeitos comprovados de maior impacto.
- Não faça redesign geral nem alterações cosméticas sem justificativa.
- Rode lint, TypeScript e verificações de movimento.
- Renderize novamente e inspecione os quadros afetados e as transições.

**Crítica e rodada 2**
- Peça ao segundo agente uma nova crítica independente da versão corrigida.
- Aplique apenas correções justificadas que ainda sejam necessárias.
- Re-renderize e revalide os quadros afetados.
- Pare após essa rodada. Não faça uma terceira rodada.

Se não houver correções comprovadas, não force alterações: documente que a inspeção não encontrou defeitos objetivos relevantes.

## Etapa 5 — entrega e relatório

Entregue:
1. MP4 final real, com link ou caminho acessível.
2. Branch e commit exatos.
3. Lista de arquivos alterados e motivo.
4. Resultado dos testes e dados medidos pelo ffprobe.
5. Folha de contato e relatório da crítica independente.
6. Correções aplicadas em cada rodada e itens rejeitados, com justificativa.
7. Limitações, especialmente ausência de narração, dependências ou agente visual.

Não diga que assistiu ao vídeo se só verificou metadados. Não diga que a revisão visual foi concluída sem abrir e inspecionar os quadros. Não faça merge na branch principal sem autorização explícita.

## Critério de aceite

O trabalho só está concluído quando o MP4 final existe, passa nas verificações técnicas e seus quadros foram inspecionados; a crítica independente foi realmente realizada ou a limitação foi claramente registrada; e não foram ultrapassadas duas rodadas de correção.
