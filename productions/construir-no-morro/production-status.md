# Status de Produção — Como construir no morro

- **Estado atual:** `RENDERIZADO E ENTREGUE — MP4 completo (vídeo + narração + efeitos + trilha)`
- **Versão do roteiro:** 1.0 (`productions/construir-no-morro/roteiro.md`)
- **Plano de dados:** `productions/construir-no-morro/scene-plan.ts` (9 cenas, 90 s, 2700 frames; valida a si mesmo ao importar)
- **Storyboard (prévia de enquadramento, gerada do plano):** `storyboard-contato.png` (18 painéis) e `storyboard-sequencia.png` (folha de contato a cada 1,5 s), nesta pasta. Não é o vídeo.
- **Entrega:** `construir-no-morro.mp4` nesta pasta; projeto-fonte em zip: `construir-no-morro.zip` (sem `node_modules`).
- **Formato medido:** 1080×1920 (9:16 vertical), 30 fps, 2700 frames, 90,000 s (vídeo) / 89,994 s (áudio), H.264 + AAC 48 kHz estéreo
- **Loudness medido (ffmpeg ebur128 no arquivo final):** integrado −14,0 LUFS, true peak −1,5 dBFS (alvo −14 LUFS / −1 dBTP), LRA 3,0 LU
- **Voz usada:** Piper `pt_BR-faber-medium` (gratuita, local — a mesma do vídeo "poço artesiano"), `length-scale 1.25`, pausa de frase 0,22 s. O usuário não escolheu outra voz; nenhum serviço pago foi usado.
- **Voz medida (`scripts/prepare_vo.py`):** 9 falas, 80,93 s de fala; timeline fecha em 85,98 s (limite 89,6 s). Cortes das cenas derivados da voz real (`SCENE_FRAMES` em `src/utils/timing.ts`).
- **Efeitos:** `scripts/sfx.py` com 31 WAVs (3 adicionados para este vídeo: `hammer`, `rewind`, `slide`); todos os nomes usados em `src/data/scenes.ts` existem em disco.
- **Trilha:** `scripts/music.py` adaptado para 90 s / 9 seções (uma por cena), momentos ancorados nas palavras reais; `HAS_MUSIC = true`.
- **Render:** `out/morro-raw.mp4` → `loudnorm.py` → `construir-no-morro.mp4`. Pico do bruto −0,43 dBFS, 0 amostras ≥ −0,1 dBFS (sem clipping). Render sem GPU: `--gl=swangle --concurrency=2 --crf=17`, ~69 min para 2700 frames.
- **Verificado por mim (sem áudio):** stills do plano, frames extraídos do MP4 final (4,5 s / 44 s / 86 s conferidos), duração/resolução/fps/loudness por ffprobe/ebur128, cenas sem estouro de animação após os cortes reais. **Não verificado:** o som em si (não posso ouvir) — conferir narração, efeitos e trilha no playback.

## Checklist da Fase 2 (concluído em 2026-12-22)

1. [x] Narração com Piper + `prepare_vo.py`; cortes derivados da voz real.
2. [x] `scene-plan.ts` → `src/data/scenes.ts`; mundo em `components/world3d.ts` + `World.tsx`.
3. [x] Efeitos (`sfx.py`) e trilha (`music.py`) sintetizados; normalização −14 LUFS / −1 dBTP.
4. [x] Correção de legenda: `columnGap = 30` (palavras vizinhas não se tocam).
5. [x] Render com `--gl=swangle --browser-executable=/tmp/tools/bin/chromium-remotion --concurrency=2 --crf=17 --timeout=120000`.
6. [x] Stills e frames do MP4 final revisados.

## Decisões registradas

- 9 cenas, 90 s (padrão do repositório quando não especificado).
- Solução mostrada: casa em dois degraus, muros de arrimo em L, drenagem (brita + tubo furado + saídas), estacas até o chão firme, canaletas até a rua e grama.
- Sem trabalhadores em cena (a escavadeira é o único "ator"); pode mudar se o usuário pedir.
- O desenho é esquemático: os afastamentos casa–muro e casa–borda ficam abaixo do mínimo geral de 3 m citado pela Defesa Civil do ES. A narração não dá medidas; o fechamento manda falar com prefeitura e engenheiro. Ver item 5 do roteiro.
- O pedido de render (2026-12-22) autorizou a Fase 2 completa; a voz Piper foi assumida por ser a que os tempos planejados já usavam e por não haver escolha do usuário (nenhum serviço pago sem autorização).
