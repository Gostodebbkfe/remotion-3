import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Open Sans (licença OFL) servida localmente: o render não acessa o Google Fonts.
export const FONT = "Piramides Sans";

loadFont({ family: FONT, url: staticFile("fonts/OpenSans-Bold.ttf"), weight: "700" });
loadFont({ family: FONT, url: staticFile("fonts/OpenSans-ExtraBold.ttf"), weight: "800" });
