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

---

## v7.1 — rodada de densificação (mesmo VO, mesmos 90 s)

Feedback: "faltando muita animação e conteúdo". Escopo escolhido: **cenário/objetos mais densos**,
sem mudar duração nem narração. Cada cena ganhou props com **aparição progressiva** (conteúdo + animação):

1. **hook**: anel de 3 terraços descendo da plataforma, escadaria de acesso, 3 qollqas, 6 árvores,
   lavrador circulando na plataforma, 3ª lhama, aves planando.
2. **mãos humanas**: ponte de troncos com guarda-corpo sobre o rio, 6 portadores (eram 4),
   2º cinzelador na face da pedreira, escadaria da pedreira, 2 grupos de ferramentas,
   qollqas do acampamento em scale-in escalonado, mestre-de-obras apontando no topo da rampa.
3. **subsolo**: brita pipocando na face de corte da camada de drenagem, 2 cavadores (saem quando a
   demonstração da água começa), monte de terra crescendo, abrigo de obra, cestos/varas, estacas + corda de marcação.
4. **terraços**: alas laterais de 3 níveis, escadaria central ligando níveis, 2º canal + queda d'água,
   pontos de fluxo deslizando nos canais, qollqas no topo, 2º lavrador, lhama, árvores laterais, cultivos nos níveis 0-1.
5. **pedras**: o painel **sobe fiada a fiada** (fit), andaime com mestre no pranchão, pau-de-carga com
   corda na fiada alta, ferramentas + jarra, mureta de fundo, árvores.
6. **água**: abrigo + qollqa na nascente, 2 ramais laterais com fluxo escalonado, bacia de captação no pé
   (anel de pedra + lâmina), jarras, aguadeiro, escada lateral, juncos crescendo.
7. **abandono**: vigas de teto caídas, entulho no muro tombado, tufos de capim nos terraços,
   **última família saindo andando** (2 pessoas + lhama de carga), aves subindo.
8. **hoje**: andaime de restauração, casal + guia caminhando, 2 placas de circuito, 2 lhamas soltas,
   escada do caminho ao terraço, 10 árvores.

Regras mantidas: materiais opacos (nada translúcido novo), folgas >= 4 cm, bases enterradas,
agentes visíveis antes de qualquer prop móvel, movimentos <= ~2 Hz.
