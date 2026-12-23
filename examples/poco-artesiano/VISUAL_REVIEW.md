# Revisão visual — Poco Artesiano

## Estado desta revisão

Este arquivo define um fluxo reproduzível de inspeção visual para o vídeo de oito cenas. **Não registra correções estéticas já aprovadas**: uma correção só deve ser feita depois de abrir os quadros gerados e confirmar o defeito visual. O ZIP de origem contém o código, mas não inclui um MP4 final nem imagens renderizadas.

## Captura dos quadros

Na pasta `examples/poco-artesiano`, instale as dependências e execute:

```bash
npm install
node scripts/visual-review.mjs
```

O script usa o timeline real de `src/data/vo.json` e a mesma regra de cortes de `src/utils/timing.ts`. Captura três pontos de cada cena (15%, 50% e 85%), o início/fim do vídeo e quadros dos dois lados de cada corte. Os PNGs ficam em `out/stills` e a folha de contato em `out/visual-review-contact.png`. A pasta `out/` é descartada pelo Git.

Para ver um detalhe, abra o PNG individual em resolução ampliada. A folha de contato serve para localizar problemas; não substitui a inspeção dos PNGs originais.

## Critérios de inspeção

Avaliar cada quadro, sem mudar a intenção da cena:

- Hierarquia visual: assunto principal identificável imediatamente.
- Enquadramento: assunto sem cortes acidentais, com espaço para badges e legendas.
- Legibilidade: texto, rótulos e badges dentro das áreas seguras e sem competir com o modelo.
- Modelo 3D: geometria, interseções, peças flutuantes, clipping e z-fighting.
- Materiais e luz: contraste suficiente entre solo, camadas geológicas, água, tubulação e máquina; sombras sem esconder informação.
- Continuidade: saltos de escala, posição, orientação ou direção nos cortes.
- Coerência didática: cada elemento visual deve apoiar a explicação daquela cena.

## Crítica independente — diretor de animação

Depois de gerar a folha de contato, entregue os PNGs originais e este pedido a um segundo agente/revisor:

> Atue como diretor de animação extremamente exigente. Revise os quadros do vídeo educativo Poco Artesiano em ordem cronológica. Não elogie por educação. Para cada problema, informe frame/cena, gravidade (bloqueador, alto, médio ou baixo), evidência visual concreta, impacto na leitura e a menor correção possível. Procure especialmente enquadramentos apertados, excesso de elementos, objetos cortados/flutuantes, colisões, escala inconsistente, contraste ruim, texto sobreposto e transições que pareçam acidentais. Separe defeitos comprovados de preferências subjetivas. Não recomende refazer cenas inteiras. Termine com no máximo cinco correções priorizadas.

## Limite de duas rodadas

1. Rodada 1: corrigir apenas defeitos comprovados de maior impacto.
2. Crítica independente: revisar os novos quadros e apontar regressões ou problemas restantes.
3. Rodada 2: aplicar somente correções justificadas e revalidar os quadros afetados.

Não iniciar uma terceira rodada. Não declarar a revisão visual concluída sem inspecionar as capturas renderizadas. Não substituir narração, duração, conteúdo científico ou identidade visual sem necessidade comprovada.
