# MORAR NO ESPAÇO? — Estação Espacial (vertical 1080×1920 · narração voice-03)

Tema escolhido pelo usuário (opção `iss`): um dia na Estação Espacial — gravidade zero, comida voando, dia de 90 minutos com 16 sóis, banho de lenço e janela pra Terra.

## Roteiro (7 blocos, legendas geradas por `video/scripts/audio.py`)

1. **MUDANÇA PRO ESPAÇO** — "Quer morar no espaço? Na Estação Espacial, o aluguel é de graça! O problema é outro: a gravidade tirou folga! Aqui, um passo em falso vira voo... sem volta."
   - *Cena:* Téo flutuando na cabine (escotilhas, corrimãos amarelos, racks), aponta pras janelas; gira na linha 4, deriva até a escotilha e bate na parede na linha 6.
2. **TUDO FLUTUA** — "Tudo flutua aqui em cima: a comida, a chave, a água do café... e você, no meio da sala. Chorar aqui? Não rola: a lágrima gruda no olho e fica te olhando."
   - *Cena:* comida/chave/copo à deriva; Téo cruza a sala; lágrima esférica gruda no olho (linhas 4–6).
3. **SEM GARFO** — "Comida de astronauta vem em pacotinho a vácuo: apertou, comeu. Garfo? Não precisa. E prenda bem o jantar, senão ele sai voando e o almoço nunca volta."
   - *Cena:* bandeja presa; pacote apertado até a boca; na linha 5 o pacote escapa voando pelo módulo.
4. **16 PÔRES DO SOL** — "O dia lá em cima dura só 90 minutos: 16 nasceres do sol por dia. Dormir? Saco de dormir preso na parede, flutuando de pé, igual morcego."
   - *Cena:* sol cruzando a escotilha (ciclo de 90 min → 16 sóis); Téo entra no saco de dormir vertical preso na parede, "Zzz".
5. **BANHO DE LENÇO** — "Banho? Nem pensar: lenço umedecido e fé. A água daqui é reciclada: ontem era café... hoje é café de novo. Reciclagem nota dez."
   - *Cena:* tanque de água reciclada; lenço esfregando o rosto; copo de café voando até a mão.
6. **QUE VISTA!** — "Mas olha aquela janela... A Terra inteira passando lá embaixo, 16 vezes por dia. E pra não virar gelatina, duas horas de exercício flutuando amarrado."
   - *Cena:* escotilha grande com a Terra passando; depois Téo amarrado à plataforma, correndo com cordões elásticos.
7. **LÁ FORA** — "E sair lá fora? Capacete, corda no corpo e um friozinho na barriga. Você trocaria seu AP por um quarto flutuante? Comenta aí... se o enjoo deixar."
   - *Cena:* Téo de capacete amarrado à treliça, Terra gigante embaixo; overlay "TROCARIA? COMENTA AÍ!" + careta de enjoo.

## Áudio
- Narração `voice-03` (7 blocos) → `master.wav` (91,1 s · 2733 frames).
- Música procedural (Dó–Sol–Mi–Lá, 116 BPM, SINUS/PULSE) ×0,42 + SFX por verso ×0,9.

## Análise de direção (v2)
Notas da v1 → correções aplicadas na v2 (uma animação por verbo):
- **Atuação 6 → 8**: verbos sem desenho ganharam beat — "coçar a cabeça" em *O problema é outro*; pernas chutando em *passo em falso*; esfregar o olho em *Chorar aqui?*; **garfo flutuante dispensado** em *Garfo? Não precisa* (mais balanço de cabeça "não"); **bocejo** em *Dormir?*; **asas de morcego** batendo no saco em *igual morcego*; balanço de "nem pensar" em *Banho?*; cheirar o copo com careta em *ontem era café* → gole em *hoje é café de novo* → estrelas + pulinho em *nota dez*; **corpo de gelatina** (squash) em *não virar gelatina*; **capacete entra** em *Capacete* + tremedeira de frio em *friozinho na barriga*; de frente pra câmera com mão no queixo em *Você trocaria…* e olhar pra baixo em *Comenta aí*.
- **Câmera 7 → 8**: tanque de água reciclada saiu da borda direita; pacote que foge agora cruza o centro/alto do quadro girando (antes sumia atrás do rack); deslize suave do Téo até a plataforma (antes: teleporte no corte da linha).
- **Som 7 → 8**: SFX novos por beat (plink do garfo, clique da trava, bocejo, guincho+flutter do morcego, "tsc" de *nem pensar*, farejar, gole, tremedeira de dentes, pop do capacete, boing da gelatina).
- Fatos conferidos: ~16 nasceres do sol/dia ✓ · 2h de exercício/dia ✓ · lágrima não cai em microgravidade ✓ · água reciclada ✓.

## Notas de produção
- `?v=1` — primeira versão: cabine da estação (escotilhas com Terra, racks, corrimãos), uma animação por verso (giro, lágrima grudada, pacote que foge, sol a cada 90 min, saco de dormir-morcego, lenço, água reciclada virando café, exercício amarrado, passeio espacial).
- `?v=2` — revisão de direção: uma animação por verbo em todos os versos (garfo dispensado, bocejo, asas de morcego, gelatina, friozinho, capacete que entra) + correções de enquadramento (tanque, fuga do pacote) e SFX por beat.
- `?v=3` — auditoria completa frame a frame de TODAS as animações: continuidade nas fronteiras de verso (travessia da sala sem teleporte — vai e volta flutuando; pacote sobe/desce sem pular; lenço cresce ao aparecer e some encolhendo), olhar do Téo seguindo janela/tanque/copo, Terra do passeio espacial girando devagar, susto na linha 0 do passeio.
- `?v=4` — direção do usuário: escotilha direita sem Terra (só estrelas — uma Terra por nave); abertura refeita (Téo **segurado na barra do rack**, gira nela, **solta sem querer** em *um passo em falso* e flutua batendo na outra parede); perseguição nadando atrás dos itens em TUDO FLUTUA (empurra→desliza→alcança, ref. locomoção real em microgravidade: impulso em corrimão + voo); lágrima pequena grudada no olho; **um pacote só** — apertado de verdade na mão (deforma + pasta vazando), guardado e travado na bandeja, foge da travessa; lenço varrendo o rosto em órbita; café **pego no ar** na mão e levado à boca; passeio espacial começa com Téo **saindo da escotilha da nave e dando uma cambalhota** de 360° morrendo de rir. Regra nova permanente: todo deslocamento dentro da estação = empurrão + deslize flutuante.

- `?v=5` — locomoção com referência real da ISS (NASA/Dance Magazine): **ancorar** (dedo do pé/sapato preso sob a barra ao trabalhar), **empurrar no centro de massa** e deslizar em linha reta sem nadar/chutar, **agarrar corrimão/rack/parede pra parar ou corrigir a rota**; empurrão fora do centro no *passo em falso* → rotação involuntária no voo e tentativa de agarrar o rack oposto; em TUDO FLUTUA, mão-em-mão entre as barras dos racks com agachamento de impulso em cada troca; deslizes pro saco de dormir e pra plataforma de exercício com giro + agarrada no destino; passeio espacial com mão-em-mão ao longo da treliça.

- `?v=6` — correção pós-crítica do usuário ("vendo as mesmas animações"): comparação v4×v5 frame a frame provou que a v5 era ajuste fino demais (frame 560 quase idêntico). Locomoção refeita com amplitudes grandes e legíveis: *passo em falso* com agachamento + arco alto + **giro de ~110° de cabeça pra baixo** no meio do voo (whoosh longo no SFX); TUDO FLUTUA atravessa a sala em **voo horizontal/diagonal rack-a-rack** com braço esticado; guarda-comida com arco pra trás; voo em arco pro saco de dormir; deslize inclinado até a plataforma de exercício; copo pego num deslize inclinado no BANHO; mão-em-mão no passeio espacial com balanço, impulso a cada braço e percurso maior na treliça. Todos os momentos conferidos em stills (335/446/504/558/616/1060/1400/1820/2194/2552) com enquadramento corrigido (lean gira em torno dos pés — sinal invertido e chaves estreitadas pra não estourar a borda retrato).

- `?v=7` — referência do vídeo da NASA com Matthew Dominick (Short "Astronaut Matthew Dominick Flies Through The International Space Station", 21s, 2025): **um empurrão só → voo longo, reto e constante (~15m em ~20s no vídeo real), corpo prone/diagonal, mãos soltas** (com um microajuste de mão só no início), sem ir de corrimão em corrimão. Aplicado: TUDO FLUTUA refeito como **um único deslize contínuo** da esquerda até o centro da sala (ele "para" no meio da sala na linha 3 e fica ereto pra lágrima), velocidade quase linear, pernas esticadas sem chutar, whoosh longo de 4,5s; deslizes pro saco de dormir e pra plataforma mais longos/estáveis (quase lineares, menos giro/arco); no *passo em falso* o giro grande do acidente fica, mas a 2ª metade do voo endireita em prone antes de agarrar o rack. Conferido em stills (352/430/480/545/582/616/1400/2185) — enquadramento ok (lean negativo mantém o corpo no quadro; lean positivo cortava a cabeça na borda esquerda e foi revertido).

- `?v=8` — três notas do usuário por timestamp: **0:10** sem leitura de "pulo" na soltura do *passo em falso* (arco vertical 0,85→0,18, agachamentos 0,16/0,12→0,05/0,04, deriva quase linear — ele só solta e flutua girando); **0:31** pacote não atravessa mais a roupa do Téo (a rota dele sobe em z pra frente do corpo, z≈1,0, antes de cruzar, aperta na boca nessa profundidade e só desce pra bandeja depois de passar por ele); **1:05** uma Terra só na cena QUE VISTA (escotilha esquerda só estrelas — prop `hidePortholeEarth` no StationRoom da Vista; a Terra grande da janela é a única).

- `?v=9` — nota do usuário 1:05–1:18: a Terra não atravessa mais a nave. Na cena QUE VISTA a Terra agora fica **fixa no centro da janela** (raio menor que a abertura, só um balanço mínimo de paralaxe ±0,1) e **gira no próprio eixo** — continentes distribuídos ao redor do globo + nuvens passam pela face, dando a sensação de rotação orbital sem o globo viajar pela parede/rack. Confere em stills 1975/2100/2185/2300: centro igual nos quatro, continentes em posições diferentes.

- `?v=10` — nota do usuário 0:10 ("ainda muito ruim, agora o Téo deita"): Intro refeita — sem cambalhota, sem prone, sem atravessar a sala. Ele solta a barra do rack, deriva só ~1 unidade, **esbarra a cabeça numa chave flutuante** (que sai girando pra direita), recua um tico e **fica flutuando parado no mesmo lugar bravo**: expressão de raiva nova no modelo (sobrancelhas inclinadas pra baixo pro centro, olhos estreitos, dentes cerrados), cabeça balançando "não" e punho erguido sacudindo. SFX: whoosh curto na soltura + "toc" grave no esbarrão. Bump/squash/lean pequenos, pernas quase paradas.
