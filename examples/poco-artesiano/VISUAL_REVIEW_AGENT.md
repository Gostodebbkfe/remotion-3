# Pipeline obrigatório de revisão visual por segundo agente

Este documento transforma a revisão visual em uma etapa do pipeline de produção. Ele deve ser lido pelo agente que implementa/renderiza o vídeo antes de declarar a entrega concluída.

## Objetivo

Depois de cada render completo, o agente principal deve solicitar uma crítica independente a um segundo agente com capacidade de visão. O segundo agente atua como diretor de animação exigente: inspeciona os quadros renderizados, aponta defeitos com evidências e recomenda correções mínimas. Não é uma revisão apenas textual do código.

## Fluxo obrigatório

1. **Renderizar a versão candidata.** Gere o MP4 completo e confirme que o arquivo existe e é reproduzível. Extraia quadros do próprio MP4 para que a revisão corresponda ao resultado final, não apenas a previews do código.
2. **Gerar amostras.** Execute `node scripts/visual-review.mjs` para capturar quadros representativos do timeline. Para auditoria da renderização final, extraia também quadros do MP4 em cada cena, nos cortes e em momentos de maior movimento. Preserve PNGs em resolução nativa para inspeção ampliada.
3. **Inspecionar.** O agente principal deve abrir a folha de contato e ampliar os PNGs individuais. Não conclua defeitos apenas por nomes de arquivos, metadados ou leitura do código.
4. **Acionar um segundo agente.** Use a capacidade real de subagentes/agentes delegados disponível no ambiente. Envie a folha de contato, os PNGs individuais relevantes, o contexto da cena e este contrato. O revisor deve ser independente: não deve receber uma lista de correções sugeridas pelo agente principal antes de fazer sua própria avaliação.
5. **Consolidar.** Compare a crítica independente com a inspeção do agente principal. Mantenha apenas problemas com evidência visual clara ou impacto didático/funcional. Classifique cada item como bloqueador, alto, médio ou baixo.
6. **Rodada 1.** Corrija apenas os problemas comprovados de maior impacto. Preserve roteiro, ciência, identidade visual, áudio, duração e enquadramentos intencionais.
7. **Re-renderizar e revisar.** Gere novamente os quadros afetados e os quadros de transição. Peça ao segundo agente uma nova crítica independente da versão corrigida.
8. **Rodada 2 (última).** Aplique somente correções justificadas e valide os quadros afetados. Não iniciar uma terceira rodada. Se ainda houver defeitos, documente-os como pendências em vez de prolongar o ciclo.

## Prompt do agente revisor

> Você é um diretor de animação 3D extremamente exigente e está fazendo uma revisão independente de um vídeo educativo vertical. Examine os quadros anexados em ordem cronológica e amplie os PNGs originais quando necessário. Não elogie por educação e não invente defeitos. Para cada problema, informe: número do frame, cena, gravidade (bloqueador/alto/médio/baixo), evidência visual observável, impacto na leitura ou continuidade e a menor correção possível. Verifique hierarquia visual, enquadramento, clipping, objetos flutuantes, interseções, z-fighting, escala, materiais, iluminação, contraste, legibilidade de textos, sobreposição de elementos e continuidade entre cortes. Separe defeitos objetivos de preferências subjetivas. Não recomende refazer cenas inteiras. Termine com até cinco correções priorizadas. Se não encontrar problema comprovado, diga isso explicitamente.

## Contrato de entrada/saída

O agente principal deve fornecer ao revisor:
- MP4 candidato ou quadros extraídos dele;
- folha de contato e PNGs individuais em alta resolução;
- mapa de frames para cenas e cortes;
- roteiro/objetivo didático e restrições que não podem ser alteradas;
- indicação clara de qual rodada está sendo avaliada.

O revisor deve devolver uma lista estruturada com frame/cena, gravidade, evidência, impacto e correção mínima. O agente principal registra a decisão de aplicar ou rejeitar cada sugestão e o motivo.

## Limitação de execução

Um arquivo Markdown e um script de captura não conseguem, sozinhos, iniciar uma IA externa. O agente executor precisa ter uma ferramenta real de subagentes/visão e permissão para usá-la. Se o ambiente não oferecer essa capacidade, ele deve informar o bloqueio e pedir que a revisão seja feita por um agente visual disponível; não pode simular uma crítica independente nem afirmar que a etapa ocorreu.

## Critérios de conclusão

A revisão só pode ser marcada como concluída quando:
- o MP4 final existir e passar na verificação técnica;
- quadros do MP4 final tiverem sido inspecionados visualmente;
- houver uma crítica independente real ou uma limitação explicitamente registrada;
- no máximo duas rodadas de correção tiverem sido executadas;
- as pendências conhecidas estiverem documentadas.
