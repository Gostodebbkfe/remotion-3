# Crítica de direção — "Como as pirâmides foram construídas?"

Parecer feito em cima do corte com voz neural (90,10 s, 1080×1920, 30 fps): 47 quadros amostrados
a cada 2 s, frames em resolução cheia nos pontos críticos, envelope de áudio a 20 ms, curva de
movimento por cena (diferença de pixels a 5 fps) e medição de sincronia das legendas.

## Veredito

Funciona como explicador, não como filme. A espinha dramatúrgica está certa e o diorama único é a
melhor decisão do projeto. Os problemas eram todos de **acabamento de direção** — e é isso que esta
rodada corrigiu.

## O que está bom

- O poço de água como nível (cena 8): demonstração física, não diagrama. Modelo para as outras cenas.
- O corte da pirâmide (cena 9) resolve em imagem o que a narração não explica em palavras.
- Mundo persistente: Gizé, o rio, a vila e a pedreira no mesmo espaço — o espectador constrói um mapa.
- Identidade de cor (areia/dourado + turquesa) consistente e assinada.

## Problemas encontrados → o que foi feito

| # | Problema medido | Correção aplicada |
| --- | --- | --- |
| 1 | **Legendas colavam palavras** ("NEMESTAVAPERTO", "DONILOBARCOS"): `columnGap: 18` era comido pelo `WebkitTextStroke: 11px` + `scale 1,14` da palavra ativa | corpo 66→54 px, stroke 11→8 px, vão 18→30 px, `whiteSpace: nowrap` + `flexShrink: 0`, `MAX_CHARS` 16→13 (`AnimatedCaptions.tsx`) |
| 2 | **Legenda em 74% da altura** — faixa coberta pelo nome do perfil/descrição/botões do Reels e TikTok | `SAFE.captionCenterY` 1418→1216 (63%) + véu escuro suave atrás do texto (`theme.ts`, `AnimatedCaptions.tsx`) |
| 3 | **Mixagem chapada**: fala −21,0 dB vs pausas −25,1 dB (4,1 dB de separação), trilha a −13,3 dB dentro de um respiro, LRA 3,0 | bed 0,42→0,30, ducking 0,13→0,045, ataque 9→5 frames, soltura 26 frames, SFX −20% (`Soundtrack.tsx`) |
| 4 | **Câmara do rei a 56% da altura** (a real está a ~29%): o corte lia como templo no ápice | `chamberY` 0,56→0,30, galeria 0,40→0,20, rainha 0,34→0,16, poços de ventilação reposicionados (`Interior.tsx`, `InteriorScene.tsx`) |
| 5 | **Sol-adesivo**: `radial-gradient` bege de 300 px, sem núcleo, parado na tela enquanto a luz 3D gira | três camadas (disco de 74 px + coroa de 190 px + brilho de horizonte) (`Background.tsx`) |
| 6 | **A noite era só filtro**: céu azul-noite com pirâmide branca de dia | `utils/sky.ts` passou a alimentar também o `Lighting`: chave −62%, cor para azul-luar, preenchimento +50% e mais frio |
| 7 | **Fecho abrupto**: fade de 4 frames (0,13 s) engolia imagem e badge juntos | fade de 33 frames terminando em preto + **cartão final** acima do fade, com a tese e a assinatura (`EndCard.tsx`, `scenes.ts`) |
| 8 | **Pirâmide lia como parede de tijolos** (junta escura de 4 px em escala 4×4) | junta clara e fina de 1 px na textura de alvenaria (`Textures.ts`) |
| 9 | **Revestimento de Tura parecia papel**: herdava as juntas e era opaco | superfície polida sem textura, cor `#fffaf0`, emissivo 0,22+ (`Pyramids.tsx`) |
| 10 | **Revelação desperdiçada**: câmera já abria colada, plano era uma parede branca | cena 10 refeita em dois tempos: pirâmide branca inteira (d≈31) e só no fim o push-in na face polida (d≈19) |
| 11 | **Quadro morto na pergunta central**: pirâmide no canto e 60% de areia | câmera da cena 6 refeita (alvo no eixo da pirâmide, d 22→20) |
| 12 | **Bloquinho com 12 tijolos** contradizia "2,5 t por bloco" | textura `quarry` (face de pedreira, sem juntas) no bloco-herói, no trenó e nos blocos soltos (`Textures.ts`, `Pyramids.tsx`) |
| 13 | **Trabalhadores-pino de boliche** (cone sem ombro) | tronco com cintura e ombros, pescoço e turbante (`Workers.tsx`) |
| 14 | **Margem do Nilo como gramado** (tira verde de 0,9) | faixa estreita e irregular + 22 touceiras de junco (`Plateau.tsx`) |
| 15 | **Badge "ESPIRAL" nunca aparecia** (`disappearAt` antes do `appearAt`) | corrigido em `scenes.ts` |
| 16 | **Rótulos duplicando badges** ("NILO", "calcário de Tura") e **rótulo cortado pela borda** | rótulos removidos; `WorldLabel` agora estima a própria largura e se mantém na área segura (`WorldLabel.tsx`) |
| 17 | **Rótulos caindo na faixa da legenda** | `WorldLabel` sobe automaticamente quando o balão entraria na faixa central (`WorldLabel.tsx`) |
| 18 | **Plinto escuro como barra de letterbox** nos planos baixos | `#3d2c1e`→`#5a4330` (`Plateau.tsx`) |
| 19 | **Espuma do Nilo como viga branca** atravessando o quadro | quatro trechos curtos e desencontrados (`Nile.tsx`) |

## O que continua em aberto (próxima rodada)

- **Ritmo metronômico**: as 12 cenas duram entre 5,8 e 7,1 s. Faltam acentos curtos (1,8–2 s) nos
  picos e um plano longo para a revelação. Mexer nisso exige refazer a timeline inteira
  (`SCENE_FRAMES` é derivado da narração).
- **Escala humana nos primeiros 20 s**: nenhuma figura antes da cena 2.
- **Multidão final**: ainda lê como textura de longe; falta um ângulo de perfil e dois
  trabalhadores em primeiro plano.
- **Física**: sombra dura, um sol, sem luz de rebote da areia.
- **Alinhamento forçado das legendas**: 89% dos inícios de palavra caem a ≤120 ms da subida de
  energia (erro mediano −20 ms, p90 130 ms) — bom, mas um *forced alignment* (Whisper) tornaria exato.


## Resultado medido depois da rodada

| Métrica | Antes | Depois |
| --- | --- | --- |
| Separação fala ↔ respiro | 4,1 dB | **4,8 dB** |
| Pico dentro dos respiros | −13,3 dB | **−17,0 dB** (−3,7 dB) |
| Loudness integrado | −14,28 LUFS | **−14,08 LUFS** |
| True peak | −1,12 dBTP | **−1,25 dBTP** |
| Tamanho / bitrate | 88,9 MB · 7 694 kb/s | **84,7 MB · 7 321 kb/s** |
| Duração | 90,10 s | 90,10 s |

Arquivo final: `preview/piramides-giza.mp4` (1080×1920, 30 fps, h264 + AAC 48 kHz estéreo 196 kb/s).


## Rodada de construção (pedido do usuário)

- **Pisca-pisca na base** = moiré de textura (juntas de 1 px, `NearestFilter`, sem anisotropia).
  Corrigido na fonte: filtragem, anisotropia 16, textura 512 px, blocos maiores e sem face
  inferior coplanar com o platô.
- **Rig**: pernas/braços com pivô, tronco e cabeça animados, passo com subida de quadril,
  fases dessincronizadas por posição; `BuildCrew` para a obra.
- **Narrativa de construção**: pirâmide pronta no gancho → cai a 22% no corte → cresce até fechar
  em 100% no fim da cena 9 → recebe o revestimento na cena 10. A rampa cresce junto e recolhe na
  cena 7 (onde as hipóteses tomam o lugar dela).
