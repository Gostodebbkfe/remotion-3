/**
 * Configuração do Remotion.
 * Nota: ao usar as APIs do Node (render programático), o config não vale; passe as opções na API.
 * Three.js precisa de um renderizador GL funcional no Chrome headless (ANGLE). Neste sandbox
 * usamos SwiftShader (software) — ver README.
 */
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
Config.setChromiumOpenGlRenderer("angle");
