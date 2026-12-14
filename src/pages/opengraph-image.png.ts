import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { personConfig } from "@/lib/site-config";

export const prerender = true;

// Social crawlers need a raster image. Embed the portrait and load the same
// Nunito weights at build time so the card doesn't depend on system fonts.
export function GET(): Response {
  const assets = resolve(process.cwd(), "src/assets");
  const photo = readFileSync(resolve(assets, "kaylee.jpg")).toString("base64");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <clipPath id="portrait"><rect x="109" y="171" width="228" height="228" rx="34"/></clipPath>
    </defs>
    <rect width="1200" height="630" fill="#fcfbfe"/>
    <image x="109" y="171" width="228" height="228" clip-path="url(#portrait)" xlink:href="data:image/jpeg;base64,${photo}"/>
    <g font-family="Nunito" fill="#18151e">
      <text x="394" y="244" font-size="84" font-weight="700" letter-spacing="-3">${personConfig.name}</text>
      <text x="398" y="318" font-size="44" fill="#605d6a">Founding engineer at <tspan fill="#18151e" font-weight="700">Inth</tspan></text>
      <text x="398" y="378" font-size="44" fill="#605d6a">Co-author of <tspan fill="#18151e" font-weight="700">c15t</tspan></text>
      <text x="109" y="544" font-size="32" font-weight="700" fill="#6738da">kaylee.dev</text>
    </g>
  </svg>`;
  const png = new Resvg(svg, {
    font: {
      fontFiles: [
        resolve(assets, "fonts/nunito-400.ttf"),
        resolve(assets, "fonts/nunito-700.ttf"),
      ],
      defaultFontFamily: "Nunito",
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
