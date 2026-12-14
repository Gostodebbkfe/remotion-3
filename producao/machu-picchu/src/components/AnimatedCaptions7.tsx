// AnimatedCaptions7.tsx — legendas palavra-a-palavra do roteiro v7 (blocos encadeados SEM
// buracos: um bloco fica em tela até o seguinte entrar — lição do flicker de legenda da v6.9).
import { interpolate, useCurrentFrame } from "remotion";
import { scenes7 } from "../data/scenesV7";
import { FONT, KEYWORD_COLOR, KEYWORD_DEFAULT, SAFE } from "../theme";
import { clamp } from "../utils/animation";
import { f, VO_START, voWords } from "../utils/timing";

const clean = (w: string) => w.replace(/[.,!?:;]/g, "").toUpperCase();
const MAX_CHARS = 17;

type Word = { text: string; from: number; to: number; color: string };
type Page = { words: Word[]; from: number; to: number };

const buildPages = (): Page[] => {
  const pages: Page[] = [];
  for (const scene of scenes7) {
    const highlights = new Set(scene.highlights);
    const words = voWords(scene.voKey);
    let cur: Word[] = [];
    let chars = 0;
    const flush = () => {
      if (cur.length) pages.push({ words: cur, from: cur[0].from, to: cur[cur.length - 1].to });
      cur = [];
      chars = 0;
    };
    words.forEach((w, i) => {
      const text = w.text.toUpperCase();
      const c = clean(w.text);
      const key = highlights.has(c);
      if (chars + text.length > MAX_CHARS && cur.length) flush();
      const at = VO_START[scene.voKey];
      cur.push({ text, from: f(at + w.start), to: f(at + w.end), color: key ? (KEYWORD_COLOR[c] ?? KEYWORD_DEFAULT) : "#ffffff" });
      chars += text.length + 1;
      if (/[.,!?:]$/.test(w.text) && i < words.length - 1) flush();
    });
    flush();
  }
  return pages.map((p, i) => {
    const next = pages[i + 1];
    const hold = next ? next.from : p.to + 10;
    return { ...p, to: Math.max(hold, p.to) };
  });
};

const PAGES = buildPages();

export const AnimatedCaptions7: React.FC = () => {
  const frame = useCurrentFrame();
  const page = PAGES.find((p) => frame >= p.from - 1 && frame < p.to);
  if (!page) return null;
  const t = frame - (page.from - 1);
  const enter = interpolate(t, [0, 2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exit = clamp((frame - (page.to - 3)) / 3, 0, 1);
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.side,
        right: SAFE.side,
        top: SAFE.captionCenterY - 60,
        height: 120,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexWrap: "wrap",
        columnGap: 32,
        opacity: enter * (1 - exit),
        scale: String(interpolate(enter, [0, 1], [0.86, 1])),
      }}
    >
      {page.words.map((w, i) => {
        const active = frame >= w.from && frame < Math.max(w.to, w.from + 4);
        const pop = active ? interpolate(frame - w.from, [0, 3, 7], [1, 1.08, 1.04], { extrapolateRight: "clamp" }) : 1;
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: 46,
              lineHeight: 1.12,
              color: w.color,
              letterSpacing: 0.5,
              textTransform: "uppercase",
              textShadow: "0 3px 0 rgba(10,8,4,0.55), 0 10px 26px rgba(0,0,0,0.45)",
              WebkitTextStroke: "2px rgba(12,10,6,0.85)",
              transform: `scale(${pop})`,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};
