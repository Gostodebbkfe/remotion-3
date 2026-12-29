// Não há plano noturno no vídeo da internet: a função existe para manter a assinatura
// usada por Background/Lighting (fonte única de céu e luz) e devolve sempre zero.
export const nightAt = (_frame: number) => 0;
