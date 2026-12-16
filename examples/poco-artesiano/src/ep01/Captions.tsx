import { interpolate, useCurrentFrame } from "remotion";
import { FONT } from "../theme";
import { HIGHLIGHTS, NARR, SILENCE_FROM, SILENCE_TO } from "./config";
import { VO } from "./voData";

// Legendas palavra a palavra derivadas da sincronização real (vo.json → voData.ts).
// Mostra a FRASE atual (do último marcador até a palavra falada); palavra atual em âmbar
// se for palavra-chave. Durante o silêncio absoluto da S4 as legendas são cortadas também
// (silêncio visual).

type VoLine = { text: string; seconds: number; words: { text: string; start: number; end: number }[] };

const voIndex: { [k: string]: VoLine } = VO as unknown as { [k: string]: VoLine };

type TimedWord = { text: string; gs: number; ge: number; hl: boolean };

type KeyWindow = { key: string; at: number; out: number; words: TimedWord[] };

const norm = (w: string) =>
  w
    .toUpperCase()
    .replace(/[.,!?;:…—–"'()]/g, "");

const WINDOWS: KeyWindow[] = NARR.map((entry) => {
  const line = voIndex[entry.key];
  const hl = HIGHLIGHTS[entry.key] || [];
  const words: TimedWord[] = line.words.map((w) => ({
    text: w.text,
    gs: entry.at + w.start * 30,
    ge: entry.at + w.end * 30,
    hl: hl.indexOf(norm(w.text)) >= 0,
  }));
  const last = words.length > 0 ? words[words.length - 1].ge : entry.at;
  return { key: entry.key, at: entry.at, out: last + 16, words };
});

const isBoundary = (t: string) => /[.!?…—–]$/.test(t);

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const win = WINDOWS.filter((w) => f >= w.at && f < w.out).pop();
  if (!win || (f >= SILENCE_FROM && f < SILENCE_TO)) {
    return null;
  }
  const words = win.words;
  let ci = -1;
  for (let i = 0; i < words.length; i++) {
    if (words[i].gs <= f) {
      ci = i;
    } else {
      break;
    }
  }
  if (ci < 0) {
    return null;
  }
  let ps = ci;
  while (ps > 0 && !isBoundary(words[ps - 1].text)) {
    ps--;
  }
  const appear = interpolate(f, [win.at, win.at + 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFillCaption style={{ opacity: appear }}>
      {words.slice(ps, ci + 1).map((w, i) => {
        const idx = ps + i;
        const isCurrent = idx === ci;
        const lingering = f > w.ge;
        const op = lingering
          ? interpolate(f, [w.ge, w.ge + 15], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
          : 1;
        return (
          <span
            key={`${win.key}-${idx}`}
            style={{
              fontFamily: FONT,
              fontWeight: 700,
              fontSize: isCurrent ? 64 : 60,
              color: w.hl ? "#e8c46a" : "#f2f4f6",
              opacity: op * (isCurrent ? 1 : 0.92),
              marginRight: 16,
              display: "inline-block",
              transform: isCurrent ? "scale(1.04)" : "scale(1)",
              textShadow: "0 2px 16px rgba(0,0,0,0.9), 0 0 4px rgba(0,0,0,0.85)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </AbsoluteFillCaption>
  );
};

// Container de legenda (área segura inferior — acima da faixa de legendas do Shorts).
const AbsoluteFillCaption: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({
  style,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: 48,
      right: 48,
      top: 1480,
      textAlign: "center",
      lineHeight: 1.35,
      ...style,
    }}
  >
    {children}
  </div>
);
