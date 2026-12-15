import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT = "Hind Siliguri";

for (const weight of [400, 500, 600, 700]) {
  loadFont({
    family: FONT,
    url: staticFile(`fonts/HindSiliguri-${weight}-latin.woff2`),
    weight: String(weight),
  }).catch(() => undefined);
}
