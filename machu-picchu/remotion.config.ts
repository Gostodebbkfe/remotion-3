/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Three.js precisa do ANGLE (GPU) para renderizar no Chrome headless.
Config.setChromiumOpenGlRenderer("angle");

// Chrome customizado quando o download padrão do Remotion está inacessível
// (ex.: ambiente sem saída para storage.googleapis.com). O binário é o
// Chromium 138 do pacote npm @sparticuz/chromium@138.0.2 extraído com suas
// libs AL2023 + SwiftShader ao lado do executável (scripts/fetch-browser.sh).
// Se o arquivo não existir, o Remotion baixa o Chrome Headless Shell padrão.
const BROWSER = process.env.REMOTION_BROWSER_EXECUTABLE ?? "/tmp/chrome138/out/chromium";
if (existsSync(BROWSER)) {
  Config.setBrowserExecutable(BROWSER);
}
