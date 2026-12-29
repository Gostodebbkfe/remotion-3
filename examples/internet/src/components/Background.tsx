import { AbsoluteFill, useCurrentFrame } from "remotion";

// Fundo 2D atrás do diorama: sala de máquinas azul-noite. Duas camadas de brilho frio
// (uma atrás do assunto, outra no horizonte) e uma malha discreta que lembra um painel
// de rede — sem formas que competam com os badges e as legendas.

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 220) * 0.5 + 0.5;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #0d1c2f 0%, #16334f 44%, #245c7d 100%)" }} />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 120% 46% at 52% ${70 + drift * 6}%, rgba(96,186,255,0.34) 0%, rgba(60,140,220,0) 72%)`,
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle 320px at 24% 18%, rgba(126,240,200,0.16) 0%, rgba(126,240,200,0) 74%)`,
        }}
      />
      {/* malha de fundo: linhas finas, quase invisíveis, dão o "painel" sem textura pesada */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(120,200,255,0.055) 1px, transparent 1px), linear-gradient(90deg, rgba(120,200,255,0.055) 1px, transparent 1px)",
          backgroundSize: "90px 90px",
          maskImage: "radial-gradient(ellipse 80% 60% at 50% 45%, #000 30%, transparent 78%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 60% at 50% 45%, #000 30%, transparent 78%)",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 76% 60% at 50% 46%, rgba(0,0,0,0) 40%, rgba(3,10,20,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};
