import { asset } from "../utils/asset";

/** Cut-out car photos in /public/cars/cutout with their pixel sizes, so the browser reserves the right space before they load. */
const CUTOUTS = {
  baleno: [1175, 684],
  brezza: [1166, 682],
  city: [1168, 573],
  creta: [1101, 625],
  ertiga: [1230, 513],
  glanza: [1163, 533],
  i20: [1197, 656],
  "innova-crysta": [1216, 667],
  "nexon-ev": [1179, 739],
  nexon: [1172, 685],
  punch: [1034, 732],
  seltos: [1170, 732],
  swift: [1241, 800],
  thar: [872, 824],
  verna: [1235, 756],
  xuv700: [1168, 594],
} as const;

export type CutoutKey = keyof typeof CUTOUTS;

/** `src`, `width` and `height` for <Photo>: `<Photo {...cutout("creta")} alt="" sizes="…" />` */
export function cutout(key: CutoutKey) {
  const [width, height] = CUTOUTS[key];
  return { src: asset(`/cars/cutout/${key}.webp`), width, height };
}
