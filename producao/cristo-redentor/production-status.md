# Status de produção — Cristo Redentor (Short 90 s)

- **Projeto:** `producao/cristo-redentor/` (pasta de produção; na Fase 2 o projeto Remotion nasce aqui ou em
  subpasta, sem sobrescrever nada).
- **Skill/pipeline:** `remotion-problem-resolve-video/` (extraído de `remotion-problem-resolve-video.zip`):
  `SKILL.md`, `assets/template/` (motor), `scripts/` (TTS, sfx, trilha, stills, loudness), `references/`
  (contrato, pipeline Fase 2, diorama 3D, doc Remotion), `examples/poco-artesiano/` (exemplo entregue).
- **Data:** 2026-12-01 · **Fase atual:** CONCLUÍDO — MP4 final renderizado e verificado (`out/cristo-redentor.mp4`).

## Versão do roteiro

| Versão | Data | Mudanças | Aprovação |
| --- | --- | --- | --- |
| v1 | 2026-12-01 | Roteiro inicial (8 cenas, 6 ciclos problema→solução, 243 palavras, 90 s) | **Aprovada em 2026-12-01** pelo usuário ("pode fazer") |

- **Fase atual:** FASE 2 EM ANDAMENTO (implementação e renderização autorizadas pela aprovação da v1 acima).

Ao aprovar, registre aqui: "v1 aprovada em <data> por <usuário>, mensagem: '<trecho da confirmação>'". O status é
um registro, não uma autorização — a aprovação precisa existir na conversa.

## Arquivos da Fase 1

| Arquivo | Papel |
| --- | --- |
| `roteiro.md` | Briefing, tabela cronológica completa, narração integral, estrutura de state/props, áudio, critérios de aceite, fontes e riscos |
| `scene-plan.ts` | Contrato `VideoConfig`/`ScenePlan` + 8 cenas (objetos, trilhas, câmera, badges, destaques, legendas provisórias, cues) — vira `src/data/scenes.ts` na Fase 2 |
| `scripts/narration.json` | Falas finais por `voKey` (s1…s8) — entrada de `scripts/voiceover.py` |
| `scripts/validate_plan.py` | Verificador de consistência do plano (rodar: `python3 scripts/validate_plan.py [wpm]`) |

## Preferências e premissas registradas

- 90 s, 1080 × 1920, 30 fps (2700 frames), pt-BR, público leigo, tom didático/informal/ágil.
- Tema interpretado como "como o Cristo Redentor foi construído" (problema → solução), 6 ciclos:
  acesso (trem de cremalheira, 1884) → silhueta legível (art déco, 28 m) → braços sobre o vazio (concreto
  armado, Heitor da Silva Costa) → rosto e mãos (moldes de gesso de Landowski, Paris) → pele (mosaico de
  pedra-sabão de Minas, triângulos de 3 cm) → raios (≈ 6/ano, 2014, para-raios e alpinistas).
- TTS: síntese pt-BR do ambiente (voz escolhida em audição) ou ElevenLabs somente com chave e autorização
  explícitas; edge-tts indisponível pela restrição de rede. Trilha e efeitos sintetizados por código.
- Nada é publicado; a entrega é um MP4 local.

## Projeto Remotion (Fase 2)

Raiz: `producao/cristo-redentor/` (esta pasta). Composição `CristoRedentorShort`, 2700 frames, 1080×1920, 30 fps.

| Peça | Arquivo | Observações |
| --- | --- | --- |
| Linha do tempo | `src/utils/timing.ts` → `src/data/vo.json` | Cortes derivados da voz real: 0/234/578/948/1308/1602/1975/2352/2700 |
| Contrato de cenas | `src/data/scenes.ts` (de `scene-plan.ts`) | 8 cenas, câmera, trilhas, badges, cues (SFX `ready`) |
| Diorama | `src/components/{Mountain,Railway,City,Statue,Storm,World}.tsx` | Morro low-poly com corte, trilho/cremalheira, baía, estátua em 6 fases (shader de mosaico), tempestade |
| Câmera | `src/utils/camera.ts` (pura) + `src/components/CameraController.tsx` | Interpolação esférica global; `scripts/cam-probe.ts` para depurar enquadramento |
| Camadas 2D | `src/scenes/Scene01…08.tsx` + `common.tsx` | Rótulos ancorados no mundo, cotas, régua, título; `useSceneClock` (frame global) |
| Narração | `public/audio/vo/s1…s8.wav` | voice-00; 85,9 s de fala; timeline termina em 89,5 s |
| SFX | `public/audio/sfx/*.wav` (33) | `scripts/sfx.py`; novos: wind, rack, thunder, zap, steam |
| Trilha | `public/audio/music.wav` (90 s) | `scripts/music.py`, 96 BPM, Fá maior, seções por cena |
| Render | `scripts/render.mjs`, `scripts/stills.mjs`, `scripts/chromium-env.sh` | Chromium `@sparticuz/chromium` em `/tmp/chromium`, GL `swangle` (software) |

## Pendências (Fase 2)

1. ✅ Projeto criado, dependências instaladas (`npm install`), Chromium empacotado validado (WebGL2 via SwiftShader).
2. ✅ Narração gerada e preparada (`scripts/prepare_vo_local.py`): atempo 1,2374 (ver desvio abaixo), 85,9 s.
3. ✅ Motor copiado, timing/cenas configurados, mundo 3D, cenas, legendas, badges, rótulos.
4. ✅ Stills por cena revisados em folhas de contato (`out/sheet-*.png`); câmeras das cenas 2/4/5/6/7 corrigidas.
5. ✅ `tsc --noEmit` e `eslint src` limpos. SFX e trilha sintetizados.
6. ✅ Render MP4 completo (2700 frames, 27 min, 0,6 s/frame) → `out/cristo-redentor-short-raw.mp4`;
   `loudnorm.py` → `out/cristo-redentor.mp4` (−14,04 LUFS, −1,48 dBTP, LRA 1,9); `audiocheck.py`: 0 amostras
   em clipping, RMS −12,5…−19,2 dBFS; decodificação íntegra; 18 frames extraídos do MP4 final revisados
   (`out/sheet-final.png`).
7. ✅ Entrega com medidas reais (ver README.md).

**Desvio a divulgar:** a voz escolhida (voice-00) fala mais devagar que o planejado (116 s em bruto). Sem cortar
texto, apliquei compressão de pausas (−6,4 s) + `atempo 1,2374` para caber em 90 s. O roteiro §4 limita o rate
a ≤ 1,12; 1,24 fica acima. Alternativas: aprovar corte de ~15% do texto ou aceitar a velocidade atual.

## Log

- 2026-12-01 — Fase 1 concluída: roteiro v1, scene-plan v1, narração (243 palavras), validador OK em
  155/165/170 wpm. Nenhum áudio, build ou render produzido.
- 2026-12-01 — Roteiro v1 aprovado ("pode fazer"). Fase 2 iniciada.
- 2026-12-01 — Narração: voz `voice-00` escolhida em audição; 8 clips brutos (116,1 s) → `prepare_vo_local.py`
  (VAD, trim, pausas ≤ 0,38/0,24 s, atempo 1,2374, −18 dBFS RMS) → `vo/s1…s8.wav` 85,9 s; `vo.json` com
  tempos por palavra (estimados por alinhamento, não forced alignment).
- 2026-12-01 — Projeto Remotion: `npm install` OK (351 pkgs). Chromium: `npx create-video` e download do
  Remotion bloqueados (rede) → `@sparticuz/chromium` 158 inflado em `/tmp/chromium` (libs AL2023 + fontes +
  SwiftShader); probe WebGL2 OK. `remotion.config.ts`: `swangle`, `headless-shell`, `browserExecutable`.
- 2026-12-01 — Mundo 3D (morro lathe com corte, trilho CatmullRom + cremalheira + trem, baía/cidade/Pão de
  Açúcar/nuvens, estátua em fases com shader de mosaico e recorte por altura, tempestade), 8 cenas com
  rótulos de mundo, legendas por palavra real, badges. `tsc`/`eslint` limpos.
- 2026-12-01 — Stills revisados (6 rodadas de folha de contato): câmera lateral do trilho seguindo o trem,
  corte + esqueleto (coluna base→cabeça), moldes/guindaste, mosaico close, tempestade com céu escurecendo,
  para-raios/alpinistas, fecho. Corrigido: `useSceneClock` (frame local→global) que impedia os rótulos.
- 2026-12-01 — SFX: 33 arquivos (4 novos timbres + steam). Trilha 90 s (−14,5 dBFS RMS, pico −1,0).
  Teste de render: 30 frames em 25 s. Render completo (v1) falhou na cena 2: cue `clank.wav` inexistente →
  timbre `clank` adicionado ao `sfx.py` (34 SFX). Render v1 OK (27 min). Folha final do MP4 revelou 3
  redundâncias de rótulo/badge (cenas 3, 5, 7) → corrigidas; render v2 OK (25 min, 0,59 s/frame).
- 2026-12-01 — **Entregue:** `out/cristo-redentor.mp4` — 1080×1920, 30 fps, 2700 frames, 90,00 s, H.264
  (yuv420p) + AAC 48 kHz estéreo, 72,3 MB; −14,04 LUFS / −1,48 dBTP; 98 blocos de legenda (todos ≤ 17
  caracteres). Projeto: `README.md`. Desvio em aberto: rate da narração 1,24 (limite do roteiro 1,12).
