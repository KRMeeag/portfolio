import type { outfits, props } from '@/lib/content/options';

export type OutfitName = (typeof outfits)[number];
export type PropName = (typeof props)[number];

/** Each address is written out so the bundler can find the file and give it a permanent name. */
export const figureModel = new URL('./figure/figure.glb', import.meta.url).href;

export const outfitModels: Record<OutfitName, string> = {
  jacket: new URL('./outfits/jacket.glb', import.meta.url).href,
  hoodie: new URL('./outfits/hoodie.glb', import.meta.url).href,
  cardigan: new URL('./outfits/cardigan.glb', import.meta.url).href,
  apron: new URL('./outfits/apron.glb', import.meta.url).href,
  sweater: new URL('./outfits/sweater.glb', import.meta.url).href,
  'zip-up': new URL('./outfits/zip-up.glb', import.meta.url).href,
  barong: new URL('./outfits/barong.glb', import.meta.url).href,
};

export const propModels: Record<PropName, string> = {
  code: new URL('./props/code.glb', import.meta.url).href,
  crt: new URL('./props/crt.glb', import.meta.url).href,
  keycap: new URL('./props/keycap.glb', import.meta.url).href,
  duck: new URL('./props/duck.glb', import.meta.url).href,
  loop: new URL('./props/loop.glb', import.meta.url).href,
  cloud: new URL('./props/cloud.glb', import.meta.url).href,
  rack: new URL('./props/rack.glb', import.meta.url).href,
  container: new URL('./props/container.glb', import.meta.url).href,
  spool: new URL('./props/spool.glb', import.meta.url).href,
  printer: new URL('./props/printer.glb', import.meta.url).href,
  calipers: new URL('./props/calipers.glb', import.meta.url).href,
  gluegun: new URL('./props/gluegun.glb', import.meta.url).href,
  iron: new URL('./props/iron.glb', import.meta.url).href,
  breadboard: new URL('./props/breadboard.glb', import.meta.url).href,
  board: new URL('./props/board.glb', import.meta.url).href,
  bulb: new URL('./props/bulb.glb', import.meta.url).href,
  trophy: new URL('./props/trophy.glb', import.meta.url).href,
  laptop: new URL('./props/laptop.glb', import.meta.url).href,
  pizza: new URL('./props/pizza.glb', import.meta.url).href,
  can: new URL('./props/can.glb', import.meta.url).href,
  mug: new URL('./props/mug.glb', import.meta.url).href,
  volcano: new URL('./props/volcano.glb', import.meta.url).href,
  lomi: new URL('./props/lomi.glb', import.meta.url).href,
  fish: new URL('./props/fish.glb', import.meta.url).href,
};
