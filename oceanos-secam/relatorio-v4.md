# Relatório de revisão — versão 4

## Auditoria da versão 3

- Grande parte dos cenários e cascos era formada por silhuetas planas ou caixas de pouca espessura, com câmera quase frontal. A água era uma forma vertical, não uma superfície oceânica em perspectiva.
- O Téo já era um modelo tridimensional articulado e foi preservado. Seus controles de caminhada e olhar estavam pouco utilizados.
- As cenas mudavam por cortes diretos e as câmeras, com exceção da abertura, tinham deslocamentos pequenos. A temporização das legendas era estimada dentro dos trechos de narração.

## Alterações

- Substituição das cenas planas por ambientes Three.js com terrenos triangulados em profundidade, relevo de fossa, recifes volumétricos, montanhas, embarcações extrudadas, contêineres, guindastes e reservatório.
- Água como superfície ondulada horizontal, com margem recuando e revelando o terreno abaixo; a geometria do solo permanece fixa.
- Materiais toon nos cenários, luzes e cores de ambiente distintas, névoa de profundidade, sombras projetadas e pedras instanciadas. O modelo original de Téo mantém seus materiais e aparência.
- Câmeras deslocadas em três dimensões com aceleração suave, acompanhando a abertura e percorrendo os ambientes; controles existentes de pose, passos e olhar do Téo são usados em cenas específicas.
- Mantidos o roteiro e os sete áudios masculinos da versão 3. Duração nominal: 86,9 segundos.
- Quadros de todas as cenas e um trecho animado da fossa foram renderizados para teste. O close inicial e o enquadramento do personagem no porto foram corrigidos após a inspeção; o contraste do relevo da fossa foi reforçado.

## Limitações remanescentes

- As cenas ainda usam cortes diretos; não foram implementados match cuts ou transições contínuas entre todos os ambientes.
- A cena climática mostra uma paisagem árida de grande escala com câmera se elevando, mas não faz uma transição até uma visão global do planeta.
- Há animação do corpo e da câmera, porém não há rig facial novo nem interação física detalhada com objetos. A cena do recife é esquemática e não mostra um cardume animado.
- Não foram implementados oclusão de ambiente nem profundidade de campo nesta versão, para limitar custo de renderização; o personagem continua com materiais do modelo original, em vez de alterar sua identidade.
- Os tempos das legendas são estimados proporcionalmente, não verificados auditivamente palavra por palavra. A representação de relevo e distâncias é ilustrativa, não uma reconstrução batimétrica.
