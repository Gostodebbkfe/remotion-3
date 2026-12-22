# Status de Produção — Como construir no morro

- **Estado atual:** `PRÉ-VISUALIZAÇÃO NO STUDIO — projeto implementado e cenas visíveis no preview; narração, efeitos e render final pendentes`
- **Versão do roteiro:** 1.0 (`productions/construir-no-morro/roteiro.md`)
- **Plano de dados:** `productions/construir-no-morro/scene-plan.ts` (9 cenas, 90 s, 2700 frames; valida a si mesmo ao importar)
- **Storyboard (prévia de enquadramento, gerada do plano):** `storyboard-contato.png` (18 painéis) e `storyboard-sequencia.png` (folha de contato a cada 1,5 s), nesta pasta. Não é o vídeo.
- **Formato planejado:** 1080×1920 (9:16 vertical), 30 fps, H.264 + AAC, narração em pt-BR
- **Voz planejada:** Piper `pt_BR-faber-medium` (gratuita, local — a mesma do vídeo "poço artesiano"). Ainda não escolhida pelo usuário; nenhum serviço pago sem autorização.
- **Aprovação:** o usuário pediu um pré-render das cenas no preview (2026-12-22), o que autorizou a implementação do projeto no Studio. A narração (voz ainda não escolhida), os efeitos, a trilha e o render final do MP4 seguem pendentes de decisão.
- **Projeto Remotion (pré-visualização):** `/tmp/morro` (fora do repositório), composição `ConstruirNoMorro`, 1080×1920, 30 fps, 2700 frames. Studio na porta 33979. `tsc --noEmit` com 0 erros; stills conferidos nos frames 120, 1360, 1661, 2248 e 2627; playback no navegador avança em tempo quase real.
- **O que o preview mostra:** as 9 cenas com o mundo 3D, câmera, badges, legendas provisórias e rótulos. Não há narração nem som ainda (a voz não foi escolhida e os efeitos/trilha são da Fase 2).

## Pendências para a Fase 2

1. Gerar a narração com a voz aprovada e rodar `scripts/prepare_vo.py`; os cortes passam a ser derivados da voz real.
2. Transformar `scene-plan.ts` em `src/data/scenes.ts` e construir o mundo em `components/World.tsx` (o construtor do storyboard já existe e pode ser reaproveitado).
3. Efeitos (`scripts/sfx.py`) e trilha (`scripts/music.py`) sintetizados por código; normalização para -14 LUFS / -1 dBTP.
4. Correção de legenda em relação ao template: `columnGap` maior que 22 px (palavras vizinhas não podem se tocar).
5. Render com `--gl=swangle --browser-executable=/tmp/tools/bin/chromium-remotion --concurrency=2 --crf=17 --timeout=120000` (sem GPU nesta máquina; 2700 frames ≈ 69 min pelo ritmo do vídeo "poço artesiano").
6. Revisar stills/folhas de contato do vídeo real antes de entregar.

## Decisões registradas

- 9 cenas, 90 s (padrão do repositório quando não especificado).
- Solução mostrada: casa em dois degraus, muros de arrimo em L, drenagem (brita + tubo furado + saídas), estacas até o chão firme, canaletas até a rua e grama.
- Sem trabalhadores em cena (a escavadeira é o único "ator"); pode mudar se o usuário pedir.
- O desenho é esquemático: os afastamentos casa–muro e casa–borda ficam abaixo do mínimo geral de 3 m citado pela Defesa Civil do ES. A narração não dá medidas; o fechamento manda falar com prefeitura e engenheiro. Ver item 5 do roteiro.
