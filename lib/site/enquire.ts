"use server";
import { z } from "zod";
import { supabase } from "@/lib/supabase/server";

export type FormState = { ok?: string; error?: string };

export async function enquire(_: FormState, f: FormData): Promise<FormState> {
  const s = (k: string) => String(f.get(k) ?? "").trim();
  if (s("website")) return { ok: "Thank you." }; // honeypot
  const email = z.email().safeParse(s("email"));
  if (!email.success) return { error: "Enter a valid email address." };
  const kind = s("kind") === "newsletter" ? "newsletter" : "contact";
  const db = await supabase();
  const { data, error } = await db.rpc("cs_enquire", {
    p_kind: kind, p_name: s("name").slice(0, 160), p_email: email.data, p_firm: s("firm").slice(0, 160), p_message: s("message").slice(0, 4000),
  });
  if (error || !data) return { error: "We could not send that just now. Please try again later." };
  return { ok: kind === "newsletter" ? "You're on the list." : "Thank you. Your message was received." };
}
