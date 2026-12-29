/** Sizes of the mini-me, in the units of its scene. The middle of the head is just below zero. */
const HEAD_CENTRE_Y = -0.34;
const MODEL_HEAD_HEIGHT = 0.87;
const HIP_SHARE = 0.42;

export const FEET_Y = -3.76;
export const HAIR_TOP_Y = 0.64;
export const CUT_Y = -2.11;
export const CHEST_Y = -1.12;
export const NECK_Y = -1.05;

export const MODEL_SCALE = (HEAD_CENTRE_Y - FEET_Y) / MODEL_HEAD_HEIGHT;
export const HIP_Y = FEET_Y + HIP_SHARE * MODEL_SCALE;

/** The model turns around its neck, which is a little behind its middle. */
export const NECK_Z = 0.03 * MODEL_SCALE;
