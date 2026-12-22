import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { planForAmount } from "@/lib/plans";

function verify(payload: string, header: string, secret: string) {
  const parts = header.split(",").map((p) => p.split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  if (!t || Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex"));
  return parts.some(([k, v]) => k === "v1" && v.length === expected.length && timingSafeEqual(Buffer.from(v), expected));
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret || !key) return new Response("Billing is not configured", { status: 503 });
  const payload = await req.text();
  if (!verify(payload, req.headers.get("stripe-signature") ?? "", secret)) return new Response("Bad signature", { status: 400 });

  const event = JSON.parse(payload);
  const obj = event.data.object;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false } });
  let error = null;

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    // client_reference_id is the CaseSpotter user id appended to the payment link.
    const plan = planForAmount(obj.amount_subtotal);
    if (obj.payment_status === "paid" && obj.client_reference_id && plan) {
      ({ error } = await db.from("cs_subscriptions").upsert({
        user_id: obj.client_reference_id, plan: plan.id, status: "active",
        stripe_customer_id: obj.customer, stripe_subscription_id: obj.subscription,
        updated_at: new Date().toISOString(),
      }));
    }
  } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    ({ error } = await db.from("cs_subscriptions")
      .update({ status: event.type.endsWith("deleted") ? "canceled" : obj.status, updated_at: new Date().toISOString() })
      .eq("stripe_subscription_id", obj.id));
  }
  // A non-2xx response makes Stripe retry.
  return error ? new Response("Database error", { status: 500 }) : new Response("ok");
}
