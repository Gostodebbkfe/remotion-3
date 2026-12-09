// Machu Picchu — contrato de geometria do mundo (1 u3d = 1 m). x = leste, z = sul, y = cima.
// y = 0 no platô do sítio (2.430 m reais); rio Urubamba a RIVER_Y (cânion de ~450 m).
// Crista N–S entre Huayna Picchu (norte) e a montanha Machu Picchu (sul).

export const RIVER_Y = -450;

/** Picos que enquadraram a crista (centro x/z, altura sobre o platô, raio da base). */
export const HUAYNA = { x: 0, z: -260, y: 260, r: 130 };
export const MACHU_MTN = { x: 0, z: 420, y: 620, r: 210 };

/** Setor urbano (muros externos) e praça central N–S. */
export const CITY = { x0: -90, x1: 90, z0: -110, z1: 70 };
export const PLAZA = { x0: -18, x1: 18, z0: -90, z1: 40 };

/** Marcos do setor urbano [x, z]. */
export const INTIHUATANA: [number, number] = [-45, -95];
export const TEMPLE_SUN: [number, number] = [45, -70];
export const ROYAL: [number, number] = [25, -55];

/** Pedreira de granito na encosta leste (centro [x, z] e raio). */
export const QUARRY: [number, number] = [95, -25];
export const QUARRY_R = 35;

/** Terraços agrícolas: sul (abaixo da cidade) e norte (encosta do Huayna). */
export const TERRACES_S = { z0: 70, z1: 230, n: 7 };
export const TERRACES_N = { z0: -230, z1: -110, n: 5 };

/** Nascente na encosta norte da montanha Machu e canal que desce ao setor urbano. */
export const SPRING: [number, number, number] = [-10, 80, 260];
export const CANAL_X = -20;
/** Escadaria das 16 fontes: desce de z0 (alto) a z1 (baixo) em x = FOUNTAINS.x. */
export const FOUNTAINS = { x: -25, z0: 50, z1: -70, n: 16 };

/** Alturas típicas. */
export const WALL_H = 6;
export const ROOF_H = 3.4;
export const TERRACE_H = 2.6;
