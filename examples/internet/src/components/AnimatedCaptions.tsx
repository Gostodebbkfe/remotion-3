import { interpolate, useCurrentFrame } from "remotion";
import vo from "../data/vo.json";
import { scenes } from "../data/scenes";
import { FONT, PALETTE, SAFE } from "../theme";
import { clamp } from "../utils/animation";
import { f, VO_KEYS, VO_START, type VoKey } from "../utils/timing";

// Legendas dinâmicas sincronizadas palavra a palavra com a narração.
// Mostra blocos curtos (estilo Shorts), destaca a palavra falada e colore as palavras-chave.
//
// DIREÇÃO: cada palavra é um <span> independente; com contorno de 11 px e scale 1,14 no
// destaque, o vão do columnGap era comido pelo stroke e as palavras se fundiam
// ("NEMESTAVAPERTO"). Agora o corpo é menor (54 px), o stroke é de 8 px, o vão é de 30 px
// e os spans têm whiteSpace:nowrap + flexShrink:0 (nunca encolhem nem quebram).

const KEYWORD_COLOR: Record<string, string> = {
  "MENSAGEM": "#7ef0c8",
  "INTEIRA": "#7ef0c8",
  "CELULAR": "#6ee7ff",
  "PACOTES": "#7ef0c8",
  "PACOTE": "#7ef0c8",
  "ENDEREÇO": "#6ee7ff",
  "ENDEREÇOS": "#6ee7ff",
  "ROTA": "#ffd45e",
  "ROTEADOR": "#ffd45e",
  "CAMINHO": "#ffd45e",
  "LIVRE": "#7cf0a4",
  "CENTRO": "#ff8f6b",
  "VIZINHOS": "#7cf0a4",
  "IP": "#5aa9f0",
  "TCP": "#57d98a",
  "TCP/IP": "#57d98a",
  "DNS": "#8fd6ff",
  "WEB": "#ffd45e",
  "LINKS": "#ffd45e",
  "PÁGINAS": "#6ee7ff",
  "CABOS": "#ffb347",
  "SUBMARINOS": "#ffb347",
  "MAR": "#6ee7ff",
  "WI-FI": "#7ef0c8",
  "RÁDIO": "#7ef0c8",
  "ACORDOS": "#7cf0a4",
  "ABERTOS": "#7cf0a4",
  "DONO": "#ff8f6b",
  "ILHA": "#ff8f6b",
  "LÍNGUAS": "#ff8f6b",
  "CONCORDARAM": "#7cf0a4",
  "MÁQUINA": "#ffd45e",
};
const DEFAULT_KEY = "#ffd45e";

const clean = (w: string) => w.replace(/[.,!?:;]/g, "").toUpperCase();

type Word = { text: string; from: number; to: number; key: boolean; color: string };
type Page = { words: Word[]; from: number; to: number };

/** Menos caracteres por bloco = mais ar entre as palavras e leitura de relance. */
const MAX_CHARS = 13;
/** Corpo, vão e contorno do bloco de legenda (px na tela 1080x1920). */
const CAPTION = { fontSize: 56, gap: 30, stroke: 6, height: 220 };

const buildPages = (): Page[] => {
  const pages: Page[] = [];
  VO_KEYS.forEach((k: VoKey, si) => {
    const highlights = new Set(scenes[si].highlights);
    const line = vo[k];
    let cur: Word[] = [];
    let chars = 0;
    const flush = () => {
      if (cur.length) pages.push({ words: cur, from: cur[0].from, to: cur[cur.length - 1].to });
      cur = [];
      chars = 0;
    };
    line.words.forEach((w, i) => {
      const text = w.text.toUpperCase();
      const c = clean(w.text);
      const key = highlights.has(c);
      if (chars + text.length > MAX_CHARS && cur.length) flush();
      cur.push({ text, from: f(VO_START[k] + w.start), to: f(VO_START[k] + w.end), key, color: key ? (KEYWORD_COLOR[c] ?? DEFAULT_KEY) : "#ffffff" });
      chars += text.length + 1;
      if (/[.,!?:]$/.test(w.text) && i < line.words.length - 1) flush();
    });
    flush();
  });
  // cada bloco fica até o próximo começar (ou um pouco depois da última palavra)
  return pages.map((p, i) => {
    const next = pages[i + 1];
    const hold = next && next.from - p.to < 12 ? next.from : p.to + 10;
    return { ...p, to: hold };
  });
};

const PAGES = buildPages();

export const AnimatedCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const page = PAGES.find((p) => frame >= p.from - 1 && frame < p.to);
  if (!page) return null;
  const t = frame - (page.from - 1);
  const enter = interpolate(t, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exit = clamp((frame - (page.to - 6)) / 6, 0, 1);
  const presence = enter * (1 - exit);
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.side,
        right: SAFE.side,
        top: SAFE.captionCenterY - CAPTION.height / 2,
        height: CAPTION.height,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: presence,
        // o bloco inteiro respira junto: entrada de baixo para cima, sem zoom (o zoom era
        // o segundo motivo do encavalamento das palavras).
        translate: `0px ${interpolate(enter, [0, 1], [14, 0])}px`,
      }}
    >
      {/* véu suave atrás do texto: garante contraste quando a legenda cai sobre areia
          clara, revestimento branco ou a multidão */}
      <div
        style={{
          position: "absolute",
          left: -80,
          right: -80,
          top: -40,
          bottom: -40,
          background: "radial-gradient(closest-side, rgba(3,9,18,0.9) 0%, rgba(3,9,18,0.55) 52%, rgba(3,9,18,0) 100% 100%)",
          filter: "blur(16px)",
        }}
      />
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexWrap: "wrap",
          columnGap: CAPTION.gap,
          rowGap: 4,
        }}
      >
        {page.words.map((w, i) => {
          const active = frame >= w.from && frame < Math.max(w.to, w.from + 4);
          const spoken = frame >= w.from;
          const pop = active ? interpolate(frame - w.from, [0, 3, 7], [1, 1.08, 1.03], { extrapolateRight: "clamp" }) : 1;
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT,
                fontWeight: 900,
                fontSize: CAPTION.fontSize,
                lineHeight: 1.12,
                color: w.key ? w.color : spoken ? "#ffffff" : "rgba(255,255,255,0.82)",
                WebkitTextStroke: `${CAPTION.stroke}px ${PALETTE.outline}`,
                paintOrder: "stroke fill",
                textShadow: "0 6px 14px rgba(0,0,0,0.5)",
                display: "inline-block",
                whiteSpace: "nowrap",
                flexShrink: 0,
                scale: String(pop),
                translate: active ? "0px -3px" : "0px 0px",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
