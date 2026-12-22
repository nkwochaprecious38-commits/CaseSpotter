"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabase, requireUser } from "./supabase/server";
import { aiConfigured, analyze, chat } from "./gemini";
import { PRACTICE_AREAS, STAGES } from "./areas";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = (path: string, msg: string, kind: "error" | "ok" = "error"): never =>
  redirect(`${path}?${kind}=${encodeURIComponent(msg)}`);
const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export async function signUp(f: FormData) {
  const email = str(f, "email"), password = String(f.get("password") ?? "");
  if (password.length < 8) back("/signup", "Use a password of at least 8 characters.");
  const db = await supabase();
  const { data, error } = await db.auth.signUp({
    email, password,
    options: { data: { full_name: str(f, "full_name") }, emailRedirectTo: `${site()}/auth/confirm` },
  });
  if (error) back("/signup", error.message);
  if (!data.session) back("/login", "Check your email to confirm your account.", "ok");
  redirect("/app");
}

export async function signIn(f: FormData) {
  const db = await supabase();
  const { error } = await db.auth.signInWithPassword({ email: str(f, "email"), password: String(f.get("password") ?? "") });
  if (error) back("/login", error.message);
  redirect("/app");
}

export async function requestReset(f: FormData) {
  const db = await supabase();
  await db.auth.resetPasswordForEmail(str(f, "email"), { redirectTo: `${site()}/auth/confirm?next=/reset-password` });
  back("/forgot-password", "If that address has an account, a reset link is on its way.", "ok");
}

export async function updatePassword(f: FormData) {
  const password = String(f.get("password") ?? "");
  if (password.length < 8) back("/reset-password", "Use a password of at least 8 characters.");
  const { db } = await requireUser();
  const { error } = await db.auth.updateUser({ password });
  if (error) back("/reset-password", error.message);
  back("/app/settings", "Password updated.", "ok");
}

export async function saveProfile(f: FormData) {
  const { db, user } = await requireUser();
  const { error } = await db.from("cs_profiles").upsert({ id: user.id, full_name: str(f, "full_name"), firm_name: str(f, "firm_name") });
  if (error) back("/app/settings", "Could not save your profile.");
  back("/app/settings", "Profile saved.", "ok");
}

export async function createMatter(f: FormData) {
  const { db } = await requireUser();
  const area = z.enum(PRACTICE_AREAS).safeParse(str(f, "practice_area"));
  const title = str(f, "title");
  if (!area.success || !title) back("/app/discover", "A title and practice area are required.");
  const { data, error } = await db.from("cs_matters")
    .insert({ title, practice_area: area.data, defendant: str(f, "defendant"), summary: str(f, "summary") })
    .select("id").single();
  if (error) back("/app/discover", "Could not create the matter.");
  redirect(`/app/matters/${data!.id}`);
}

export async function analyzeSource(f: FormData) {
  const { db } = await requireUser();
  const area = z.enum(PRACTICE_AREAS).safeParse(str(f, "practice_area"));
  const source = str(f, "source");
  if (!area.success || source.length < 100 || source.length > 40_000)
    back("/app/discover", "Paste between 100 and 40,000 characters of source material.");
  if (!aiConfigured()) back("/app/discover", "AI analysis is not configured on this server yet.");
  const { data: allowed, error: quota } = await db.rpc("cs_consume_ai", { p_kind: "analysis" });
  if (quota) back("/app/discover", "Could not check your usage allowance.");
  if (!allowed) back("/app/billing", "You have used this month's analyses. Upgrade to continue.");
  let result;
  try { result = await analyze(area.data!, source); }
  catch { back("/app/discover", "The analysis failed. Please try again."); }
  const { data, error } = await db.from("cs_matters")
    .insert({ title: result!.title, practice_area: area.data, defendant: result!.defendant, summary: result!.summary, analysis: result })
    .select("id").single();
  if (error) back("/app/discover", "The analysis could not be saved.");
  redirect(`/app/matters/${data!.id}`);
}

const Valuation = z.object({
  stage: z.enum(STAGES),
  class_size: z.coerce.number().int().min(0).max(100_000_000),
  damages_per_member: z.coerce.number().min(0).max(10_000_000),
  win_probability_pct: z.coerce.number().int().min(0).max(100),
  fee_pct: z.coerce.number().int().min(0).max(100),
  estimated_costs: z.coerce.number().min(0).max(1_000_000_000),
});

export async function updateMatter(f: FormData) {
  const { db } = await requireUser();
  const id = z.uuid().parse(str(f, "id"));
  const v = Valuation.safeParse(Object.fromEntries(f));
  if (!v.success) back(`/app/matters/${id}`, "Check the valuation figures.");
  const { damages_per_member, estimated_costs, ...rest } = v.data!;
  const { error } = await db.from("cs_matters").update({
    ...rest,
    damages_per_member_cents: Math.round(damages_per_member * 100),
    estimated_costs_cents: Math.round(estimated_costs * 100),
    intake_open: f.get("intake_open") === "on",
  }).eq("id", id);
  if (error) back(`/app/matters/${id}`, "Could not save changes.");
  back(`/app/matters/${id}`, "Saved.", "ok");
}

export async function deleteMatter(f: FormData) {
  const { db } = await requireUser();
  const { error } = await db.from("cs_matters").delete().eq("id", z.uuid().parse(str(f, "id")));
  if (error) back("/app", "Could not delete the matter.");
  redirect("/app");
}

export async function setPlaintiffStatus(f: FormData) {
  const { db } = await requireUser();
  const status = z.enum(["new", "qualified", "rejected", "retained"]).parse(str(f, "status"));
  await db.from("cs_plaintiffs").update({ status }).eq("id", z.uuid().parse(str(f, "id")));
  revalidatePath("/app/matters/[id]", "page");
}

export async function askAssistant(f: FormData) {
  const { db } = await requireUser();
  const id = z.uuid().parse(str(f, "id"));
  const path = `/app/matters/${id}`;
  const question = str(f, "question").slice(0, 4000);
  if (!question) back(path, "Type a question first.");
  if (!aiConfigured()) back(path, "The AI assistant is not configured on this server yet.");
  const { data: matter } = await db.from("cs_matters").select("title,practice_area,defendant,summary,analysis,stage").eq("id", id).single();
  if (!matter) back("/app", "Matter not found.");
  const { data: allowed } = await db.rpc("cs_consume_ai", { p_kind: "chat" });
  if (!allowed) back("/app/billing", "You have used this month's assistant messages. Upgrade to continue.");
  const { data: history } = await db.from("cs_messages").select("role,content").eq("matter_id", id).order("created_at", { ascending: false }).limit(10);
  let answer = "";
  try { answer = await chat(JSON.stringify(matter), [...(history ?? []).reverse(), { role: "user", content: question }]); }
  catch { back(path, "The assistant could not answer. Please try again."); }
  const { error } = await db.from("cs_messages").insert({ matter_id: id, role: "user", content: question });
  if (!error) await db.from("cs_messages").insert({ matter_id: id, role: "assistant", content: answer });
  revalidatePath(path);
}

export async function addParty(f: FormData) {
  const { db } = await requireUser();
  const { error } = await db.from("cs_parties").insert({ name: str(f, "name"), relationship: str(f, "relationship") });
  if (error) back("/app/conflicts", "Could not add that party.");
  revalidatePath("/app/conflicts");
}

export async function deleteParty(f: FormData) {
  const { db } = await requireUser();
  await db.from("cs_parties").delete().eq("id", z.uuid().parse(str(f, "id")));
  revalidatePath("/app/conflicts");
}

export async function submitIntake(f: FormData) {
  const token = z.uuid().parse(str(f, "token"));
  const email = z.email().safeParse(str(f, "email"));
  if (!email.success || !str(f, "full_name") || f.get("consent") !== "on")
    back(`/intake/${token}`, "Enter your name, a valid email and give consent.");
  const db = await supabase();
  const { data, error } = await db.rpc("cs_submit_intake", {
    p_token: token, p_name: str(f, "full_name"), p_email: email.data, p_statement: str(f, "statement").slice(0, 4000),
  });
  if (error || !data) back(`/intake/${token}`, "This form is not accepting submissions right now.");
  back(`/intake/${token}`, "Thank you. Your information was sent to the firm.", "ok");
}
