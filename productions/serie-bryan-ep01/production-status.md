# production-status — EP01 "O dia em que tudo parou"

**Status: CONCLUÍDO — EP01 PRODUZIDO, RENDERIZADO E VALIDADO (MP4 entregue).**

**Histórico:** v1 `253b61d` → v2 `975db17` (6 ajustes) → referência `402b27d` → v3 `83e5a3a`
(planejamento detalhado) → v4 `afd640f` (sincronização real Piper + silêncio absoluto) →
**produção final executada sob autorização explícita do usuário** (abaixo).

## O que foi FEITO nesta iteração (executado)

1. **Narração real gerada** — `python3 scripts/voiceover_piper.py --lines
   productions/serie-bryan-ep01/vo-lines.json` → **exit 0**; 8 clipes (`s1, s2, s3, s4a, s4b,
   s4c, s5, s6`) em `public/audio/vo/*.mp3`; guardas de consistência do Piper passaram.
   S4 dividida em 3 clipes para viabilizar o silêncio absoluto.
2. **Normalização/aparo** — `python3 scripts/prepare_vo.py` (**original, inalterado**) →
   **exit 0**; 8 wavs + `src/data/vo.json`; durações reais: 5,384 / 8,495 / 11,143 / 7,189 /
   2,025 / 4,428 / 6,041 / 6,870 s — **total 51,57 s**.
3. **Validação de sincronização** (somente checks executados):
   - vo.json: 8 keys; palavras monotônicas; `start ≤ end`; **todos os inícios dentro do clipe** ✅
   - nuance: fim da última palavra excede a duração aparada em 0,08–0,19 s (propriedade do
     prepare_vo original, que apara só o início) → clamp da última legenda na Fase 2; script não
     alterado.
   - `ffprobe` nos 8 mp3 ✅ (5,59/8,70/11,36/7,44/2,22/4,62/6,24/7,16 s)
   - `audiocheck.py` nos 8 mp3 ✅ peak −3,8…−4,1 dBFS; nos 8 wav ✅ −4,8…−6,5 dBFS;
     **0 amostras ≥ −0,1 dBFS** em todos (sem clipping)
   - wpm efetivo 142 (com pausas); 122 palavras reais.
4. **Distribuição corrigida com tempos reais:** S2 14→**13 s**, S3 13→**14 s**, S6 10→**10,5 s**
   → **total 80,5 s = 2415 frames** (faixa 75–85 ✅ · ≤90 ✅); todas as cenas com folga
   (menor: S3, 1,86 s).
5. **Silêncio absoluto S4:** janela **[261, 306) local = 1,500 s exatos com ZERO áudio** — s4a
   termina em 261, s4b começa em 312; nenhum cue na janela (guarda automática no scene-plan.ts);
   ambência mutada na Fase 2.
6. **Invisibilidade da ameaça** reforçada no roteiro §7 (silhueta, olhos, sombras suspeitas,
   reflexos, qualquer representação — proibidos em todo o EP01).

## Artefatos gerados

- `public/audio/vo/*.mp3` + `*.wav` (8 cada) — **não versionados** (convencão do repositório:
  áudios TTS são recriáveis; `public/audio/vo/` no `.gitignore`).
- `scripts/out/vo-timings.json` — já coberto pelo ignore `out/`.
- `src/data/vo.json` — **versionado** (precedente: `examples/poco-artesiano/src/data/vo.json`).
- `productions/serie-bryan-ep01/vo-lines.json` — texto exato enviado ao TTS (versionado).
- `roteiro.md` v4 e `scene-plan.ts` v4 — tempos reais, âncoras e guarda do silêncio.

## PRODUÇÃO FINAL (executada sob autorização do usuário — ordem de 6 passos)

1. **Ambientes e trilha** ✅ — `scripts/serie_audio.py` (procedural, numpy/scipy) → 11 arquivos
   em `examples/poco-artesiano/public/audio/` (cama 82 s, 9 sfx, drone 24 s), todos pico
   −1,0 dBFS; narração Piper (8 wavs) movida para `examples/poco-artesiano/public/ep01/vo/`
   (namespace isolado: o template PocoArtesiano espera `public/audio/vo/s1..s8` — usar os
   mesmos paths causava overlap no `<Track name="Narração">` e modal de erro no Studio).
2. **Cenas com aparência oficial do Bryan** ✅ — composição `Ep01Bryan` em
   `examples/poco-artesiano/src/Root.tsx` + módulo `src/ep01/` (config, scenes, Captions
   palavra-a-palavra de `voData.ts`, Soundtrack com automação da cama, Ep01Main com
   grade/vinheta/grão); 9 stills fotográficos (768×1376) em `public/ep01/` com referência
   oficial nos 6 shots de rosto; `npx tsc --noEmit` ✅.
3. **Stills de revisão** ✅ — 12 frames-chave via `npx remotion still` → folha de contato;
   inspeção visual executada (legendas conferidas frame a frame contra simulação: f0090/f0450/
   f0475/f0500/f0900/f1100/f1450/f1600/f1900/f2380 todos corretos).
4. **Continuidade visual/áudio/sincronização** ✅ — cortes secos confirmados, silêncio visual
   na janela (sem legenda), inserção do celular em S3, cartela em S6 252–315, enquadramentos
   sem cortes de cabeça; sincronização = anchors do v4 (nunca alterados).
5. **Render MP4** ✅ — `npx remotion render Ep01Bryan out/ep01-final.mp4 --gl=swangle
   --concurrency=2 --crf=17` → **exit 0, 2415/2415 frames, 146,8 MB**. (Primeira renderização
   `out/ep01.mp4` revelou 3 amostras de ringing do AAC no boundary do silêncio (−63,5 dBFS);
   causa = degrau de ganho da cama no frame 1431 → `bedVol` reescrito com keyframes suaves
   chegando a 0 no frame 1429; re-render `ep01-final.mp4` com silêncio 100% digital.)
6. **Validação ffprobe/audiocheck** ✅ (somente checks executados):
   - duração **80,500 s** · **1080×1920** · **30/1 fps** · **2415 frames** · H.264 + AAC 48 kHz
     estéreo · dentro de 75–85 s e < 90 s.
   - **janela [47,7–49,2 s) extraída do MP4 final: 72.000 amostras, 0 não-zero → silêncio
     digital absoluto** ✅ (fix do degrau validado).
   - audiocheck: pico **−3,44 dBFS**, **0 amostras ≥ −0,1 dBFS** (sem clipping); segundo 48 =
     −180 dB; narração presente antes (47 s) e depois (49 s).
   - diálogo s3 ~31–35 s e s4b ~49,4–51,4 s com energia de fala; trilha (drone) só ≥ 58 s.

**Entrega:** `/tmp/voice-sample/ep01/` servido em **:3031/ep01/** — página com player,
relatório de validação e galeria dos 12 stills (cópia da página também em
`productions/serie-bryan-ep01/player-page.html`). O MP4 final permanece em
`examples/poco-artesiano/out/ep01-final.mp4` (gerado, não versionado); áudios e stills gerados
seguem o `.gitignore` do repositório.

**Arquivos técnicos originais: NENHUM alterado** (`voiceover_piper.py`, `prepare_vo.py`,
`voiceover.py`, `sfx.py`, `music.py`, `sheet.py`, `stills.mjs`, composições originais intactos;
`PocoArtesiano` inalterado). Nada de serviços pagos; nada publicado.

**Honestidade:** o agente não ouve áudio — validação de áudio foi 100% numérica
(ffprobe/extração de amostras/audiocheck); escuta humana recomendada como confirmação final.
