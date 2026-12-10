# remotion-3

Série de shorts verticais (1080×1920 · 30 fps · ~90 s · pt-BR) feitos em **Remotion + React Three Fiber**: dioramas low-poly que
explicam como monumentos foram construídos — e por que continuam de pé. Cada vídeo é um projeto Remotion independente em
`producao/<vídeo>/`, sempre com o mesmo processo em duas fases: **Fase 1** (pesquisa com fontes → `roteiro.md` → narração → plano
de cena → storyboard, aprovada antes de produzir) e **Fase 2** (mundo 3D, cenas 2D, SFX/trilha, render, loudness −14 LUFS, QC,
folha de entrega). `remotion-problem-resolve-video.zip` é o pacote de referência do processo.

## Vídeos

| Vídeo | Projeto (fontes) | Entrega final (em `out/`, fora do git) |
|---|---|---|
| Torre Eiffel | `producao/torre-eiffel/` | `torre-eiffel.mp4` (v4) |
| Cristo Redentor, de noite | `producao/cristo-redentor-2/` | `cristo-redentor-noite.mp4` (v2) |
| Muralha da China | `producao/muralha-da-china-2/` | `muralha-da-obra.mp4` (v3) |
| Chichén Itzá | `producao/chichen-itza/` | `chichen-itza.mp4` (v3) |
| Coliseu de Roma | `producao/coliseu/` | `coliseu.mp4` (v2 — ajustes) |
| Petra | `producao/petra/` | `petra.mp4` (v4 — 124 s: narração reescrita com pedágio no portão, represa com andaimes, túnel de dentro, entalhe em três passos, Qasr com pódio e teatro com parede de cena; v3: "janelas" flutuantes removidas, terremoto em closes, trincheira em close e planta) |
| Taj Mahal | `producao/taj-mahal/` | `taj.mp4` (v2.2 — 90 s · −14,0 LUFS: v2.2 z-fighting do teto/chão do jardim/terraço eliminado; v2: enchente/terremoto/poluição na abertura, Shah Jahan apontando o terreno, terraço em faixas com operários, pedra de prova no solo macio, elefantes e rampa crescendo em Makrana; v1: fundação em poços, mármore de Makrana, núcleo de tijolo sob o revestimento em corte, pietra dura, charbagh, domo duplo em raio-x e minaretes inclinados para fora) |
| Machu Picchu | `producao/machu-picchu/` | `machu.mp4` (v4 — 90 s · −14 LUFS: crista entre os dois picos com falhas geológicas, rota Cusco–selva em mapa, cidade nascendo com Pachacuti, testemunho do subsolo em camadas solo→areia→cascalho→lascas com drenos, ~700 terraços como camadas-filtro, pedreira na montanha e muro sem argamassa dançando no sismo, nascente + canal de 749 m + 16 fontes em vala, abandono/floresta e vista explodida final do que há debaixo das pedras; v2: overlays 2D nas 8 cenas — painéis, tags projetadas, cotas, régua de altitude e títulos — e câmeras wide no eixo L-O sem oclusão pelos picos; v4: roteiro novo "mitos vs. engenharia" (cada cena abre um mito e a engenharia responde), cena 2 em corte transversal animado com todas as etapas da subida rio→topo, linguagem de maquete girando e arco de luz amanhecer→tempestade→crepúsculo; v3/v3.1: closes 9:16 e correções de perto; v1: diorama 3D + áudio) |

`producao/cristo-redentor/` e `producao/muralha-da-china/` guardam as primeiras versões dos vídeos 2 e 3 (mantidas por histórico).
Em cada projeto: `roteiro.md` (briefing, cenas, fontes, declarações), `README.md` (mapa do projeto + comandos),
`production-status.md` (checklist), `scene-plan.ts` (plano de cena gerado por `scripts/gen-plan-*.py`), `src/` (cenas e
componentes 3D/2D), `scripts/` (geradores, sondas, render, QC), `public/audio/vo/` (voz TTS).

## O que está no git

Versionamos fontes, docs, planos, a voz gerada (não é reproduzível) e a folha aprovada de cada storyboard. Ficam só na árvore de
trabalho (ver `.gitignore`): `node_modules`, os renders em `out/` e o áudio regenerável — `scripts/sfx.py` → `public/audio/sfx/`,
`scripts/music.py` → `public/audio/music.wav` (seed fixa). Para reconstruir um vídeo num clone fresco: instale as dependências,
regenere sfx/música e siga os comandos do `README.md` do projeto (stills → render → loudnorm → QC → folha de entrega).
