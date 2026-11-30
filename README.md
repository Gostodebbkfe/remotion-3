# Feliz Natal 2025 — vídeo de 20 s (Remotion)

Vídeo vertical de Natal (1080 × 1920, 30 fps, 20 s, com áudio) construído **a partir do layout
enviado**: o Papai Noel do layout de personagem (poses, expressões e recortes do corpo inteiro) e o
cenário "Entrega de presentes".

**Arquivo final:** [`out/feliz-natal-2025.mp4`](out/feliz-natal-2025.mp4) (H.264 + AAC, 1080×1920, 30 fps, 600 frames)
**Pôster:** [`out/poster.png`](out/poster.png)

## Download direto (hospedado no GitHub)

**Vídeo — link de download direto (17,5 MB, MP4):**

```
https://api.github.com/repos/Gostodebbkfe/remotion-3/contents/dist/feliz-natal-2025.mp4?ref=natal-2025-v1
```

**Pôster — link de download direto (PNG):**

```
https://api.github.com/repos/Gostodebbkfe/remotion-3/contents/dist/poster.png?ref=natal-2025-v1
```

O endpoint `contents` do GitHub exige o cabeçalho `Accept: application/vnd.github.raw` para devolver o
binário; no navegador, use a página do arquivo em
<https://github.com/Gostodebbkfe/remotion-3/blob/natal-2025-v1/dist/feliz-natal-2025.mp4> e clique em
**Download**.

```bash
curl -L -H "Accept: application/vnd.github.raw" \
  "https://api.github.com/repos/Gostodebbkfe/remotion-3/contents/dist/feliz-natal-2025.mp4?ref=natal-2025-v1" \
  -o feliz-natal-2025.mp4
```

Ou baixe pelo clone do repositório: a tag `natal-2025-v1` fixa a versão do arquivo.

```bash
git clone --depth 1 --branch natal-2025-v1 https://github.com/Gostodebbkfe/remotion-3.git
```

> Observação: os *assets* de release não puderam ser enviados porque o host de upload do GitHub
> (`uploads.github.com`) está bloqueado no ambiente de criação; por isso o MP4 fica versionado em
> `dist/` e o link aponta para a tag `natal-2025-v1`.

## Como o layout foi usado

| Elemento do layout | Onde aparece no vídeo |
| --- | --- |
| Cenário "Cenário — Entrega de presentes" (recortado do cabeçalho) | Palco principal (o "postal") nas 5 cenas — `public/scene-christmas.png` |
| Papai Noel (frente, 3/4, lado, costas) | Cena 2, em cartela de personagem; recortado em `public/sprites/` |
| Expressões **Feliz** e **Surpreso** | Minicartela "EXPRESSÕES" na cena 2 (troca de expressão na tela) |
| Pose **Pulando** | Ficha "PULANDO" na cena 2 |
| Pose **Carregando o saco** | Cena 3: o Papai Noel atravessa a cena caminhando, com o saco |
| Placa **"Feliz Natal!"** de madeira | Réplica em CSS apoiada no cenário no encerramento (cena 5) |
| Paleta (vermelho, creme, dourado, grafite) e tipografia do layout | Cores, badges e títulos do vídeo |

## Roteiro (sem narração; a história é contada pela imagem e pela trilha)

| Tempo | Cena | Imagem | Áudio |
| --- | --- | --- | --- |
| 00:00–03:36 (0–108) | **Neve** | Postal do cenário com neve caindo, câmera aproximando, título "Feliz Natal / Um instante de magia" | vento suave + trilha (celesta) |
| 03:18–07:18 (108–228) | **Papai Noel** | O Papai Noel do layout surge e se apresenta; cartelas de expressões e poses aparecem | sino mágico |
| 07:18–12:12 (228–372) | **O trenó passou** | Panorâmica pelo cenário (boneco de neve, poste, trenó) e o Papai Noel com o saco atravessa o quadro | passagem de trenó (jingles) |
| 12:12–16:12 (372–486) | **Para você** | O cenário volta ao menino recebendo o presente; um presente em destaque com etiqueta "para você" | brilho do presente |
| 16:12–20:00 (486–600) | **Feliz Natal** | O cenário se afasta formando o cartão; letreiro "Feliz Natal!" e assinatura "Boas festas" | sino grande + acorde final |

## Estrutura

```
src/
├── Root.tsx                composição "Natal2025" (1080×1920, 30 fps, 600 frames)
├── Natal.tsx               as 5 cenas + trilha/efeitos + transições
├── theme.ts                cores, fontes e medidas do palco
├── fonts.ts                @font-face local (o ambiente de render não tem fontes de sistema)
├── data/scenes.ts          cortes, legendas e cues de efeito
├── components/
│   ├── Backdrop.tsx        céu noturno, bokeh de luzes e vinheta
│   ├── Snow.tsx            neve em duas camadas de profundidade
│   ├── Stage.tsx           o "postal" com o cenário (cover, zoom/pan, moldura dourada)
│   ├── SantaIntro.tsx      cartela de personagem (corpo inteiro + expressões + pose)
│   ├── TitleBlock.tsx      faixa vermelha + subtítulo manuscrito
│   ├── Caption.tsx         legendas elegantes por cena
│   ├── GiftBox.tsx         presentes vetoriais (sem emoji)
│   ├── Wordmark.tsx        letreiro "Feliz Natal!" com glitter + ornamento
│   └── Fx.tsx              brilhos, partículas, estrela e flocos
└── utils/anim.ts           helpers de spring/interpolação determinísticos
```

## Comandos

```bash
npm install
npm run studio        # abre o Remotion Studio em http://localhost:3000
npm run render        # gera out/feliz-natal-2025.mp4
npm run typecheck     # tsc --noEmit
node scripts/stills.mjs 60 250 430 560   # stills de frames específicos em out/stills/
```

### Áudio (tudo sintetizado, sem samples e sem direitos de terceiros)

```bash
python3 -m venv .venv && .venv/bin/pip install numpy scipy soundfile
.venv/bin/python scripts/music.py   # public/audio/music.wav (20 s, Ré maior, 104 BPM)
.venv/bin/python scripts/sfx.py     # public/audio/sfx/*.wav
```

### Sprites a partir do layout

```bash
.venv/bin/python scripts/extract-sprites.py   # recorta poses/expressões em public/sprites/
```

O script usa flood fill a partir das bordas (mantém a barba branca opaca), mantém o maior
componente conectado (descarta vizinhos da folha), remove a sombra clara sob as botas e suaviza as
bordas.

## Medições do arquivo entregue

| Item | Valor medido |
| --- | --- |
| Resolução / fps | 1080 × 1920, 30 fps |
| Frames / duração | 600 frames / 20,00 s |
| Vídeo | H.264, CRF 18, faststart |
| Áudio | AAC 48 kHz estéreo, 256 kbps |
| Loudness | −14 LUFS (loudnorm 2 passadas), pico −1,46 dBTP |
| Tamanho | 17,5 MB |

## Limitações e notas

- **Não há narração** (sem TTS): o pedido era um vídeo de Natal a partir do layout, então a
  condução é visual + trilha original. Dá para acrescentar voz depois, com os tempos de `data/scenes.ts`.
- Os recortes vêm de uma imagem única, então têm a resolução da folha (ampliados 2× com nitidez).
- O áudio foi **medido** (picos/RMS por segundo e loudness), mas não foi ouvido: não há como validar
  timbre/mixagem por audição neste ambiente.
- O ambiente de render não tinha Chrome nem ffmpeg de sistema; usei o Chromium headless empacotado
  (`@sparticuz/chromium`) e o ffmpeg do próprio Remotion. Em uma máquina normal, `npm run render`
  baixa o Chrome do Remotion automaticamente e não precisa dessas variáveis.
