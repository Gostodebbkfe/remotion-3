import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
// ANGLE/SwiftShader para Three.js em Chrome headless sem GPU dedicada.
Config.setChromiumOpenGlRenderer("swangle");
