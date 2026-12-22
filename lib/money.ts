// Deterministic valuation. All amounts are integer cents.
export function valuate(m: {
  class_size: number; damages_per_member_cents: number; win_probability_pct: number;
  fee_pct: number; estimated_costs_cents: number;
}) {
  const gross = m.class_size * Number(m.damages_per_member_cents);
  const expected = Math.round((gross * m.win_probability_pct) / 100);
  const fees = Math.round((expected * m.fee_pct) / 100);
  return { gross, expected, fees, net: fees - Number(m.estimated_costs_cents) };
}
export const usd = (cents: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);
