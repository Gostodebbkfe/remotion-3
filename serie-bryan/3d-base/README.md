# BRYAN · BASE 3D — `serie-bryan/3d-base`

Base canônica do personagem e do cenário para **toda a série** (Etapas 1–4 do
Projeto Bryan). Tudo aqui é **editável e reutilizável**; nada apaga os testes
anteriores (v1–v4 preservados em `src/ep01-3d*`).

> **Status: PRÉ-VISUALIZAÇÃO PENDENTE DE APROVAÇÃO (Etapa 4).**
> Nenhum episódio foi (ou deve ser) produzido nesta etapa.

## Referências obrigatórias
- **Imagem aprovada:** `references/bryan-approved-style.png` (anexo da branch `bryan-visual-base`).
- **Guia:** `docs/bryan-visual-direction.md` — low-poly controlado, geometria definida,
  paleta dessaturada, noite azulada + luzes quentes, composição cinematográfica.
- Design do Bryan **exatamente** como a imagem aprovada: cabelo castanho-escuro
  volumoso/angular, sobrancelhas expressivas, olhos definidos, moletom escuro com
  cordões brancos, calça khaki/marrom, tênis preto e branco.

## Estrutura (`examples/poco-artesiano/src/serie-bryan/`)
| Pasta | Arquivo | O que é |
|---|---|---|
| `model/` | `bryan-model.tsx` | **Modelo 3D canônico** (`BryanModel`, `BryanPose`): cabeça/rosto, cabelo angular (cap+curls+lumps+**tufts**), tronco/membros, mãos/dedos, roupas com volume, tênis. Derivado da v4 + deltas da referência. |
| `expressions/` | `expressions.ts` | 4 expressões: **neutro, sono/cansaço, bocejo, preocupado** (canais faciais + olhar). |
| `rig/` | `rig.ts`, `README.md` | Poses-base de referência (turnaround, T-pose, cortina), pés canônicos e **documentação do rig**. |
| `scene/` | `room.tsx`, `lights.tsx` | **Quarto3D reutilizável** (cama, janela+lua, cortina funcional `lenVar 0..1`, luminária âmbar, móveis) + luzes noturnas aprovadas. |
| `preview/` | `BryanBasePreview.tsx` | Composition **`BryanBasePreview`** — 18 shots de pré-visualização (Etapa 4). |

Dependências externas (não duplicar): `../../ep01-3d/{poses,bryan,math}` —
`Pose`/poses canônicas, `BryanView`, `ik2`. **Não alterar sem autorização.**

## Design deltas vs. v4 (aprovados na referência)
- Calça **khaki** `#8a6c46` (era jeans azul), cadarços/estribos **brancos**.
- Tênis **preto** `#1b1c20` com sola branca (era branco).
- Cordões do moletom **brancos** `#eceef2` (eram cinza).
- Pele mais rosada `#e8bd97`; moletom mais escuro `#24272e`.
- Cabelo com **tufts cônicos angulares** (silhueta espetada da referência).
- **Canal de olhos novo:** `eyeYaw`/`eyePitch` (olho gira no globo; pálpebras fixas).

## Rig (resumo — detalhes em `rig/README.md`)
- Esqueleto procedural (sem bones): `Pose` (46 canais, ver `ep01-3d/poses.ts`)
  + `eyeYaw/eyePitch` (`BryanPose`).
- Pernas: IK2 por pé (`solveFoot` interno, alvos em **mundo**, root y=**0.95** de pé).
- Braços: ombro Rz→Rx, cotovelo Rx, punho + `GRIP_BASIS` (v4, dedos SE/palma NE).
- Mãos: 4 dedos + polegar com articulações; `gripL/gripR` 0..1.
- Face: `browInner/Outer/Furrow`, `lidL/R` (0=aberto,1=fechado), `eyeWide`,
  `mouthOpen/Wide/Frown`, `cheek` + `eyeYaw/eyePitch`.

## Como gerar previews
```bash
cd examples/poco-artesiano
npx remotion still BryanBasePreview out/serie-bryan/<shot>.png \
  --props='{"shot":"<shot>"}' --frame=0 --gl=swangle \
  --browser-executable=/usr/local/bin/chromium-remotion
```
Shots: `turn-front|turn-left|turn-right|turn-back|turn-34`,
`expr-neutro|expr-sono|expr-bocejo|expr-preocupado`,
`rig-tpose|rig-boca|rig-piscada|rig-olhos`,
`room-cama|room-janela|room-amplo`, `cena-cama|cena-cortina`.

Folhas de contato: `out/serie-bryan/folha-*-final.jpg`.

## Checklist Etapa 4 → entrega
- [x] Modelo completo reutilizável (não imagem/plano/sprite)
- [x] Turnaround: frente, costas, perfis, 3/4 — mesmo modelo
- [x] 4 expressões
- [x] Rig: corpo/ braços/pernas/ mãos-dedos/ face (boca, piscar, olhos)
- [x] Quarto3D compacto + cortina funcional + luz noturna
- [x] Bryan no cenário (cama e cortina)
- [ ] **APROVAÇÃO DO USUÁRIO** ← etapa atual (PARADO aqui)
- [ ] Etapa 5 (pós-aprovação): teste animado 3–5 s → depois ~15 s — nunca o episódio completo

## Limitações honestas
- A sessão está vinculada à branch `arena/b4e0a6ed-remotion-3` (regra do Arena);
  o trabalho foi feito aqui e **aberto como PR para `bryan-visual-base`** —
  a branch exigida não pode ser trocada de dentro da sessão.
- Cronograma/roteiro/narração/legendas: **não tocados** (sem autorização).
- v1/v2/v3/v4 (códigos, páginas, mp4s) **preservados**.
