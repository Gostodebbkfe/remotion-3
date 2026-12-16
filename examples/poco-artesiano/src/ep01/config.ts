// EP01 "O dia em que tudo parou" — configuração (tempos REAIS da sincronização Piper v4).
// Frames globais; cenas contíguas somando 2415 (80,5 s @ 30 fps).

export const DURATION = 2415;

type SceneDef = { start: number; dur: number };

export const SC: { [k: string]: SceneDef } = {
  s1: { start: 0, dur: 360 }, // 00:00:00 – 00:12:00
  s2: { start: 360, dur: 390 }, // 00:12:00 – 00:25:00
  s3: { start: 750, dur: 420 }, // 00:25:00 – 00:39:00
  s4: { start: 1170, dur: 570 }, // 00:39:00 – 00:58:00
  s5: { start: 1740, dur: 360 }, // 00:58:00 – 01:10:00
  s6: { start: 2100, dur: 315 }, // 01:10:00 – 01:20:15
};

// ★ SILÊNCIO ABSOLUTO da S4: 1,500 s = 45 frames sem NENHUM áudio.
export const SILENCE_FROM = 1431; // 1170 + 261 local
export const SILENCE_TO = 1476; // 1170 + 306 local

export type NarrCue = { key: string; at: number };

// Narração real (vo.json) — inícios globais = início da cena + âncora local medida.
export const NARR: NarrCue[] = [
  { key: "s1", at: 60 }, // S1 local 2,00 s
  { key: "s2", at: 420 }, // S2 local 2,00 s
  { key: "s3", at: 780 }, // S3 local 1,00 s
  { key: "s4a", at: 1215 }, // S4 local 1,50 s — termina em 1431 (início do silêncio)
  { key: "s4b", at: 1482 }, // S4 local 10,40 s — após o silêncio
  { key: "s4c", at: 1557 }, // S4 local 12,90 s
  { key: "s5", at: 1830 }, // S5 local 3,00 s
  { key: "s6", at: 2118 }, // S6 local 0,60 s
];

export type SfxCue = { src: string; at: number; vol: number };

// Efeitos (arquivos em public/audio/sfx — gerados por scripts/serie_audio.py).
export const SFX: SfxCue[] = [
  { src: "respiracao", at: 24, vol: 0.1 },
  { src: "estalo", at: 270, vol: 0.22 }, // S1 ~9,0 s local
  { src: "alarme-distante", at: 600, vol: 0.16 }, // S2 local 8,0 s
  { src: "vidro-distante", at: 825, vol: 0.2 }, // S3 local 2,5 s
  { src: "alarme-cortado", at: 900, vol: 0.2 }, // S3 local 5,0 s
  { src: "metal-distante", at: 975, vol: 0.18 }, // S3 local 7,5 s
  { src: "passos-calcada", at: 1200, vol: 0.24 }, // S4 local 1,0 s (param no congelar)
  { src: "passos-correndo", at: 1543, vol: 0.28 }, // S4 local 12,43 s (após o silêncio)
  { src: "respiracao", at: 1760, vol: 0.1 }, // S5
  { src: "cortina-baque", at: 2328, vol: 0.38 }, // S6 local 7,6 s
];

// Palavras-chave coloridas nas legendas (MAIÚSCULAS, sem pontuação).
export const HIGHLIGHTS: { [k: string]: string[] } = {
  s1: ["CIDADE", "PARADO"],
  s2: ["BUZINA", "CONVERSA", "RESPIRAÇÃO"],
  s3: ["ECOS", "ALARMES"],
  s4a: ["VI"],
  s4b: [],
  s4c: ["NADA", "INIMIGO"],
  s5: ["NADA", "OLHAR"],
  s6: ["ALGO", "TERRÍVEL"],
};
