import {staticFile} from "remotion";

const FACES = `
@font-face{font-family:"GreatVibes";src:url("${staticFile("fonts/GreatVibes.woff2")}") format("woff2");font-weight:400;font-style:normal;font-display:block;}
@font-face{font-family:"Montserrat";src:url("${staticFile("fonts/Montserrat-Medium.woff2")}") format("woff2");font-weight:500;font-style:normal;font-display:block;}
@font-face{font-family:"Montserrat";src:url("${staticFile("fonts/Montserrat-Bold.woff2")}") format("woff2");font-weight:700;font-style:normal;font-display:block;}
@font-face{font-family:"Montserrat";src:url("${staticFile("fonts/Montserrat-ExtraBold.woff2")}") format("woff2");font-weight:800;font-style:normal;font-display:block;}
@font-face{font-family:"PlayfairDisplay";src:url("${staticFile("fonts/Playfair-MediumItalic.woff2")}") format("woff2");font-weight:500;font-style:italic;font-display:block;}
`;

let injected = false;

/** registra as fontes locais uma única vez (o ambiente de render não tem fontes de sistema) */
export const installFonts = (): void => {
  if (injected || typeof document === "undefined") {
    return;
  }
  const style = document.createElement("style");
  style.setAttribute("data-remotion-fonts", "natal");
  style.textContent = FACES;
  document.head.appendChild(style);
  injected = true;
};

export const FONT_LIST: {family: string; weight: string}[] = [
  {family: "GreatVibes", weight: "400"},
  {family: "Montserrat", weight: "500"},
  {family: "Montserrat", weight: "700"},
  {family: "Montserrat", weight: "800"},
  {family: "PlayfairDisplay", weight: "500"},
];
