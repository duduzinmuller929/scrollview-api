export const PLAN_UNLIMITED = -1;

export const PLAN_SLUG = {
  free: "free",
  pro: "pro",
  premium: "premium",
} as const;

export type PlanSlug = (typeof PLAN_SLUG)[keyof typeof PLAN_SLUG];

export function isUnlimitedPlanQuota(value: number): boolean {
  return value === PLAN_UNLIMITED;
}
