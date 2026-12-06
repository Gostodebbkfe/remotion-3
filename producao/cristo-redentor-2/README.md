# A noite em que o Cristo acendeu — Short 90 s (vídeo 2)

**Entrega:** `out/cristo-redentor-noite.mp4` — 1080×1920, 30 fps, 2700 frames (90,00 s), H.264 + AAC 48 kHz estéreo.
Folha de contato: `out/cristo-redentor-noite-sheet.png`; antes/depois da revisão do usuário:
`out/cristo-redentor-ajustes-antes-depois.png` (v1 guardada em `out/cristo-redentor-noite-v1.mp4`). Projeto local (não publicado).

Segundo Short do tema Cristo Redentor (o primeiro está em `../cristo-redentor/`): como a estátua foi
**executada** sem o escultor pisar no Rio (modelo de 4 m ampliado por quadrículas, cabeça em 50 peças
numeradas, molde negativo de argamassa, braços em balanço, andaimes sobre o abismo, montagem de cima
para baixo), a **inauguração de 12/10/1931** nas suas duas versões (sinal de rádio de Marconi × acendimento
no Rio) e a **iluminação de hoje** (142 refletores LED, controle por celular).

## Valores medidos ( arquivo final)

| Medida | Valor |
| --- | --- |
| Duração / frames / fps | 90,00 s · 2700 · 30 |
| Resolução | 1080×1920 (9:16) |
| Loudness integrado (ebur128) | **−14,0 LUFS** (bruto: −18,4) |
| True peak | **−1,49 dBTP** · 0 amostras ≥ −0,1 dBFS |
| LRA | 1,8 LU |
| Narração | voice-00 (TTS do ambiente), 209 palavras, **atempo 1,016** (limite 1,12) |
| Fala (comprimida) | 85,8 s; termina em 89,4 s; fade 89,4→90 s |
| Cortes (frames) | 0 · 318 · 622 · 979 · 1322 · 1662 · 1986 · 2335 · 2700 |
| Bitrate vídeo / áudio | 3,53 Mb/s / 293 kb/s · 43,2 MB |

O agente não ouve o áudio: só valores medidos são informados.

## Estrutura

- `src/data/scenes.ts` — fonte única do plano (poses de câmera, trilhas, objetos, badges, legendas, cues),
  em sincronia com `scene-plan.ts` (Fase 1, aprovado em 2026-12-03). `scripts/validate_plan.py` valida.
- `src/components/World.tsx` — o 3D inteiro num canvas só; troca de cena = movimento de câmera.
  `Statue.tsx` (Cristo em qualidade superior ao cenário: túnica torneada com dobras, braços em bloco
  arredondado, cabeça com cabelo/barba/coroa, pedestal com cornija; sombreamento liso e mosaico fino),
  `Studio.tsx` (oficina: modelo de 4 m com arames, folha quadriculada na parede com o desenho do Cristo
  — cresce ×7,5 em "ampliado" —, tanque de argamassa, negativo), `HeadPieces.tsx` (cabeça de gesso lisa já
  sobre as caixas → 50 blocos → cabeça lisa no topo da coluna), `Interior.tsx` (13 lajes, vigas em balanço),
  `Scaffold.tsx`, `Night.tsx` (refletores: cones + 4 luzes pontuais em volta da base), `City.tsx`,
  `Mountain.tsx`, `Railway.tsx`, `Lighting.tsx` (luz de recorte da estátua; a chave da noite esquenta com as luzes acesas).
- `src/scenes/Scene01…08.tsx` — camadas 2D (rótulos projetados, fichas de localização, mapa Roma→Rio,
  contador de refletores, resumo). `src/components/AnimatedCaptions.tsx` (legendas ≤ 17 caracteres,
  palavra a palavra com o `vo.json`), `TechnicalBadge.tsx` (badges ≤ 24 caracteres).
- `src/audio/Soundtrack.tsx` — narração + trilha (`public/audio/music.wav`, `scripts/music.py`) +
  efeitos (`public/audio/sfx/*.wav`, `scripts/sfx.py`), cues ligadas às palavras.
- `scripts/prepare_vo_local.py` — comprime pausas e gera `src/data/vo.json` (tempos reais por palavra).

## Reproduzir

```bash
cd producao/cristo-redentor-2
python3 scripts/validate_plan.py && npx tsc --noEmit && npx eslint src
python3 scripts/sfx.py && python3 scripts/music.py            # áudio sintetizado
python3 scripts/prepare_vo_local.py --seconds 90 --gap 0.45 --tail 0.6 --max-tempo 1.12
source scripts/chromium-env.sh && node scripts/render.mjs out/cristo-redentor-2-raw.mp4 --concurrency=2
python3 scripts/loudnorm.py out/cristo-redentor-2-raw.mp4 out/cristo-redentor-noite.mp4
python3 scripts/audiocheck.py out/cristo-redentor-noite.mp4
node scripts/preview-mp4.mjs 3000 out/cristo-redentor-noite.mp4        # player HTML5 do MP4 (preview)
source scripts/chromium-env.sh && node scripts/stills.mjs 480 545 690 2300   # stills 0,5× para revisão
```

Render neste ambiente (2 núcleos, GL por software): ≈ 66 min. A v2 foi montada com um trecho re-renderizado
(frames 480–621, rótulo da cena 2) emendado ao render completo (`ffmpeg concat`, CRF 18) antes do loudnorm.
Fontes dos fatos: `roteiro.md` §5.
