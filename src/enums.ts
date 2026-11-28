export const OutOfPageFormat = {
  TOP_ANCHOR: 0,
  BOTTOM_ANCHOR: 1,
  INTERSTITIAL: 2,
  REWARDED: 3,
  LEFT_SIDE_RAIL: 4,
  RIGHT_SIDE_RAIL: 5,
  GAME_MANUAL_INTERSTITIAL: 6,
  AD_INTENTS: 7,
} as const;

export const TrafficSource = {
  PURCHASED: 0,
  ORGANIC: 1,
} as const;

export const TagForAgeTreatment = {
  UNSPECIFIED: 0,
  CHILD: 1,
  TEEN: 2,
} as const;

export const enums = { OutOfPageFormat, TrafficSource, TagForAgeTreatment };
