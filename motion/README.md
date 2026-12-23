# Movimento contínuo no Remotion

Esta pasta contém uma adaptação em TypeScript do princípio de movimento aditivo do guia de referência [movimento.md](https://paullabs.github.io/historias-em-codigo/movimento.md).

## O que foi incluído

- Curvas cubic-bezier: pico, pico suave, freio longo, arranque tardio e deriva geo.
- Trilhas aditivas: cada segmento soma sua contribuição, permitindo sobreposição.
- Deriva contínua para evitar que a câmera pare entre movimentos.
- Zoom acumulado em logaritmo e convertido com exponencial.
- Função de bounce para pequenos overshoots.

## Uso em uma composição Remotion

```ts
import { evaluateTrack, evaluateZoom, exampleCamera } from "./continuous-motion";

const seconds = frame / fps;
const x = evaluateTrack(seconds, exampleCamera.x);
const zoom = evaluateZoom(seconds, exampleCamera.logZoom);
```

Use os valores calculados nas propriedades de posição e escala da câmera ou dos elementos. Mantenha o tempo em segundos e configure cada segmento com início, duração e deslocamento. Para emendar movimentos, faça o próximo começar antes de o anterior terminar; preserve a hora em que o objeto deve atingir o alvo e antecipe somente o início.

## Limite desta integração

O repositório original mantém o projeto Remotion dentro de um arquivo ZIP, sem os fontes extraídos na raiz. Por isso, este módulo foi adicionado como biblioteca reutilizável, mas não foi conectado automaticamente a uma composição específica nem testado em render. A integração final depende de extrair o projeto e aplicar as funções nos componentes de câmera/animação existentes.
