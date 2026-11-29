import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { KEYWORD_COLOR, KEYWORD_DEFAULT, PALETTE, SAFE } from "../theme";
import { FONT_STACK } from "../theme";
import { clamp } from "../utils/animation";
import { voLocal, voWords, type VoKey } from "../utils/timing";
import { scenes } from "../data/scenes";

// Legendas estilo Shorts: bloco curto centrado em ~1418 px, 66 px, peso 900, contorno escuro forte;
// a palavra falada ganha zoom e as palavras-chave da cena ficam coloridas.
// Os tempos vêm de vo.json (estimados por sílaba no prepare_vo.py).

const MAX_LINES = 2;
const MAX_WORDS_PER_LINE = 4;
const FONT_SIZE = 64;

type Item = { text: string; start: number; end: number; sceneIndex: number };

const ITEMS: Item[] = scenes.flatMap((sc, si) => {
  const words = voWords(sc.voKey as VoKey);
  const offset = voLocal(sc.voKey as VoKey);
  return words.map((w) => ({ text: w.text, start: sc.startFrame + offset + Math.round(w.start * 30), end: sc.startFrame + offset + Math.round(w.end * 30), sceneIndex: si }));
});

const norm = (s: string) => s.replace(/[^\p{L}\p{N},]/gu, "").toUpperCase();

export const AnimatedCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = ITEMS.filter((it) => frame >= it.start && frame < it.end);
  if (active.length === 0) return null;

  const sceneIndex = active[active.length - 1].sceneIndex;
  const scene = scenes[sceneIndex];
  const sceneItems = ITEMS.filter((it) => it.sceneIndex === sceneIndex);
  const lastActive = active[active.length - 1];
  const idx = sceneItems.findIndex((it) => it === lastActive);
  const lineStart = Math.floor(idx / MAX_WORDS_PER_LINE) * MAX_WORDS_PER_LINE;
  const block = sceneItems.slice(Math.max(0, lineStart), Math.max(0, lineStart) + MAX_WORDS_PER_LINE * MAX_LINES);
  // quebra em até 2 linhas
  const lines: Item[][] = [];
  for (let i = 0; i < block.length; i += MAX_WORDS_PER_LINE) lines.push(block.slice(i, i + MAX_WORDS_PER_LINE));

  const highlights = new Set(scene.highlights.map((h) => h.toUpperCase()));

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          right: SAFE.side,
          top: SAFE.captionCenterY - 120,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
        }}
      >
        {lines.map((line, li) => (
          <div key={li} style={{ display: "flex", gap: 0, flexWrap: "nowrap", justifyContent: "center" }}>
            {line.map((it, wi) => {
              const isActive = frame >= it.start && frame < it.end;
              const spoken = frame >= it.end;
              const key = norm(it.text);
              const color = highlights.has(key) ? (KEYWORD_COLOR[key] ?? KEYWORD_DEFAULT) : isActive ? "#ffffff" : "#e8f0fb";
              const zoom = isActive ? 1.08 : 1;
              const lastInLine = wi === line.length - 1;
              return (
                <span
                  key={`${li}-${wi}`}
                  style={{
                    fontFamily: FONT_STACK,
                    fontWeight: 900,
                    fontSize: FONT_SIZE,
                    lineHeight: 1.02,
                    color,
                    opacity: spoken || isActive ? 1 : 0.93,
                    transform: `scale(${zoom})`,
                    transformOrigin: "50% 60%",
                    display: "inline-block",
                    textShadow: `0 0 14px ${PALETTE.outline}, 3px 3px 0 ${PALETTE.outline}, -3px 3px 0 ${PALETTE.outline}, 3px -3px 0 ${PALETTE.outline}, -3px -3px 0 ${PALETTE.outline}, 0 6px 18px rgba(0,0,0,0.65)`,
                    whiteSpace: "pre",
                    marginRight: lastInLine ? 0 : 16,
                  }}
                >
                  {it.text}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
