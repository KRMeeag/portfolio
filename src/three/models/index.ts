import type { awardModels, boxObjects, outfits, props } from '@/lib/content/options';

export type OutfitName = (typeof outfits)[number];
export type PropName = (typeof props)[number];
export type AwardModelName = (typeof awardModels)[number];
type ShelfModelName = (typeof boxObjects)[number] | 'box' | 'question' | 'barrier' | 'cone';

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

/** The boxes of the project shelf, and what is in and around them. */
export const shelfModels: Record<ShelfModelName, string> = {
  box: new URL('./shelf/box.glb', import.meta.url).href,
  glasses: new URL('./shelf/glasses.glb', import.meta.url).href,
  'ballot-box': new URL('./shelf/ballot-box.glb', import.meta.url).href,
  receipt: new URL('./shelf/receipt.glb', import.meta.url).href,
  question: new URL('./shelf/question.glb', import.meta.url).href,
  barrier: new URL('./shelf/barrier.glb', import.meta.url).href,
  cone: new URL('./shelf/cone.glb', import.meta.url).href,
};

/** A blank coin. The logo is pressed into it in the browser, so a new skill only needs a drawing. */
export const coinModel = new URL('./skills/coin.glb', import.meta.url).href;

/** The tower of roles. */
export const careerModels = {
  block: new URL('./career/block.glb', import.meta.url).href,
  'next-block': new URL('./career/next-block.glb', import.meta.url).href,
  crane: new URL('./career/crane.glb', import.meta.url).href,
  plinth: new URL('./career/plinth.glb', import.meta.url).href,
  cone: shelfModels.cone,
};

export const awardModelFiles: Record<AwardModelName, string> = {
  trophy: propModels.trophy,
  medal: new URL('./awards/medal.glb', import.meta.url).href,
  rosette: new URL('./awards/rosette.glb', import.meta.url).href,
  cap: new URL('./awards/cap.glb', import.meta.url).href,
  star: new URL('./awards/star.glb', import.meta.url).href,
};
export const pedestalModel = new URL('./awards/pedestal.glb', import.meta.url).href;

/** What floats around the mini-me in the contact section, and what it holds. */
export const contactModels = {
  envelope: new URL('./contact/envelope.glb', import.meta.url).href,
  phone: new URL('./contact/phone.glb', import.meta.url).href,
  laptop: new URL('./contact/laptop.glb', import.meta.url).href,
};
