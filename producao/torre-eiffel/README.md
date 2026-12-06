# A Torre Eiffel: como foi construída (e por que ainda está lá) — Short 90 s (vídeo 4)

**Estado: FASE 2 ENTREGUE — AGUARDANDO APROVAÇÃO (2026-12-05).** Mesmo formato e processo dos vídeos 1–3: 90 s · 1080×1920 ·
30 fps · pt-BR · diorama low-poly 3D (Remotion + React Three Fiber) · painéis 2D · narração única · fecho "Agora você sabe".

**Entrega:** `out/torre-eiffel.mp4` — 90,00 s · 2700 quadros · 1080×1920 · 30 fps · AAC estéreo 48 kHz · **−14,0 LUFS**
(LRA 3,1 LU) · pico **−1,47 dBFS** (0 amostras ≥ −0,1 dBFS) · 85 MB. Folha de entrega `out/torre-eiffel-sheet.png`
(17 quadros do MP4 final: cortes reais + momentos-chave). Capa `out/torre-eiffel-thumbnail.{png,jpg}` (1080×1920).

**Espinha única:** como a Torre Eiffel foi construída — e por que ela ainda está lá. Gancho (300 m em 1889, 20 anos de prazo) →
por que existiu (Exposição Universal, concurso, protesto dos artistas, contrato de 20 anos) → como (bases com ar comprimido →
peças prontas da fábrica → 2 anos de montagem com guindastes trepadores e turmas de rebite → topo calculado para o vento) →
por que ainda está lá (1909: salva pelo telégrafo sem fio → hoje). Cada cena responde à pergunta do gancho; nenhuma
curiosidade solta (lição da v1 do vídeo 3).

## Estrutura (cortes REAIS, derivados da voz)

| # | Cena | Quadros | s | Narração (resumo) |
| --- | --- | --- | --- | --- |
| 1 | Gancho | 0 – 311 | 10,37 | Em 1889, Paris ergueu uma torre de 300 metros. Tinha 20 anos para ser desmontada. Como? E por que ainda está lá? |
| 2 | Por quê (1) · Exposição Universal | 311 – 610 | 9,97 | Exposição de 1889, centenário da Revolução; o concurso escolheu a entrada: o arco de ferro de Eiffel |
| 3 | Por quê (2) · Protesto e prazo | 610 – 976 | 12,20 | "Inútil e monstruosa"; Eiffel responde; o contrato dizia: vinte anos, depois seria desmontada |
| 4 | Como (1) · Bases | 976 – 1272 | 9,87 | Quatro pilares de pedra; os dois do Sena desceram abaixo do rio em cápsulas de ar comprimido. Tudo no mesmo nível |
| 5 | Como (2) · Peças | 1272 – 1568 | 9,87 | Tudo pré-fabricado: 18 mil peças, 2,5 milhões de rebites, furos com décimos de milímetro |
| 6 | Como (3) · Montagem | 1568 – 1973 | 13,50 | 2 anos, 2 meses e 5 dias, 300 operários, guindastes que sobem junto; cada rebite = 4 homens |
| 7 | Como (4) · Topo e vento | 1973 – 2361 | 12,93 | Março de 1889: 300 m, a mais alta do mundo; as curvas são cálculo; o topo balança poucos cm |
| 8 | Por que ainda está lá | 2361 – 2700 | 11,30 | 1909: o prazo venceu; virou antena do telégrafo sem fio. Hoje: 6 milhões de visitas/ano. Agora você sabe |

Roteiro completo com fontes (≥ 2 referências por fato) e simplificações declaradas: **`roteiro.md`** (§4 áudio, §5 fontes).

## O que foi feito na Fase 2

- **Voz:** síntese pt-BR (`voice-01`, mesma dos vídeos 1–3), 8 clipes → `prepare_vo_local.py` (atempo 1,0058; fala 85,78 s;
  última palavra termina em 89,38 s). **Os tempos por palavra são estimados por sílabas** (o ambiente não devolve timestamps);
  legendas e âncoras de câmera/trilha derivam deles.
- **Mundo 3D (`src/components/`):** `Tower` (treliça instanciada, 4 pernas com a curva real, arcos decorativos, 1º/2º andar,
  topo, bandeira `flag.rise`, antena `antenna.on`, `tower.build` 0→1, `cutOpen` esconde o pilar NO na cena 4) · `Foundations`
  (corte do solo `CUT` com camadas, **pilar NO cortado em quarto — quadrante SE removido, lado da câmera e do sol** — e a
  cápsula de ar comprimido: soalho de aço, câmara 1,9 u (~4,8 m, exagerada para leitura), teto, tubo de ar, lampião interior,
  3 escavadores, casa do compressor) · `Ground` (Champ de Mars, Sena, Pont d'Iéna, Trocadéro com palácio e torres, École
  Militaire, Invalides, brita do pátio) · `City` (haussmanniana instanciada; `city.modern` troca para a Paris de hoje) ·
  `Fair` (pavilhões, Dôme Central, Palais des Machines, fábrica com fumaça; `fair.on`) · `Yard` (pátio ao sul: pilhas de
  vigas, chapas de junção, barris de rebite, mesa dos desenhos com a planta azul, barracão, guindaste de madeira, vagões;
  `yard.pieces` cresce/encolhe) · `Scaffold`, `Cranes` (guindastes trepadores sobem com a frente de montagem) · `People`
  ( multidão, operários, turma do pátio e `RivetCrew`: 4 homens em escala humana no 1º andar — forno com brilho, rebite
  incandescente, holder e 2 marteladores) · `Wind` (linhas de vento instanciadas; `wind.amount`; balanço do topo ×20 declarado).
- **Overlays 2D (`src/scenes/Scene01..08.tsx`):** régua vertical 300 m com os andares (perpendicular à direção da câmera,
  rótulo abaixo do badge), etiqueta "PRAZO: 20 ANOS", título "COMO? E POR QUE"; rótulos projetados (Domo, arco de entrada),
  painel do concurso; jornal *Le Temps* com o protesto e a resposta de Eiffel; rótulos e cotas do corte (nível do Sena,
  cápsula, argila, ar comprimido); painel da fábrica (18.038 · 5.300 · 2,5 M · 0,1 mm) + rótulo da planta; linha do tempo
  1887→1889 e esquema da turma de rebites (1 aquece · 1 segura · 2 martelam, acendendo com a narração); cota 300 m, rótulo
  das curvas, chamada "6–9 cm (exagerado ×20)"; ficha "1909 · O PRAZO VENCEU", ondas de rádio a partir da ponta da antena,
  brilho dourado no fecho. Badges e legendas palavra a palavra vêm do plano.
- **Câmera:** poses `orbit` no plano; cada cena **segura** a pose-chave com duas keys (chegada + partida) — sem isso a
  câmera viaja continuamente e atravessa a estrutura. Enquadramentos conferidos com `cam-probe.ts` e stills a 0,5×.
- **Áudio:** 47 efeitos (44 do motor + `hammer`, `hiss`, `crane`), 29 cues `ready` (`check-audio.py` OK). **Trilha nova**
  (`scripts/music.py`): 96 bpm, valsa 3/4 em lá menor com baixo "um-pá-pá", motivo de martelo de rebite em colcheias com
  acento no tempo 2 (gancho → some no protesto, onde o baixo "erra" a nota → clanks binários na fábrica → na montagem o
  ostinato acelera e depois dois martelos se alternam em "dois martelavam" → acorde maior longo em ré no topo → bipes de
  telégrafo viram o motivo em sol maior → **silêncio em "Agora você"** e um último acorde). Música a 0,5 com ducking para
  0,17 sob a voz. Medida isolada: −11,8 LUFS, LRA 5,6.
- **Pós:** render em 2 partes de concorrência (57 min, 1,27 s/quadro) → `loudnorm.py` (2 passadas, −14 LUFS, TP −1,5)
  → `audiocheck.py` → `delivery-sheet.py` → `thumbnail.mjs`.

## Arquivos

- `roteiro.md` · `scripts/narration.json` (210 palavras) · `scene-plan.ts` → `src/data/scenes.ts` (`sync-plan.py`;
  **`gen-plan-eiffel.py` sobrescreve os ajustes manuais — não rodar**) · `src/data/vo.json` · `public/audio/vo/` · `vo-raw/`.
- `src/components/towerConstants.ts` (1 u3d = 2,5 m; `PIERS`, `CUT`, alvos de câmera) · `src/theme.ts` · `src/Thumbnail.tsx`.
- `scripts/`: `sync-plan.py`, `validate_plan.py`, `plan-probe.ts`, `cuts-probe.ts`, `cam-probe.ts`, `prepare_vo_local.py`,
  `check-audio.py`, `sfx.py`, `sfx-extra.py`, `music.py`, `loudnorm.py`, `audiocheck.py`, `delivery-sheet.py`, `stills-grid.py`,
  `stills.mjs`, `render.mjs`, `thumbnail.mjs`, `preview-mp4.mjs`, `chromium-env.sh`.
- `out/`: `torre-eiffel.mp4` (final) · `torre-eiffel-raw.mp4` (pré-loudnorm) · `torre-eiffel-sheet.png` · `sheet/` ·
  `torre-eiffel-thumbnail.{png,jpg}` · `stills/`, `review/` (quadros de QC).

## Reproduzir

```bash
cd producao/torre-eiffel
export PATH=/home/user/.local/bin:$PATH
# editar o plano à mão → dados → validação → sondagem → tipos → lint
python3 scripts/sync-plan.py && python3 scripts/validate_plan.py && npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src
# stills (0,5×) e folha de contato
source scripts/chromium-env.sh && node scripts/stills.mjs 270 600 1255 && HOME=/home/user python3 scripts/stills-grid.py 3
# voz, efeitos, trilha
HOME=/home/user python3 scripts/prepare_vo_local.py && python3 scripts/sfx-extra.py && HOME=/home/user python3 scripts/music.py && HOME=/home/user python3 scripts/check-audio.py
# render (≈1 h) → loudnorm → QC → folha → capa
node scripts/render.mjs out/torre-eiffel-raw.mp4 --concurrency=2
HOME=/home/user python3 scripts/loudnorm.py out/torre-eiffel-raw.mp4 out/torre-eiffel.mp4 && HOME=/home/user python3 scripts/audiocheck.py out/torre-eiffel.mp4
HOME=/home/user python3 scripts/delivery-sheet.py out/torre-eiffel.mp4 out/torre-eiffel-sheet.png && source scripts/chromium-env.sh && node scripts/thumbnail.mjs
# prévia com áudio no Studio: npm run studio (porta 3002; composições TorreEiffelShort e Thumbnail)
```

`node_modules` é symlink para `../muralha-da-china-2/node_modules` (disco limitado). `chromium-env.sh` define `HOME=/tmp` —
scripts Python com Pillow/numpy precisam de `HOME=/home/user`.

## Se precisar de alterações

- Narração/palavras: `scripts/narration.json` → `prepare_vo_local.py` → **editar `scene-plan.ts` à mão** (W("sN", i) aponta
  para a palavra i) → `sync-plan.py && validate_plan.py && plan-probe.ts` antes de qualquer render.
- Câmera/trilhas/badges/legendas: `scene-plan.ts` (poses em `P`, animações por cena). Câmera: sempre duas keys para segurar
  uma pose. Rótulos laterais (régua): deslocamento perpendicular à direção da câmera (`sideOf` em `Scene07.tsx`).
- Figuras (0,7 u de altura) ficam escondidas atrás de móveis de 0,95 — a mesa dos desenhos tem 0,62.
- Hooks (`useMemo` etc.) sempre **antes** de qualquer `return null` (visibilidade alterna entre quadros; stills não acusam,
  o render/Studio sim).
