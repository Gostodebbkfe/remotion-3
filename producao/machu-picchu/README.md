# Machu Picchu — como foi construída (e por que ainda está de pé) · Short 90 s (vídeo 9)

**Estado: ENTREGUE v4.1 (render + QC + sheet + thumbnail).** Mesmo formato e processo
dos vídeos 1–8: 90 s · 1080×1920 · 30 fps · pt-BR · diorama low-poly 3D (Remotion + React Three Fiber) · painéis 2D ·
narração única · fecho "Agora você sabe".

**Espinha única:** a cidade inca que nunca caiu — cada cena responde ao gancho ("como? e por quê?"):
gancho (2.430 m, duas falhas, 5 séculos de pé) → por quê (Pachacuti, retiro real/santuário) → como (60 % da obra no
subsolo → terraços-filtro → pedras que dançam → canal/16 fontes/129 drenos) → por que some (esvaziada ~1550,
espanhóis nunca a encontram) → hoje (1911, UNESCO 1983, "o segredo está debaixo das pedras").

Roteiro completo com fontes (≥ 2 por fato) e simplificações declaradas: **`roteiro.md`**.

## Áudio (pronto)

- Narração voice-06 (v4): 8 clips brutos em `public/audio/vo-raw/` → `scripts/prepare_vo_local.py`
  (--seconds 90) → `public/audio/vo/s1..s8.wav` + `src/data/vo.json` · fala total 85,82 s · timeline 89,42 s.
- v4.1: cena 2 mostra a subida em 3D por etapa (trilha com carregadores articulados, pedreira, rampas,
  terraços com lavradores, cidade no topo); sem diagrama 2D; detalhes em `production-status.md`.
- Trilha e SFX: pendentes (`scripts/music.py`, `scripts/sfx.py` — pentatônica andina, vento/chuva/água/pedra/tremor).

## Plano e motor (pendentes, Fase 1b)

- `scripts/gen-plan-machu.py` → `scene-plan.ts` → `scripts/sync-plan.py` → `src/data/scenes.ts` (fonte da verdade: o `.py`).
  **Atualmente `scene-plan.ts`/`src/data/scenes.ts` são cópias provisórias do Taj (só para o tree compilar).**
- Motor 3D novo em `src/components/` (crista entre Huayna Picchu e a montanha Machu, cânion do Urubamba a 450 m,
  terraços em camadas, setor urbano, escadaria de fontes, pedreira, corte subterrâneo, névoa/chuva/sismo).
- Storyboard `storyboard/storyboard-sheet.png` para aprovação antes do render.

## Comandos (cwd = esta pasta)

- Plano: `HOME=/home/user python3 scripts/gen-plan-machu.py && python3 scripts/validate_plan.py && python3 scripts/sync-plan.py && npx tsc --noEmit && npx eslint src`
- Narração: `HOME=/home/user python3 scripts/prepare_vo_local.py --seconds 90`
- Stills: `source scripts/chromium-env.sh && SCALE=0.5 node scripts/stills.mjs <frames>`
- Render: `node scripts/render.mjs out/machu-raw.mp4 --concurrency=1` → `loudnorm.py` → `out/machu.mp4`
- QC: `audiocheck.py` → `check-audio.py` → `flicker-probe.py` → `delivery-sheet.py` → `thumbnail.mjs`
- Preview: `node scripts/preview-mp4.mjs <porta> out/machu.mp4`
