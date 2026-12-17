# RIG DO BRYAN — documentação

## Hierarquia (procedural, sem bones)
```
root (rootPos, rootYaw, rootPitch — YXZ)          ← alvos de PÉ são em MUNDO
├─ pernas: solveFoot(foot, hipX) → ik2 → quadril/joelho/pezinho (roll)
├─ coluna (spine, spineYaw, spineRoll)
│   ├─ tronco + capuz + cordões + bolso
│   ├─ braço L/R: ombro Rz(sh0)→Rx(sh1), cotovelo Rx(el), punho wr[3]
│   │   └─ mão: palma + 4 dedos (curl base+0.14i) + polegar — grip 0..1
│   └─ pescoço/cabeça: headPitch/Yaw/Roll → face
│       ├─ sobrancelhas (inner/outer/furrow), pálpebras (lid), olhos
│       └─ íris/pupila/highlight em grupo rotacionável: eyeYaw, eyePitch
```

## Canais (`Pose` em `ep01-3d/poses.ts` + `BryanPose` em `model/bryan-model.tsx`)
- Corpo: `rootY/rootPitch`, `spine*`, `neck`, `head*`, `shL/R[3]`, `elL/R`,
  `wrL/R[3]`, `hipL/R[3]`, `kneeL/R`, `ankleL/R[3]`.
- Face: `browInner/browOuter/browFurrow`, `lidL/lidR` (0=aberto,1=fechado),
  `eyeWide`, `mouthFrown`, `mouthOpen` (0..1), `mouthWide`, `cheek`.
- Olhos (novo): `eyeYaw` (±~0.4), `eyePitch` (±~0.3) — giro do globo, pálpebras fixas.

## Contratos críticos (não quebrar)
1. **root y de pé = 0.95** (altura do quadril); alvos de pé em MUNDO (o solve
   subtrai rootPos). y=0 explode as pernas.
2. Pés canônicos de pé: `FOOT_STAND_L = [0.095, 0.075, −0.04]`,
   `FOOT_STAND_R = [−0.085, 0.075, 0.02]` (lado esquerdo = **+x**).
3. **GRIP_BASIS (v4, aprovado):** `makeBasis(X=(0,−1,0), Y=(−D45,0,−D45),
   Z=(D45,0,−D45))` → dedos SE, palma NE, polegar baixo;
   `qGripWrist = (qFrame·Rz(shR0)·Rx(shR1)·Rx(elR))⁻¹ · GRIP_BASIS`.
4. `Matrix4.makeBasis` precisa base ortonormal (dot≈0) — probe antes de render.
5. Preenchn./canela fixos no frame do antebraço (não do punho).

## Poses base (`rig/rig.ts`)
- `POSE_TURNA` (de pé, braços naturais do `P_STAND`), `POSE_T` (T-pose),
  `POSE_CORTINA` (`P_REACH` provado da v4), `staticView(pose, rootPos, rootYaw)`.
- Expressões: `expressions/expressions.ts` (neutro/sono/bocejo/preocupado).

## Animação
Usar o pipeline existente `ep01-3d/anim.ts` (timeline 450f/30fps dos testes) —
`computeView(frame)` já produz `BryanView` completo. A Etapa 5 (após aprovação)
renderiza `BryanModel` com essas views; **não inventar novo anim** sem necessidade.
