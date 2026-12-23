# Relatório de render e revisão visual — Poço Artesiano

Data: 2026-12-23 · Branch: `arena/0cfe9457-remotion-3` (já com o commit `83e8afd` da branch do PR #9) · Rodadas de correção usadas: **1 de 2**

## Situação

| Etapa | Estado |
| --- | --- |
| Render do MP4 completo | Concluído (3 renders: base, rodada 1 e este, sobre a branch atualizada) |
| Verificação técnica | Concluída |
| Inspeção de quadros do MP4 final pelo agente principal | Concluída |
| **Crítica independente (segundo agente com visão)** | **NÃO realizada — bloqueada (ver abaixo)** |
| **Narração** | **AUSENTE — as falas são silêncio** |

## MP4 final

`entrega/poco-artesiano-review.mp4` (fora do Git, 63 MB)
SHA-256 `1d1707d55abae90f97e1ab6721c607aee602bc8ca815a679bd782870840ed4b2`

Substitui o MP4 anterior, perdido quando o ambiente reiniciou. O código do vídeo (`src/`) é o mesmo da rodada 1.

| Medida (ffprobe/ffmpeg) | Valor |
| --- | --- |
| Vídeo | H.264, 1080×1920, 30 fps, 45,000 s, **1350 frames** (contados por decodificação) |
| Áudio | AAC 48 kHz estéreo, 45,013 s, −20,0 LUFS, pico −5,2 dBFS — só trilha e efeitos |
| Integridade | Decodificação completa sem erros |

Comando: `npx remotion render PocoArtesiano out/poco-artesiano-review.mp4 --gl=angle --concurrency=2 --crf=17
--browser-executable=<chromium> --timeout=120000`. Usado `concurrency=2` porque a máquina tem 2 núcleos e 4 GB.

## Testes

- `npm run lint` (ESLint + TypeScript): sem erros, antes e depois das correções.
- `node scripts/camera-motion-check.mjs`: OK, sem pausas nem saltos; a câmera não foi alterada.
- Remotion Studio, na rodada 1: composição aberta, 1080×1920, 30 fps, 45 s, sem erros de página.
- `npm run review:visual`: 47 quadros. Os mesmos 47 extraídos do MP4 final batem com os stills
  (diferença média máxima 2,7/255 em tamanho real).

## Inspeção

Na rodada 1 foram abertos mais de 100 quadros do MP4 base e mais de 100 do MP4 corrigido. Neste render foram
abertos os 47 quadros da folha, com 8 ampliados (571, 620, 684, 883, 959, 1021, 1092, 1272), sem defeito novo.
A cobertura inclui início, meio e fim de
cada cena, os quadros antes e depois de cada corte, e trechos de maior movimento. A maior parte foi vista em
folhas reduzidas; os pontos suspeitos foram ampliados. Isso é inspeção de quadros: o vídeo não foi assistido
em tempo real, e o áudio foi medido, não ouvido.

### Defeitos objetivos corrigidos na rodada 1

| # | Frames / cena | Gravidade | Evidência | Correção mínima |
| --- | --- | --- | --- | --- |
| 1 | Todas as cenas (ex.: 105, 251, 684, 1010) | Alto | A palavra ativa da legenda crescia sobre a vizinha: "PORPERTO?", "ARMAZENAMÁGUA.", "COMREVESTIMENTO" | Vão entre palavras 18→32 px; ampliação 1,14/1,08→1,07/1,04 |
| 2 | 603–615 / cena 5 | Alto | O revestimento subia por dentro da rocha, com contorno tracejado (z-fighting) abaixo do furo. O comentário do código dizia "desce para dentro do furo": sinal invertido | Sinal corrigido; entrada 0,15 s mais tarde para não cruzar a broca |
| 3 | 609–626 / cena 5 | Alto | O caminhão saía de cena levitando sobre o poço | Sai rodando pela direita, no mesmo intervalo |
| 4 | 345–608 / cenas 3–5 | Médio | Mastro da perfuratriz solto, com vão visível até o caminhão; sapatas soltas do chassi | Suporte do pivô; sapatas 0,08 mais altas |
| 5 | ~1290–1349 / cena 8 | Médio | Rótulos "AQUÍFERO CONFINADO" e "POÇO" sobrepostos no quadro final | Deslocamento do rótulo "POÇO" |
| 6 | 1063–1085 / cena 7 | Médio | "REVESTIMENTO" sob a legenda; "SELO SANITÁRIO" e "LAJE" cortados à esquerda | Destaques encerram 0,5 s antes |
| 7 | 1172–1192 / cena 7 | Médio | Gota azul atrás do badge "RESERVATÓRIO" | Badges saem quando a gota surge |
| 8 | ~1235–1250 / cena 8 | Baixo | "RECARGA" entrava cortado pela borda | Ordem de entrada dos rótulos invertida |
| 9 | Cortes 273, 445, 593, 775, 991 | Baixo | Badges e rótulos sumiam em 1 frame com a câmera contínua | O fade termina junto do corte; badges que saem juntos mantêm a posição |
| 10 | 620–684 / cena 5 | Baixo | Fundo do revestimento saliente e coplanar ao corte | Tampa do fundo recolhida para dentro do tubo |

Comparação: `antes-depois.jpg`.

### Itens avaliados e não alterados

| Item | Motivo |
| --- | --- |
| Frame 0 quase vazio (casa pequena brotando) | Intencional no código; preferência. Se virar capa, escolher outro frame |
| Casa cortada à direita, 90–170 | Transição de mergulho; o assunto já é o subsolo |
| Legenda sobre a broca ou o poço (420, 480, 540) | Legível e transitório; mover exigiria mudar a área segura de todo o vídeo |
| Lateral do aquífero lisa no diorama final | Todas as faces laterais são lisas; é estilo. Porém pode sugerir água sólida: candidato a revisão |
| Linha divisória sobre o poço ao abrir/fechar a tela dividida (776–781, 982–990) | Dura poucos quadros; faz parte da transição |
| Linhas verticais muito tênues na rocha sob o furo | Quase imperceptíveis; pendência de baixa gravidade |

## Rodada 2

Não executada. A inspeção deste render não encontrou regressão nem defeito relevante restante, e a rodada 2 depende da
crítica independente. Fica disponível para quando ela existir.

## Crítica independente: bloqueio

- `npm run review:critic` termina com `Defina OPENAI_API_KEY…`: não há chave configurada nem autorização de uso.
- O ambiente também não tem acesso de rede à API da OpenAI.
- Não há subagente com visão disponível. A crítica **não foi simulada**: as tabelas acima são só do agente principal.

Para realizá-la, há dois caminhos:

1. **Revisor externo com visão:** enviar o conteúdo de `pacote-revisor/` (instruções, roteiro, mapa de cenas, folha e
   47 quadros). Ele não contém as conclusões do Agente 1; não enviar este relatório nem `antes-depois.jpg`.
2. **Script:** numa máquina com `OPENAI_API_KEY` **e** acesso a `api.openai.com`, rodar `npm run review:visual` e
   `npm run review:critic`. Só a chave não basta neste ambiente.

`visual-critic.mjs` enviava só a folha e os 24 primeiros quadros (até o frame 593, fim da cena 4), sem roteiro nem mapa
de cenas. Agora envia todos os quadros identificados, o contexto e a rodada (`VISUAL_REVIEW_ROUND`), e usa os quadros do
MP4 quando existem em `out/mp4-frames/`. A montagem do pedido foi testada com `--dry-run`; **a chamada à API não foi
testada**. Com `SCALE=1` a folha pesa 40 MB e o pedido 74 MB: para a crítica, usar a escala padrão.

## Limitações

1. **Narração:** `public/audio/vo/s1..s8.wav` não existe no repositório, no ZIP, nas outras branches nem nas
   releases. Foi usado silêncio com a duração exata das falas. **Este MP4 não está pronto para publicar.**
2. Trilha e efeitos foram gerados pelos scripts do projeto (`music.py`, `sfx.py`).
3. `loudnorm.py` não foi aplicado: normalizar sem a voz elevaria a trilha a um nível errado. Aplicar após incluir a narração.
4. Render por software (SwiftShader), com Chromium 158 vindo do npm; `remotion.media` está bloqueado neste ambiente.

## Arquivos alterados

| Arquivo | Defeitos |
| --- | --- |
| `src/components/AnimatedCaptions.tsx` | 1 |
| `src/components/ArtesianWell.tsx` | 2, 10 |
| `src/components/DrillingMachine.tsx`, `src/components/World.tsx` | 3, 4 |
| `src/scenes/FinalScene.tsx` | 5, 8 |
| `src/data/scenes.ts` | 2, 6, 7, 9 (somente tempos) |
| `src/components/TechnicalBadge.tsx`, `src/scenes/PressureScene.tsx`, `src/scenes/RisingWaterScene.tsx` | 9 |
| `scripts/visual-critic.mjs` | Envio de todos os quadros, roteiro, mapa de cenas e rodada; `--dry-run` |
| `.gitignore` | MP4 e quadros de `entrega/` fora do Git |
