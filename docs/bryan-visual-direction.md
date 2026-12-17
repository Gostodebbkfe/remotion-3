# Bryan — visual direction approved

Status: visual direction approved by the user; production assets are not yet built.

## Primary visual reference
The approved reference is the user-provided contact sheet showing:
- Three story beats: Bryan waking/yawning, getting up and walking, then opening the curtain and looking outside.
- A full-body character turnaround (front, three-quarter/front, side, back).
- Four facial expressions.
- A compact low-poly bedroom.
- A palette built around deep night blues, electric/cool blue edge light, warm orange/amber practical lights, muted browns and near-black clothing.

**Important:** the original approved image is attached in the ChatGPT conversation, not automatically stored in this Git branch. The Arena task must receive that exact image as an attachment. Do not substitute a text description or recreate the contact sheet as the final character.

## Target look
- Real, fully modeled 3D cartoon / stylized low-poly character.
- Faceted, readable geometry with intentional detail; not crude primitives and not a flat 2D illustration.
- Bryan has dark brown, voluminous, angular curly hair; expressive brows and eyes; a dark hoodie with drawstrings; brown trousers; black-and-white sneakers.
- Preserve the approved silhouette, outfit, proportions, face, and color identity.
- Compact, reusable 3D bedroom set. Keep only story-relevant props.
- Cinematic night mood: cool blue moon/window light balanced by warm amber lamps.
- Strong readable shapes and controlled shadows; optimize geometry, lights, shadows, and render settings for fast iteration.

## Required deliverables — in order
1. Build Bryan as a genuine 3D mesh/model, not a still image, sprite, billboard, or image texture.
2. Provide a consistent turnaround: front, back, left/right profile, and three-quarter views. All views must be the same model.
3. Prepare a usable body rig and facial controls for animation; hands/fingers must deform cleanly.
4. Build the bedroom as a genuine 3D environment with reusable geometry, materials, camera access, window, curtains, bed, and only necessary furniture/props.
5. Present still preview renders of the actual 3D model and set from multiple angles for approval. These are approval previews only; the underlying deliverables must remain editable 3D assets.
6. After approval, animate a 15-second test of the existing action sequence: wake/yawn, sit/stand, walk, grasp and pull the curtain, look outside with a tired-to-concerned expression.
7. Stop and wait for explicit user approval before producing the full EP01.

## Production constraints
- Start a clean, additive project structure on this branch; do not delete or overwrite v1/v2/v3 or the existing `serie-bryan` branch.
- Preserve the approved script, narration, subtitles, and story timing unless the user explicitly requests a change.
- Do not render the full episode during asset approval.
- Optimize for iteration speed: compact set, economical topology, instancing/reuse where appropriate, baked/static lighting where suitable, restrained effects, and no unnecessary high-cost post-processing.
- Report actual render time and settings for the 15-second test. Do not claim performance improvements without measurement.

## Acceptance checklist
- [ ] Exact approved contact-sheet image attached to the Arena task.
- [ ] Bryan is a true 3D model and matches the reference across all views.
- [ ] Bedroom is a true reusable 3D scene.
- [ ] Body rig, facial controls, and hands are animation-ready.
- [ ] User approves model and set previews.
- [ ] 15-second animation test is delivered and reviewed.
- [ ] No full EP01 production without explicit approval.


## Approved reference image in this branch
The approved PNG is stored at [`references/bryan-approved-style.png`](../references/bryan-approved-style.png). Use this exact image as the primary visual reference when preparing the Arena task; do not substitute a recreation or a text-only description.
