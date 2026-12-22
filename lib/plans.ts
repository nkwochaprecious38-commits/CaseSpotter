// Limits must match public.cs_consume_ai in supabase/migrations.
export const PLANS = [
  { id: "starter", name: "Starter", price: 47, analyses: 25, messages: 200, linkEnv: "STRIPE_LINK_STARTER" },
  { id: "professional", name: "Professional", price: 57, analyses: 75, messages: 750, linkEnv: "STRIPE_LINK_PROFESSIONAL" },
  { id: "firm", name: "Firm", price: 97, analyses: 250, messages: 2500, linkEnv: "STRIPE_LINK_FIRM" },
] as const;
export const FREE = { id: "free", name: "Free", analyses: 3, messages: 20 } as const;
export type PlanId = (typeof PLANS)[number]["id"] | "free";

export function planForAmount(cents: number) {
  return PLANS.find((p) => p.price * 100 === cents);
}
