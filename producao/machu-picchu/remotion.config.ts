import { Config } from "@remotion/cli/config";

Config.setRspack(true);
// PNG: o JPEG intermediário deixava ruído de compressão nas linhas finas (gradis, canais, fileiras de casas) que
// mudava a cada quadro e parecia "tremer" durante as câmeras em movimento. O custo (~0,15 s por quadro) compensa.
Config.setVideoImageFormat("png");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// Sem GPU no ambiente de render: GL por software (SwiftShader). Com GPU, troque por "angle".
Config.setChromiumOpenGlRenderer("swangle");
// Chromium usado: chrome-headless-shell empacotado em npm (@sparticuz/chromium), sem download em runtime.
Config.setChromeMode("headless-shell");
if (process.env.REMOTION_BROWSER) {
  Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
