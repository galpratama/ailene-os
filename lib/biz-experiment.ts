// Keep both identifiers for historical reports; Home A's components remain archived in the repo.
export const HOME_VARIANTS = ["a", "b"] as const;
export type HomeVariant = (typeof HOME_VARIANTS)[number];
export const CURRENT_HOME_VARIANT: HomeVariant = "b";

export const HOME_EXPERIMENT_ID = "biz_home_v2";

export const HOME_VARIANT_MAX_AGE = 60 * 60 * 24 * 90;
