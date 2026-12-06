# Status de produção — A noite em que o Cristo acendeu (Short 90 s)

> Vídeo 2 do tema Cristo Redentor. Mesmo motor/diorama do vídeo 1 (`../cristo-redentor/`), conteúdo novo.

## Estado atual (2026-12-03) — ENTREGUE, com ajustes da revisão do usuário (v2)

**Fase 2 concluída (v1 entregue e aprovada como "ótimo").** Revisão do usuário no preview pediu três ajustes
(seção abaixo); aplicados, verificados em stills e renderizados de novo. `out/cristo-redentor-noite.mp4`
(1080×1920 · 30 fps · 2700 frames · 90,00 s · −14,0 LUFS · −1,49 dBTP · LRA 1,8 · 43,2 MB), valores medidos em
`README.md`. A v1 fica em
`out/cristo-redentor-noite-v1.mp4` só para comparação. Folha de contato: `out/cristo-redentor-noite-sheet.png`.
Preview: porta 3000 = player HTML5 do MP4 final (`scripts/preview-mp4.mjs`); Studio na 3001.

| Etapa | Status |
| --- | --- |
| Fase 1: roteiro, `scene-plan.ts`, `narration.json`, storyboard | ✅ aprovada 2026-12-03 |
| Motor 3D único + camadas 2D + trilha/SFX | ✅ |
| TTS: s1, s2, s3 (s3a + 0,38 s + s3b), s4–s8 — texto da s3 aprovado: "Então veio em 50 peças numeradas, remontada lá em cima." | ✅ |
| `vo.json` real → cortes 0 · 318 · 622 · 979 · 1322 · 1662 · 1986 · 2335 · 2700 | ✅ |
| Render (66 min, 2 núcleos, GL por software) → loudnorm → audiocheck → sheet → README | ✅ |
| Pedido do usuário: Cristo com qualidade superior ao cenário (ver seção abaixo) | ✅ no vídeo 2 |
| Portar o Cristo HD para o vídeo 1 e renderizar de novo | ⏳ só se o usuário pedir |
| Ajustes da revisão (arames/quadriculado, cabeça na estação, iluminação total) | ✅ aplicados e renderizados (v2) |

Pendências: nenhuma para o vídeo 2. Observação: o shim `~/.local/bin/ffmpeg` se perde a cada reset do
ambiente — `loudnorm.py`/`audiocheck.py` agora caem para o binário do `imageio_ffmpeg`.

## Ajustes da revisão do usuário (2026-12-03) — v2

Três observações do usuário ao assistir pelo preview, e o que mudou:

1. **0:14 "coberto de arames" mostrava a mão do Cristo e tirava o Cristo do foco; o quadriculado não aparecia ampliado.**
   - O close da mão (pose `officeHand`) foi removido. Nova pose `officeWires` (plano médio de cabeça + peito do
     modelo de 4 m, braços saindo de lado): o Cristo inteiro em foco, coberto pelos 24 arames + 4 varões.
   - O papel no cavalete virou uma **folha quadriculada pregada na parede do fundo, atrás do modelo**
     (`GridSheet` em `Studio.tsx`, textura de canvas 2080 × 3040: grade 10 × 15 + desenho à tinta do Cristo
     com 0,95 u3d). Janela e prateleira mudaram de lado para liberar a parede; o escultor foi para a direita.
   - Em "desenho quadriculado" a câmera afasta e mostra a folha inteira com o desenho (pose `officeGrid`,
     rótulo QUADRICULADO na cabeça do desenho); em "ampliado quase oito vezes" a própria folha cresce ×7,5
     a partir do centro (trilha `grid.scale` aplicada à folha 3D; o modelo esmaece) — a grade fica visivelmente
     ampliada. A folha volta ao normal no início da cena 3 (sob a ficha) para não dominar a oficina da cena 4.
   - Câmera da cena 2: hookEnd → officeWide (0–15) → hold até W9−6 → officeWires (W11+2) → hold até W15−4 →
     officeGrid (W17+6) → fim. Cena 3 começa em officeGrid (antes officeWide).
2. **0:23 "a cabeça": surgia do nada uma coisinha dentro da rocha, toda quadriculada.**
   - A cabeça de gesso agora é a própria cabeça da estátua em escala 0,78 (cabelo, barba, nariz, coroa; material
     liso de gesso) e **já está sobre as caixas quando a câmera chega** (`head.appear` 0→10 sob a ficha de
     localização). Só se parte em 50 blocos em "50 peças" (W19) e volta a ser a cabeça lisa no topo da coluna
     quando os blocos convergem (fim de `head.assemble`). O cubo 5×5×2 de blocos (que parecia uma grade)
     não aparece mais como "cabeça". `HeadPieces.tsx` reescrito; `blockState()` mantido para os rótulos Nº.
3. **Luzes acesas: o Cristo deve ficar totalmente iluminado.**
   - Antes: 2 spots com cone estreito acendiam só o tronco; cabeça, ombros e braços ficavam na sombra azul.
   - Agora: 4 luzes pontuais quentes em volta da base (`Night.tsx`, uma por refletor de 1931, sem cone duro),
     emissivo uniforme na casca (`Statue.tsx`: `uStone·uGlow·(0,9−0,25·altura)`, quente) e a luz-chave da noite
     esquenta quando `lights.on` (`Lighting.tsx`). Antes do acendimento a estátua continua silhueta escura.

Validação: `validate_plan.py` OK (cena 2 hookEnd→officeGrid, cena 3 officeGrid→headTop), `tsc`/`eslint` OK,
stills revisados (cena 2: 400–615; cena 3: 635–950; noite: 2200–2690; cena 4–6 sem regressão).

## Cristo em qualidade superior ao cenário (pedido de 2026-12-03)

`src/components/Statue.tsx` reescrito: túnica por revolução (perfil + 16 dobras verticais, seção elíptica),
braços em bloco arredondado único, mãos chatas alinhadas pela face superior e caídas, cabeça com cabelo
(tampa + nuca + mechas), barba em cunha, nariz, coroa com 8 pontas, inclinação da cabeça, pedestal com
cornija e porta; sombreamento liso (sem flat shading), mosaico de pedra-sabão mais fino (células ~30 cm,
junta suave, veio). Cotas inalteradas (pés 22,1 · ombros 28,0 · mãos ±3,55 · cabeça 29,6 · topo 30,1).
`Lighting.tsx`: luz de recorte direcionada à estátua (dia 1,15 → noite 0,28). `Interior.tsx`: vigas dos
braços contidas no bloco (±3,0). `Studio.tsx`: arames seguem `figureRadiusAt()`. O cenário continua low-poly.
Mesma geometria serve à silhueta-fantasma (c1), à casca (c6), à estátua acesa (c7–8) e ao modelo de 4 m (c2).

## Valores medidos da narração (voice-00, 24 kHz)

- Brutos: s1 11,20 s · s2 10,96 · s3 12,98 (s3a 7,56 + 0,38 + s3b 5,04) · s4 12,28 · s5 11,84 · s6 11,68 · s7 12,40 · s8 12,84.
- Comprimidos (`--gap 0,45 --tail 0,6`): s1 9,96 · s2 9,67 · s3 11,46 · s4 10,98 · s5 10,89 · s6 10,33 · s7 11,19 · s8 11,35
  = 85,8 s; **atempo 1,016** (orçamento 85,8 s; nenhum corte de texto além da palavra aprovada na s3).
- Cortes resultantes (frames): 0 · 318 · 622 · 979 · 1322 · 1662 · 1986 · 2335 · 2700.

## Decisões

- **Ângulo:** execução da obra + inauguração (duas versões do acendimento) + iluminação atual.
- **Narração: 210 palavras** — meta rate ≤ 1,12 cumprida sem cortes (1,00 medido).
- **Cena 3:** o TTS bloqueou "cortada/dividida"; o usuário aprovou "veio em 50 peças numeradas" (26 palavras;
  índices 50/peças/remontada = 19/20/22; legendas e cues remapeadas nos dois planos).
- **Motor:** um único canvas 3D; troca de cena = movimento de câmera; componentes leem trilhas globais.
  Fichas de localização (2D, tela cheia) cobrem os voos entre diorama e oficina (12 frames).
- **Revisão visual por stills** (0,5×): corrigidos enquadramentos (close da mão + papel quadriculado, tanque +
  banco do negativo dentro da sala ampliada, estação com o pilar fora do quadro, tilt dos andaimes de baixo),
  silhueta-fantasma a 30 % na s3, rótulos presos à área segura e fora da faixa das legendas, gap das legendas.

## Reproduzir a validação

```bash
cd producao/cristo-redentor-2
python3 scripts/validate_plan.py            # 155 wpm (ou 165 / 170)
npx tsc --noEmit && npx eslint src
source scripts/chromium-env.sh && node scripts/stills.mjs 480 545 600 690 850 1100 1500 2300 2450   # stills 0,5×
HOME=/home/user python3 scripts/stills-sheet.py out/review/planeta.png 480 545 600 690 850 1100 1500 2300 2450
```
