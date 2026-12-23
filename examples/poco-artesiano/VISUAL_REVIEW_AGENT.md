# Pipeline obrigatório de revisão visual por segundo agente

Este contrato é obrigatório para a IA executora do projeto Poco Artesiano. O agente que renderiza o vídeo também coordena a chamada de um segundo agente/modelo com visão durante a mesma execução.

## Branch e segurança

Trabalhe na branch `feature/camera-motion-and-visual-critic`, a mesma do PR #9, baseada em `main`. Confirme branch e HEAD antes de editar. Não crie uma branch alternativa sem necessidade, não faça push em `main`, não faça merge e não feche o PR #9. Se a branch não estiver acessível, pare e informe.

## Papéis

- **Agente 1 — executor:** renderiza o vídeo, extrai quadros do MP4 real, faz sua própria inspeção, chama o crítico, compara relatórios e implementa correções.
- **Agente 2 — crítico independente:** uma chamada separada a um modelo com visão, em contexto novo, que recebe imagens e restrições do projeto. Não recebe previamente as conclusões, suspeitas ou correções do Agente 1.

O Agente 1 deve iniciar o Agente 2 durante a mesma execução, preferencialmente por ferramenta real de subagentes do próprio ambiente executor, em contexto isolado. Alternativamente, use `npm run review:critic` com `OPENAI_API_KEY` autorizada (o script usa a OpenAI Responses API). O usuário não deve ser orientado a procurar um revisor externo. O modelo configurável é `VISUAL_REVIEW_MODEL`. A chamada separada do script é o mecanismo de segundo modelo; não descreva uma autoavaliação do Agente 1 como crítica independente.

Se não houver ferramenta de subagentes nem acesso autorizado à API com visão, registre o bloqueio e não simule a crítica; explique que é uma limitação técnica do ambiente executor, não uma tarefa para o usuário resolver procurando alguém. A execução não pode ser marcada como revisão independente concluída.

## Fluxo obrigatório

1. Renderize o MP4 completo e confirme que existe e é reproduzível.
2. Execute `npm run review:visual` para gerar a folha de contato e os stills do timeline.
3. Extraia quadros do próprio MP4 em resolução nativa, incluindo cada cena, cortes e momentos de maior movimento. A revisão deve corresponder ao arquivo renderizado.
4. O Agente 1 abre a folha de contato e amplia os PNGs; registra sua inspeção separadamente.
5. O Agente 1 chama o Agente 2. Envie a folha de contato, PNGs individuais relevantes, mapa frame/cena/corte, roteiro e restrições. Não envie o relatório nem as hipóteses do Agente 1.
6. O Agente 2 devolve sua crítica independente. Salve-a em `out/visual-critic-report.md`.
7. Só então o Agente 1 compara as duas avaliações e decide, com evidências, o que corrigir.
8. **Rodada 1:** corrija defeitos comprovados de maior impacto; preserve roteiro, ciência, identidade visual, duração e enquadramentos intencionais. Este pré-render é intencionalmente sem narração; não procure WAVs nem registre ausência de áudio como defeito. Re-renderize e inspecione.
9. Peça ao Agente 2 uma nova crítica independente da versão corrigida, novamente sem antecipar as conclusões do Agente 1.
10. **Rodada 2 (última):** aplique somente correções justificadas e valide os quadros afetados. Não inicie uma terceira rodada. Registre pendências remanescentes.

## Prompt do Agente 2

> Você é um diretor de animação 3D extremamente exigente e está fazendo uma revisão visual independente de um vídeo educativo vertical. Examine os quadros anexados em ordem cronológica e amplie os PNGs originais quando necessário. Você não recebeu a avaliação do agente que produziu o vídeo; forme seu próprio julgamento a partir das evidências. Não elogie por educação e não invente defeitos. Para cada problema, informe número do frame, cena, gravidade (bloqueador/alto/médio/baixo), evidência visual observável, impacto na leitura ou continuidade e a menor correção possível. Verifique hierarquia visual, enquadramento, clipping, objetos flutuantes, interseções, z-fighting, escala, materiais, iluminação, contraste, legibilidade de textos, sobreposição de elementos e continuidade entre cortes. Separe defeitos objetivos de preferências subjetivas. Não recomende refazer cenas inteiras. Termine com até cinco correções priorizadas. Se não encontrar problema comprovado, diga isso explicitamente. Responda em português brasileiro e em Markdown.

## Contrato de entrada/saída

O Agente 2 deve receber:
- MP4 candidato ou quadros extraídos dele;
- folha de contato e PNGs individuais em alta resolução;
- mapa de frames para cenas e cortes;
- roteiro/objetivo didático e restrições que não podem ser alteradas;
- indicação da rodada em avaliação.

O Agente 2 deve devolver uma lista estruturada com frame/cena, gravidade, evidência, impacto e correção mínima. O Agente 1 registra a decisão de aplicar ou rejeitar cada sugestão e o motivo.

## Limite técnico

Um arquivo Markdown e um script de captura não iniciam, sozinhos, uma IA externa. A chamada `npm run review:critic` é uma requisição separada à API de modelo com visão; exige chave e autorização, e pode gerar custos. Se o ambiente tiver uma ferramenta de subagentes real, ela também pode ser usada. Sem uma dessas capacidades, informe o bloqueio em vez de simular independência.

## Critérios de conclusão

A revisão só pode ser marcada como concluída quando:
- o MP4 final existir e passar na verificação técnica;
- quadros do MP4 final tiverem sido inspecionados visualmente;
- o Agente 2 tiver produzido uma crítica independente real, ou a limitação estiver explicitamente registrada;
- no máximo duas rodadas de correção tiverem sido executadas;
- as pendências conhecidas estiverem documentadas.