# Roteiro — EP01 "O dia em que tudo parou" — QUANDO O MUNDO FECHOU OS OLHOS

> **Status: AGUARDANDO APROVAÇÃO FINAL — implementação e renderização não iniciadas.**
> **Versão 2** — ajustes aplicados conforme instruções do usuário (ver §12). Versão 1: commit `253b61d`.
> Documento-base: `serie-bryan/BIBLIA-DA-SERIE.md` + `serie-bryan/TEMPORADA-1.md` (branch `serie-bryan`,
> lidos via `origin/serie-bryan`). Convenção: timestamps MM:SS:FF a 30 fps; frames semi-abertos [início, fim).
> Tempos de fala são **estimativas planejadas** (155 wpm, Piper `pt_BR-faber-medium`,
> `--length-scale 1.5` + pausa de 0,30 s/frase); cortes recalibrados com o TTS real na Fase 2.

## 1. Briefing de produção

- **Episódio:** EP01 — "O dia em que tudo parou" (1º de 8 da Temporada 1).
- **Formato:** 9:16, 1080 × 1920, 30 fps, pt-BR. **Duração planejada: 80,0 s (2400 frames)** — dentro do
  teto de 90 s, com 10 s de margem para recalibragem pós-TTS.
- **Narração:** Piper offline `pt_BR-faber-medium` (voz aprovada), primeira pessoa, registro pessoal
  íntimo — alguém organizando a memória ainda sob perigo.
- **Diálogos:** curtos, ditos pelo próprio Bryan (mesma voz Piper — ver §11.5).
- **Gênero:** suspense, terror psicológico, mistério, sobrevivência. Situação dramática central:
  **Bryan vive a primeira manhã do colapso sem entender nada** — o perigo chega como reação alheia e
  vazio.
- **Direção de arte:** atmosfera sombria de fotografia realista aplicada à **ilustração** (abordagem
  escolhida pelo usuário — §11.7); paleta de cinzas frios, verdes dessaturados, marrons e pontos de
  luz quente; contraste controlado; trilha econômica; silêncio carrega o suspense; **sem sustos
  sonoros gratuitos**.
- **Ameaça:** **nunca aparece no EP01 — em nenhum frame** (nem silhueta, nem contorno, nem VFX, nem
  reflexo). Só a reação da pessoa e o vazio para onde ela olha. Nada reconhecível de *Bird Box*.

## 2. Resumo do EP01 (beats, conforme TEMPORADA-1.md, refinado pelo ajuste do usuário)

1. Bryan acorda; a cidade está estranhamente silenciosa. (S1)
2. Sons vindos da rua indicam que algo terrível aconteceu durante a noite. (S2–S3)
3. Ao tentar entender, ele presencia a reação inexplicável de uma pessoa do lado de fora — e o vazio
   para onde ela olha. (S4)
4. Gancho: Bryan recua com medo **sem compreender regra alguma**; o encerramento é misterioso, sem
   explicar a ameaça. (S5–S6)

> **Nota de continuidade (reconciliação sinalizada):** TEMPORADA-1 descreve o EP01 como terminando
> "quando Bryan percebe que observar o fenômeno pode ser perigoso". O ajuste do usuário mantém esse
> beats no **nível dramatúrgico** — Bryan *sente* o perigo por instinto (não olha para lugar nenhum,
> não encara a janela) — mas **sem enunciar ou compreender a regra**, conforme pedido. Nenhum
> documento da série foi alterado.

## 3. Tabela cronológica (7 campos: duração, ação, enquadramento, movimento de câmera, áudio, narração, transições)

| Cena | Timestamp / Quadro (30 fps) | Duração | Ação | Enquadramento | Movimento de câmera | Áudio | Narração / Texto | Transição |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **S1 — O despertar** | 00:00:00 – 00:12:00<br>[0, 360) | 12,0 s | Preto; Bryan acorda sobre o sofá de um apartamento modesto. Penumbra. Ele senta, fica imóvel, escuta o silêncio. Nada se move. | Close médio (rosto + ombros) na penumbra; luz fria da manhã entrando de lado pela cortina. | **Hold estável** + *push-in* lento (dolly-in discreto) — observação. | Room tone quase absoluto; respiração de Bryan; silêncio como elemento. Fade-in no preto. | **Narração (s1, ≈5,3 s, inicia ~2,0 s):** "Dormi como qualquer outra noite. Quando abri os olhos, a cidade tinha parado." | Entra com fade-in do preto (0,8 s); sai em **corte seco** |
| **S2 — A rua vazia** | 00:12:00 – 00:26:00<br>[360, 780) | 14,0 s | Bryan vai à janela da sala, levanta a cortina de leve. A rua: vazia. Nenhum carro andando, semáforo apagado, uma bicicleta caída, lixo espalhado com moderação. Ele varre a rua com o olhar. | Over-the-shoulder (Bryan desfocado em 1º plano, rua em foco); depois plano geral da rua; insert da mão na cortina. | **Hold** + *pan/track* lento pela rua (estável — observação). | Vento fino entre prédios; um alarme de carro distante, uma única vez; mais nada. | **Narração (s2, ≈8,0 s, inicia ~2,0 s):** "Nenhuma buzina. Nenhuma conversa. Só o vento entre os prédios — como se a cidade tivesse segurado a respiração." | **Corte seco** |
| **S3 — Os sons da noite** | 00:26:00 – 00:39:00<br>[780, 1170) | 13,0 s | Ele para para escutar. Ecos distantes da noite: vidro, metal, um alarme que corta no meio. Pega o celular da mesa — **sem sinal**. Tenta ligar: ninguém atende. | Close no rosto/ouvido; insert do celular (tela sem sinal). | **Hold** → **micro-tremor (handheld discreto)** a cada som distante; volta ao hold no insert. | 3 ecos espacados (vidro ≈2,5 s; alarme cortado ≈5,0 s; metal ≈7,5 s locais); silêncio entre eles. | **Narração (s3, ≈8,0 s, inicia ~1,0 s):** "Durante a noite, algo aconteceu. De manhã, restaram só ecos: vidro, alarmes — e um alarme que parou no meio."<br>**Diálogo (≈2,2 s, ~9,3 s):** "Alô? … Alguém aí?" | **Corte seco** |
| **S4 — A pessoa na calçada** | 00:39:00 – 00:58:00<br>[1170, 1740) | 19,0 s | Movimento na rua: um homem atravessa apressado e **para no meio da calçada**, como se tivesse recebido uma ordem. Recua um passo, ergue as mãos diante de si — defende-se de algo que não está lá. Olha para um ponto **vazio** da rua. Bryan, pela fresta, sussurra: ele não responde. A pessoa se vira e sai correndo sem olhar para trás. **A ameaça não aparece em nenhum frame: só a reação e o vazio.** | Fresta da cortina (plano parcial, Bryan no 1º plano); longa na pessoa (telefoto); close na reação de Bryan. | **Handheld discreto** (tremor motivado) + *push-in* lento até a pessoa; micro-tremor no close de Bryan. | Passos distantes; **queda total de ambência por ~1,5 s no congelar da pessoa** (assinatura, §8); sussurro de Bryan; passos que correm e se afastam; respiração. | **Narração (s4 bloco 1, ≈8,0 s, inicia ~2,0 s):** "Foi quando eu vi. Um homem atravessava a rua e parou no meio, como se alguém tivesse dado uma ordem."<br>**Diálogo (≈1,9 s, ~10,3 s):** "Ei! Você está bem?"<br>**Narração (s4 bloco 2, ≈4,6 s, ~12,5 s):** "Ele olhava para nada — e recuou como se fosse o pior inimigo." | **Corte seco** (corte seco de som no congelar) |
| **S5 — Medo sem nome** | 00:58:00 – 01:10:00<br>[1740, 2100) | 12,0 s | Bryan se afasta da janela de uma vez, encosta as costas na parede, respira fundo. Não olha para a cortina, não olha para lugar nenhum — **medo sem compreensão**: ele não sabe o que aconteceu. | Médio fechado; Bryan de costas para a janela; cortina fechada ao fundo. | **Dolly-out discreto** até médio + **hold** estável (volta à observação). | Respiração; vento atrás da cortina; entra um **drone grave bem baixo** (trilha econômica, daqui ao fim). | **Narração (s5, ≈7,2 s, inicia ~3,0 s):** "Não vi nada lá. Mas ele viu. E de repente eu não sabia mais para onde olhar." | **Corte seco** |
| **S6 — Fecho** | 01:10:00 – 01:20:00<br>[2100, 2400) | 10,0 s | Close no olho de Bryan por trás da cortina; ele fecha a cortina de vez. Fade para o preto. Tela limpa: título da série + cartela do episódio. | Close extremo no olho → preto. | **Hold** + *push-in* mínimo no olho; parada total no título. | Baque suave ao fechar a cortina; o drone sai; silêncio final. | **Narração (s6, ≈5,3 s, inicia ~0,8 s):** "A cidade tinha parado. E eu sentia que o silêncio não estava sozinho."<br>**Card (8,0 – 10,0 s):** QUANDO O MUNDO FECHOU OS OLHOS — EP01 · O dia em que tudo parou | Fade-out para o preto (≈6,3–7,0 s); preto com título; fim |

**Total planejado: 80,0 s = 2400 frames** (S1 360 + S2 420 + S3 390 + S4 570 + S5 360 + S6 300).

## 4. Diálogos

| Momento | Fala | Nota |
| --- | --- | --- |
| S3 ~9,3 s | "Alô? … Alguém aí?" | Sussurro tenso, olhando para a tela sem sinal. |
| S4 ~10,3 s | "Ei! Você está bem?" | Sussurro pela fresta da cortina; a pessoa não reage. |

Ambos ditos pela **mesma voz Piper `pt_BR-faber-medium`** (Bryan é também o narrador — coerente com a
primeira pessoa). Como o Piper não varia timbre, as falas ficam deliberadamente curtas (§11.5).

## 5. Narração integral — verificação de duração (ajuste #6 do usuário)

**Contagem corrigida:** 112 palavras de narração + 7 de diálogo = **119 palavras** (o "90 palavras"
da v1 era um count subestimado — correção registrada aqui). Com os 4 tokens de pontuação isolados
(traços e reticências, que ocupam 0 s de fala), o pipeline enxerga 123 tokens.

**Modelo:** 155 wpm (2,583 w/s, calibrado com o Piper real) + 0,30 s por pausa de frase.

| Cena | Palavras | Fala estimada | Início → fim | Cena dura | Folga |
| --- | --- | --- | --- | --- | --- |
| s1 | 13 | 5,3 s | 2,0 → 7,3 s | 12,0 s | 4,7 s ✅ |
| s2 | 19 | 8,0 s | 2,0 → 10,0 s | 14,0 s | 4,1 s ✅ |
| s3 | 24 | 10,2 s | 1,0 → 11,2 s | 13,0 s | 1,8 s ✅ |
| s4 | 37 | 15,5 s | 2,0 → 17,5 s | 19,0 s | 1,5 s ✅ |
| s5 | 17 | 7,2 s | 3,0 → 10,2 s | 12,0 s | 1,8 s ✅ |
| s6 | 13 | 5,3 s | 0,8 → 6,1 s | 10,0 s | 3,9 s ✅ |
| **Total** | **123 tokens** | **51,5 s (64%)** | — | **80,0 s** | margem 10,0 s p/ 90 s |

**Conclusão: 80,0 s é compatível com a narração** — todas as cenas comportam a fala com folga (menor
delas: S4, 1,5 s), sobrando 28,5 s para ambiente, ação e respiração. Ajuste aplicado: S6 foi de 8,0 s
para **10,0 s** para dar tempo limpo de leitura ao cartela de título após a última frase (a fala em si
caberia em 8 s; quem não cabia era o card).

> s1: Dormi como qualquer outra noite. Quando abri os olhos, a cidade tinha parado.
>
> s2: Nenhuma buzina. Nenhuma conversa. Só o vento entre os prédios — como se a cidade tivesse segurado a respiração.
>
> s3: Durante a noite, algo aconteceu. De manhã, restaram só ecos: vidro, alarmes — e um alarme que parou no meio. Alô? … Alguém aí?
>
> s4: Foi quando eu vi. Um homem atravessava a rua e parou no meio, como se alguém tivesse dado uma ordem. Ei! Você está bem? Ele olhava para nada — e recuou como se fosse o pior inimigo.
>
> s5: Não vi nada lá. Mas ele viu. E de repente eu não sabia mais para onde olhar.
>
> s6: A cidade tinha parado. E eu sentia que o silêncio não estava sozinho.

## 6. Direção de câmera e luz (resumo por princípio)

- **Observação = estável:** S1, S2 e S5 com câmera firme, *push-in* ou *pan* lentos.
- **Perigo = mão:** S3 (micro-tremor a cada som) e S4 (handheld discreto durante a reação).
- **Proximidade de Bryan no medo:** S4 e S6 aproximam do rosto/olho; S2 abre para o isolamento.
- **Luz:** manhã cinza; fonte fria pela janela; um único ponto de luz quente no quadro (lâmpada
  acesa num andar de cima — proposta, §11.6); sombras com detalhe preservado.
- **Continuidade de Bryan:** mesmo rosto/cabelo em todos os planos (§7); sem sujeira ou ferimentos
  neste episódio (primeira manhã).

## 7. Referências visuais necessárias

| # | Referência | Especificação | Status |
| --- | --- | --- | --- |
| 1 | **Bryan — folha de perfil (RECEBIDA)** | **20 anos, cabelo castanho cacheado, rosto sem barba** — idêntico à folha em **todos** os planos. A folha aprovada traz: 3 ângulos (**frente, 3/4 45°, perfil 90°**), 6 expressões (**neutro, preocupado, surpreso, determinado, com medo, cansado**), paleta (cinza escuro, marrom, bege) e referência de traaje (moletom escuro, jaqueta usada, mochila). Marcas discretas no rosto da folha fazem parte do rosto aprovado; sujeira/ferimentos **novos** só acumulam conforme a jornada (continuidade temporal, bíblia §3). | ✅ Guardada em `serie-bryan/referencias/perfil-personagem-bryan.png` (1774×887, sha256 `8dd10801…`) |
| 2 | Apartamento de Bryan | Sala modesta; sofá-cama, mesa com celular, cortina fina, janela para a rua. Sem excesso de elementos aleatórios. | A criar (Fase 2) |
| 3 | Rua/quarteirão | Residencial brasileiro genérico (cidade **provisória**, §11.2): prédios baixos, calçada, semáforo apagado, bicicleta caída, lixo moderado. | A criar (Fase 2) |
| 4 | A pessoa da rua | Figura masculina distante, roupa comum/jaqueta, **sem traços definidos** (figura de reação, não personagem recorrente — §11.3). | A criar (Fase 2) |
| 5 | Paleta/iluminação | Cinzas frios, verdes dessaturados, marrons, 1 ponto de luz quente; contraste controlado (bíblia §6). | Diretriz em todas as cenas |
| 6 | **Ameaça** | **Ausência total: em NENHUM frame do EP01 aparece criatura, silhueta, contorno, sombra completa, VFX ou reflexo.** O vazio para onde a pessoa olha é o monstro. | Regra de ouro da cena S4 — validada pelo usuário (ajuste #3) |
| 7 | Abordagem visual | **Ilustração** com atmosfera sombria (decisão do usuário — §11.7): composições e paleta da bíblia preservadas; estilo desenhado com luz dramática. | ✅ Decidida |

## 8. Assinatura sonora do EP01 (ajuste #4 — mantida)

**"O silêncio que engole a cena"** — no instante em que a pessoa congela na calçada (S4, ~10,0 s
local), **toda a ambência corte para silêncio absoluto por ~1,5 s** (vento, passos, ecos somem
juntos), e volta quando ela corre. A narração (não diegética) e o sussurro de Bryan atravessam o
silêncio. Primeira regra sonora da ameaça: *ela não faz barulho — ela apaga o barulho*. Original,
econômico, sem jump scares. **Duração de ~1,5 s validada pelo usuário — não alterar.**

## 9. Ficha de continuidade — estado ao final do EP01 (proposta)

| Campo | Estado |
| --- | --- |
| Onde Bryan está | Apartamento dele (prédio residencial), sala junto à janela |
| Horário / passagem | Primeira manhã após o fenômeno (~05:30–06:00); a noite anterior foi quando "algo aconteceu" |
| Estado físico / emocional | Sem ferimentos; sono interrompido; confuso → assustado **sem entender o porquê** |
| Itens | Celular (sem sinal); roupas do dia anterior. Mochila/entregas: ainda não apresentadas |
| O que sabe | A cidade parada; ecos da noite indicam colapso; **apenas isto**: viu alguém reagir a algo invisível. Nenhuma regra compreendida |
| Personagens | 1 desconhecido visto de longe — fugiu, paradero desconhecido, sem contato |
| Pistas da irmã | **Nenhuma em EP01** (não introduzido — não inventar) |
| Gancho → EP02 | Medo instinctivo de olhar (ele já desconfia da janela sem saber porquê) + "o silêncio não estava sozinho" pairando — EP02 o obriga a buscar água sem se expor |

## 10. Critérios de aceite (Fase 1)

1. Duração final ≤ 90 s (planejado **80,0 s**; recalibrado com TTS real sem exceder o teto).
2. 1080 × 1920, 30 fps, pt-BR.
3. Narração exclusivamente Piper `pt_BR-faber-medium` (~155 wpm); nenhum outro serviço de voz.
4. Bryan **20 anos, cabelo castanho cacheado, sem barba** — idêntico à folha recebida
   (`serie-bryan/referencias/perfil-personagem-bryan.png`) em todos os planos; expressões
   limitadas às 6 aprovadas; marcas discretas preservadas, sem ferimentos novos em EP01.
5. **Ameaça invisível em todos os frames do EP01** (nenhuma silhueta/contorno/VFX); apenas reação +
   vazio; nada reconhecível de *Bird Box*.
6. Gancho final **misterioso** ("o silêncio não estava sozinho"), sem explicar a ameaça.
7. **Assinatura do silêncio absoluto ~1,5 s** preservada em S4 (§8).
8. Tabela com os 7 campos por cena; áudio/sfx com `status: planned` até de fato existirem.
9. Ficha de continuidade da §9 registrada junto da entrega.
10. Zero alterações em arquivos técnicos originais nesta fase.

## 11. Pontos sinalizados para validação

1. **Imagem de referência de Bryan — RESOLVIDA:** folha de perfil recebida do usuário e versionada
   em `serie-bryan/referencias/perfil-personagem-bryan.png`; ângulos, expressões, paleta e traaje
   anotados na §7.1 como âncora oficial da produção.
2. **Cidade/região:** permanece **provisória** conforme bíblia §9; não fixei nenhuma.
3. **A pessoa da rua:** desconhecido ambígulo, sem nome e sem retorno marcado — se quiser função
   narrativa futura, dizer na aprovação.
4. **Assinatura sonora** da §8: mantida conforme ajuste #4 do usuário (validada).
5. **Diálogos na mesma voz da narração:** limitação técnica do Piper (um timbre só); falas curtas é
   a solução — alternativa: cortar os diálogos.
6. **Props de cena propostos:** bicicleta caída, lâmpada acesa num andar de cima, celular sem
   sinal, cortina — cenário, não história.
7. **Abordagem visual: ILUSTRAÇÃO — decidida pelo usuário** (opção escolhida na consulta). Nota
   sinalizada: a bíblia §6 pede "fotografia cinematográfica, realista"; interpretamos — mantendo
   paleta, composição e luz dramática da bíblia dentro do estilo ilustrado. Se a leitura estiver
   errada, corrigir na aprovação final.
8. **Título do episódio e da série** seguem provisórios (bíblia §9).

## 12. Registro de ajustes (v2 — instruções do usuário aplicadas)

| # | Instrução | Aplicação |
| --- | --- | --- |
| 1 | Retirar da cena 5 a frase que revela que olhar é perigoso; Bryan ainda não compreende as regras | S5 renomeada para **"Medo sem nome"**; nova narração: "Não vi nada lá. Mas ele viu. E de repente eu não sabia mais para onde olhar." — medo instintivo, nenhuma regra enunciada |
| 2 | Encerramento mais misterioso, sem explicar a ameaça | S6 nova narração: "A cidade tinha parado. E eu sentia que o silêncio não estava sozinho." — presença sugerida, zero explicação |
| 3 | Criatura nunca aparece no EP01 | Reforçado em §1, §2, §3 (S4), §7.6 e critério 5: **em nenhum frame** — só reação e vazio |
| 4 | Manter assinatura do silêncio absoluto ~1,5 s | §8 mantida integralmente, com validação explícita registrada |
| 5 | Preservar aparência: 20 anos, cabelo castanho cacheado, sem barba | §7.1 e critério 4 com a descrição literal |
| 6 | Verificar compatibilidade 78 s × narração; ajustar se necessário | Recálculo na §5: **119 palavras reais** (corrigindo o "90"), fala 51,5 s — tudo cabe; **S6 esticada 8,0 → 10,0 s** para o cartela; **total 78,0 → 80,0 s** |
