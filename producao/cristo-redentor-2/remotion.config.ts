import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Sem GPU no ambiente de render: GL por software (SwiftShader). Com GPU, troque por "angle".
Config.setChromiumOpenGlRenderer("swangle");
// Chromium usado: chrome-headless-shell empacotado em npm (@sparticuz/chromium), sem download em runtime.
Config.setChromeMode("headless-shell");
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
