# Machu Picchu — como foi construída (e por que ainda está de pé) · Short 90 s (vídeo 9)

**Espinha única:** a cidade inca que nunca caiu. Cada cena responde à pergunta do gancho ("como? e por quê?");
nenhuma curiosidade solta. Formato da série: 90 s · 1080×1920 · 30 fps · pt-BR · diorama low-poly 3D
(Remotion + React Three Fiber) · painéis 2D · narração única · fecho "Agora você sabe".

## Cenas (8) e narração (~231 palavras)

1. **Gancho** — "Peru, 1450: a 2.430 metros, entre dois picos e sobre duas falhas geológicas, os incas erguem uma
   cidade de pedra. Cinco séculos de chuva e terremotos — e nenhum muro caiu. Como?"
2. **Por quê · o lugar de Pachacuti** — "Pachacuti, o nono inca, escolhe esta crista: rota entre Cusco e a selva,
   picos sagrados no horizonte. Machu Picchu nasce retiro real e santuário — praças, templos e jardins suspensos."
3. **Como · o que ninguém vê** — "Mas a maior parte da obra ninguém vê: por baixo, fundações e drenos subterrâneos
   de cascalho. Sessenta por cento do esforço está no subsolo. Sem ele, a montanha deslizaria."
4. **Como · terraços** — "Setecentos terraços sobem a encosta: por dentro, camadas de pedra, cascalho, areia e solo —
   um filtro que bebe a chuva. Os terraços seguram a montanha e alimentam a cidade."
5. **Como · pedras que dançam** — "O granito vem da própria montanha: uma pedreira no meio da cidade. Pedras
   encaixadas sem argamassa: trapezoidais, inclinadas para dentro — quando a terra treme, os muros dançam e voltam ao lugar."
6. **Como · a água** — "Da nascente, um canal de setecentos e cinquenta metros: dezesseis fontes em escada, a primeira
   do imperador. E cento e vinte e nove drenos levam a tormenta embora."
7. **Por que some** — "Por volta de 1550, com o império em guerra, a cidade é esvaziada. A floresta a cobre, e os
   espanhóis nunca a encontram: nenhum saque, nenhuma reforma."
8. **Hoje** — "Revelada ao mundo em 1911, Patrimônio da Humanidade em 1983. O segredo nunca esteve nas pedras: esteve
   no que há debaixo delas. Agora você sabe."

## Fatos → fontes (≥ 2 por fato)

- **Crista a 2.430 m entre duas falhas regionais (graben), 450 m acima do Urubamba; chuva ~2.000 mm/ano:**
  MDPI *Water* 13(21):3049 (2021), "The Masterful Water Engineers of Machu Picchu" — https://www.mdpi.com/2073-4441/13/21/3049 ;
  NOVA/PBS "Ghosts of Machu Picchu" (2010) — https://www.pbs.org/wgbh/nova/transcripts/3704_machupicchu.html
- **~60 % do esforço de construção no subsolo (fundações + drenagem; escavação da praça a ~2,7 m com camada de
  lascas de granito = sobra da pedreira usada como dreno):** entrevista Ken Wright, NOVA/PBS —
  https://www.pbs.org/wgbh/nova/machupicchu/wright.html ; transcript NOVA 2010 (id. acima);WaterHistory,
  "Water Supply and Drainage at Machu Picchu" — https://www.waterhistory.org/histories/machu/t1.html
- **~700 terraços; camadas terraço = solo fértil / areia / cascalho / pedra grande ("galerias filtrantes");
  terraços como estabilização de encosta (sem eles a montanha deslizaria):** Wright, NOVA (id.); WaterHistory (id.);
  MDPI *Water* 2021 (4,9 ha de terraços agrícolas + drenagem subsuperficial)
- **Nascente na encosta norte (granito fraturado pela falha); canal de 749 m com ~3 % de declive, seção ~13×12 cm,
  capacidade ~300 L/min; 16 fontes em escada, a 1ª reservada ao imperador; fontes ótimas ~25 L/min:**
  MDPI *Water* 2021 (id.); WaterHistory (id.)
- **129 saídas de drenagem formais no setor urbano:** MDPI *Water* 2021 (id.); NOVA 2010 ("mais de cem drenos")
- **Pedreira de granito na própria montanha (blocos inacabados visíveis hoje):** NOVA 2010 (id.);
  Wright & Valencia, *Machu Picchu: A Civil Engineering Marvel* (ASCE, 2000), cit. em MDPI 2021
- **Sismicidade: duas falhas cruzam o sítio; pedras assentadas sem argamassa deslocam e reassentam ("muros que
  dançam"); paredes trapezoidais inclinadas para dentro:** NOVA 2010 (id.); MDPI *Water* 2021 (graben/falhas);
  síntese divulgada ex.: Uros Expeditions (2026) — https://www.urosexpeditions.com/blog/who-built-machu-picchu
- **Pachacuti (nono inca, ~1450) como construtor; retiro real/santuário; abandono ~meados do séc. XVI com a guerra
  contra os espanhóis; espanhóis nunca a encontraram; Bingham 1911; UNESCO 1983:** consenso documental —
  UNESCO WHC (whc.unesco.org/en/list/274); NOVA 2010; WaterHistory (id.)

## Simplificações declaradas (aparecem no README/status)

- "Sessenta por cento" = estimativa de esforço de Wright (ele diz "50, talvez 60 %"); usamos 60 % como no corte da NOVA.
- "Setecentos terraços" = "700 or so" (Wright); a contagem varia por critério (agrícolas vs. totais).
- Canal "setecentos e cinquenta metros" = 749 m arredondado na fala; badges mostram 749 m.
- "Cento e vinte e nove drenos" = saídas formais do setor urbano (MDPI 2021); a NOVA fala "mais de cem".
- Abandono "por volta de 1550": a janela documental vai de ~1534 a 1572; falamos um valor médio.
- "Muros dançam e voltam ao lugar": descrição qualitativa do comportamento de alvenaria seca sem argamassa em sismo
  (deslocamento milimétrico e reassentamento); não é medição instrumental deste sítio.
- População: não citada na narração (estimativas 300–1.000; a hidráulica de Wright sustentaria ~1.000).

## Áudio

- Narração: voice-04 (mesma voz da série), 8 clips `public/audio/vo-raw/sX.wav` → `scripts/prepare_vo_local.py`
  (VAD + atempo + RMS −18 dBFS) → `public/audio/vo/sX.wav` + `src/data/vo.json` (palavras estimadas por sílabas).
- Trilha: pentatônica andina (modo de ré, quena-like em sintetizador + pulso de tambor ~84 bpm), `scripts/music.py`.
- SFX: vento de crista, chuva, água de fonte/canal, pedra assentada, tremor grave, floresta (pássaros), `scripts/sfx.py`.
- Mix final: loudnorm −14 LUFS / −1,5 dBTP (`scripts/loudnorm.py`).
