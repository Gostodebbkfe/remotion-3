# production-status — EP01 "O dia em que tudo parou"

**Status: SINCRONIZAÇÃO REAL CONCLUÍDA E VALIDADA — AGUARDANDO AUTORIZAÇÃO FINAL para produção
(cenas/animação/MP4).**

**Histórico:** v1 `253b61d` → v2 `975db17` (6 ajustes) → referência `402b27d` → v3 `83e5a3a`
(planejamento detalhado) → **v4** — sincronização real Piper + silêncio absoluto + invisibilidade
reforçada.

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

## NÃO executado (bloqueado até a autorização final)

- ❌ MP4/render; ❌ stills/animação; ❌ ambência/trilha/sfx (`status: "planned"`);
- ❌ nenhum arquivo técnico original alterado (`voiceover_piper.py`, `prepare_vo.py`,
  `voiceover.py`, composições intactos).

## Pendências

1. **AUTORIZAÇÃO FINAL do usuário** para iniciar a produção (cenas → áudio ambiente → MP4).
2. Confirmar na autorização: estilo realista (prevaleceu sobre a escolha anterior "ilustração")
   e ritmo 142 wpm (ou recalibragem de `--length-scale`).
3. Imagem do Bryan: ✅ recebida e versionada.

## Próximos passos SOMENTE após autorização final

1. Ler `references/pipeline-fase2.md`.
2. Montar a composição do EP01; levar os áudios validados ao `public/` do projeto; realinhar
   com âncoras `W(key, palavra)`.
3. Gerar ambência/trilha/sfx locais; legendas de `vo.json`.
4. Cenas realistas (referência oficial) → revisão → MP4 ≤90 s → ffprobe → `CONCLUÍDO`.
