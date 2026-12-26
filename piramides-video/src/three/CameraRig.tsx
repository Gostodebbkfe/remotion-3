import { useThree } from "@react-three/fiber";
import type { V3 } from "./shading";

export type CamKey = {
  /** Segundos locais da cena. */
  t: number;
  pos: V3;
  look: V3;
  /** Corte: troca instantânea no instante `t` (em vez de interpolar). */
  cut?: boolean;
  /** Interpolação linear (usada para acompanhar objetos em movimento). */
  linear?: boolean;
};

const mix = (a: V3, b: V3, e: number): V3 => [
  a[0] + (b[0] - a[0]) * e,
  a[1] + (b[1] - a[1]) * e,
  a[2] + (b[2] - a[2]) * e,
];

export function sampleCam(keys: CamKey[], t: number): { pos: V3; look: V3 } {
  if (t <= keys[0].t) return { pos: keys[0].pos, look: keys[0].look };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t <= b.t) {
      if (b.cut) return t < b.t ? { pos: a.pos, look: a.look } : { pos: b.pos, look: b.look };
      const u = (t - a.t) / (b.t - a.t);
      const e = b.linear ? u : u * u * (3 - 2 * u);
      return { pos: mix(a.pos, b.pos, e), look: mix(a.look, b.look, e) };
    }
  }
  const last = keys[keys.length - 1];
  return { pos: last.pos, look: last.look };
}

/** Move a câmera do R3F conforme os quadros-chave da cena (determinístico por quadro). */
export function CameraRig({ keys, t }: { keys: CamKey[]; t: number }) {
  const camera = useThree((s) => s.camera);
  const { pos, look } = sampleCam(keys, t);
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
  return null;
}
