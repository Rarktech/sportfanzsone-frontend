export const AD_TYPE_TOPICS_CARD = "topics_card";
export const AD_TYPE_SIDEBAR_RECTANGLE = "sidebar_rectangle";

// Homepage placements
export const AD_TYPE_HOMEPAGE_SMALL_RECTANGLE = "homepage-small-rectangle";
export const AD_TYPE_HOMEPAGE_LARGE_HORIZONTAL = "homepage-large-horizontal"; // hero ads
export const AD_TYPE_HERO_MOBILE = "hero-ads-mobile";

export type AdType =
  | typeof AD_TYPE_TOPICS_CARD
  | typeof AD_TYPE_SIDEBAR_RECTANGLE
  | typeof AD_TYPE_HOMEPAGE_SMALL_RECTANGLE
  | typeof AD_TYPE_HOMEPAGE_LARGE_HORIZONTAL
  | typeof AD_TYPE_HERO_DESKTOP
  | typeof AD_TYPE_HERO_MOBILE;


