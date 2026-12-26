import { Config } from "@remotion/cli/config";

// Três.js precisa de WebGL: "angle" usa a GPU; sem GPU, "swangle" (SwiftShader por software).
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// Caminho opcional de um Chromium/Chrome headless (ex.: ambientes sem download do Remotion).
Config.setBrowserExecutable(process.env.REMOTION_BROWSER || null);
