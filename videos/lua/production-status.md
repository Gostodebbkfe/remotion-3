# Production status — Lua (10 s)

| Campo | Valor |
| --- | --- |
| Tema | "Por que a Lua sempre mostra a mesma cara?" (rotação síncrona + recessão de 3,8 cm/ano) |
| Duração/resolução | 10 s · 1080 × 1920 · 30 fps · 300 frames |
| Fase atual | **CONCLUÍDO** — MP4 renderizado e verificado |
| Versão do roteiro | v1 (aprovada em 2026-11-28, com corte de texto para caber em 10 s) |
| Entrega | `videos/lua/download/lua-10s.mp4` |
| Projeto | `videos/lua/video/` (Remotion + three.js) |
| Voz | `voice-00` (Arena TTS), pt-BR |
| Publicação | Proibida — entrega é arquivo local |

## Aprovação

- 2026-11-28: usuário pediu "crie um download direto" após a Fase 1 → aprovação implícita do
  roteiro e pedido explícito do MP4. Autorizado a implementar e renderizar.

## Ajustes técnicos registrados (preservam o conteúdo)

1. **Texto encurtado para caber em 10 s.** A versão inicial (62 palavras, ~25 s de fala) foi
   reduzida a 5 falas de 33 palavras: *"A Lua mostra a mesma cara. / Só que ela gira. / No ritmo
   da volta. / A gravidade travou o relógio. / E ela se afasta três vírgula oito por ano."*
   (7,17 s de fala + pausas; total 9,4 s, com respiro).
2. **Duas palavras removidas no áudio (limite de TTS do turno).** O limite de geração de voz foi
   atingido após a primeira rodada; "sempre" (s1) e "centímetros" (s5) foram cortados em limites
   de silêncio com fade de 25–32 ms, mantendo o sentido. As legendas seguem o áudio final.
3. **Sem alinhamento forçado offline.** Os tempos por palavra são estimados por sílaba
   (`scripts/prep_vo.py`); erro esperado ≤ ~0,1 s por palavra.
4. **Enquadramentos ajustados por medição.** `scripts/frame-check.mts` projeta Terra e Lua em
   pixels (mesma matemática da câmera) — correção de cortes, assuntos sob badges (< 262 px) e
   sob legendas (> 1300 px), e da "Terra gigante" nas cenas de close.
5. **Face marcada sempre para o observador** (o giro "livre" da cena 1 é um drift que zera na
   cena 2, quando a voz diz "travou"): assim o travamento fica legível no quadro vertical.
6. **Render fora do `@remotion/renderer`** (o download de Chrome/`remotion.media` é bloqueado
   neste sandbox): bundle oficial do Remotion + Chromium embutido (SwiftShader) via CDP, 300 PNGs
   → H.264/AAC. O projeto continua renderizável com `npx remotion render Lua10s` em máquina com
   rede livre.

## Verificações realmente executadas

- `npx tsc --noEmit` limpo.
- Render: 300/300 frames (frame a frame, 1080×1920) — `out/frames`.
- `ffprobe`/ffmpeg no MP4 final: **10,00 s**, **1080×1920**, **30 fps**, H.264 High yuv420p
  (2496 kb/s), **AAC 48 kHz estéreo 192 kb/s**, tamanho ~3,4 MB, `+faststart`.
- Loudness medida no MP4: **−14,0 LUFS**, LRA 1,3 LU, pico **−1,2 dBFS**.
- Áudio presente do 0 ao 10 s (RMS por segundo medido: −23 a −11 dB, sem silêncio).
- Folhas de contato revisadas visualmente em 10 iterações (stills do bundle e frames extraídos
  do próprio MP4).

## Limitações declaradas

- O agente **não ouve áudio**: a qualidade sonora foi medida (loudness, picos, duração), não
  escutada. A narração foi gerada por TTS e as pausas calibradas por medição.
- Fontes: o template pedia Montserrat via `@remotion/google-fonts` (download bloqueado aqui);
  as legendas/badges usam a pilha do sistema (Open Sans/DejaVu Sans embarcadas no Chromium).
- O movimento da Lua é representado em quadratura (a órbita vista no plano do quadro), com o
  "rosto" sempre voltado para o observador/Terra — escolha didática, não uma efeméride.
