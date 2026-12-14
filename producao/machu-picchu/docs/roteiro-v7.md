# Roteiro v7 — Machu Picchu: mitos vs. engenharia (remake completo)

Formato mantido: 9:16 · ~90 s · 30 fps · PT-BR · low-poly · sets fechados com crossfade ~0,3 s.
Pausa assinada preservada: 1,95 s de silêncio antes de "Nunca foi magia." (cena 7).

## Narração (8 cenas)

1. **Hook** — "Uma crista estreita entre dois picos, cercada de abismo. Tudo ali dizia não. Mesmo assim, por volta de 1450, nasceu uma cidade inteira nesse lugar improvável."
2. **Mito 1 · mãos humanas** — "Mito um: seres de outro mundo. Nada de deuses nem gigantes — Pachacuti chegou com pedreiros, tecelãs e engenheiros de carne e osso, e um plano em quatro etapas."
3. **Mito 2 · subsolo** — "Mito dois: magia nos muros. Sessenta por cento da obra ninguém vê: fundações profundas, drenos e camadas de filtro que bebem a chuva antes que ela derrube tudo."
4. **Terraços** — "Os terraços não são jardim: cada degrau é caixa de cultivo, dreno e contrapeso. A encosta inteira fica travada no lugar, estação após estação."
5. **Pedras & sismo** — "Na pedreira, o granito sai a cem passos da obra. Sem argamassa: as pedras casam uma com a outra. Quando a terra treme, os blocos dançam um instante — e reassentam."
6. **Água** — "Uma nascente no alto, dezesseis fontes em fila. Canais com declive calculado há cinco séculos ainda levam água viva atravessando a cidade."
7. **Abandono** — "Por volta de 1550, o império esvazia a cidade de propósito. A floresta cobre. A pedra espera." *(pausa 1,95 s)*
8. **Hoje** — "Nunca foi magia. Foi projeto, teste e manutenção. Hoje é patrimônio mundial: cada degrau que você pisa é uma aula de engenharia que ainda funciona."

## Regras de animação da v7 (lições das rodadas de QC)

- **Nada coplanar:** qualquer superfície sobre o chão tem topo ≥ 4 cm acima do vizinho mais próximo; manchas de cor viram geometria escalonada, nunca decals transparentes sobrepostos.
- **Nada estroboscópico:** movimento periódico ≤ ~2 Hz; chuva = véu lento e suave (ou só céu escuro + névoa), nunca fiapos rápidos de alta opacidade.
- **Nada andando sozinho:** todo objeto que se desloca tem agente visível (figura/corda) aparecendo ANTES do movimento começar (fade ×8 rápido), e some com fade antes do fim da cena.
- **Caminhos com folga:** trilhas de figuras nunca cruzam props (pedreira, muros, rochas); folga mínima 2,5 m verificada por tabela de layout por cena.
- **Câmera:** 1 movimento lento por cena (dolly OU órbita), sem cortes internos; crossfade só entre sets fechados.
- **Legendas:** blocos encadeados sem buracos; pop de palavra mantido (design), badge entra uma vez por cena.

## Encadeamento de produção

1. `add_voice` (pt-BR) → voz escolhida; 2. `generate_speech` 8 clips → `public/audio/vo-raw/s1..s8.wav`;
3. `prepare_vo_local.py --seconds 90` → `public/audio/vo/` + `src/data/vo.json`;
4. `src/data/scenesV7.ts` (cenas/tracks/câmera/badges/captions) + `src/scenes7/Set01..08.tsx` + `MainSequenceV7`;
5. render por chunks → `assemble.sh` → QC (motion-scan, audiocheck, flicker-probe 8 janelas, holds) → sheet/thumb → commit/push.
