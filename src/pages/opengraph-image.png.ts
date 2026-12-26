import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { wordmark } from "@/lib/wordmark";

export const prerender = true;

const WIDTH = 1040;
const STRETCH = 1.4;

// Social crawlers need a raster image. The name is drawn from outlines and the
// text font is loaded at build time, so the card doesn't use system fonts.
export function GET(): Response {
  const line = (name: "first" | "last", y: number) => {
    const { d, width } = wordmark[name];
    const scale = WIDTH / width;
    const stretch = name === "first" ? 1.05 : STRETCH;
    return `<path d="${d}" transform="translate(80 ${y}) scale(${scale} ${scale * stretch})"/>`;
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="#060405"/>
    <g fill="#ee1c29">${line("first", 60)}${line("last", 284)}</g>
    <g font-family="Archivo" font-size="34" fill="#f5f1ed">
      <text x="80" y="564">Founding engineer at Inth, co-author of c15t</text>
      <text x="1120" y="564" text-anchor="end" fill="#b3aeac">kaylee.dev</text>
    </g>
  </svg>`;
  const png = new Resvg(svg, {
    font: {
      fontFiles: [resolve(process.cwd(), "src/assets/fonts/archivo-500.ttf")],
      defaultFontFamily: "Archivo",
      loadSystemFonts: false,
    },
  })
    .render()
    .asPng();

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
