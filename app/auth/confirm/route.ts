import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const db = await supabase();
  const code = q.get("code");
  const ok = code ? !(await db.auth.exchangeCodeForSession(code)).error : false;
  const next = q.get("next") === "/reset-password" ? "/reset-password" : "/app";
  const to = ok ? next : "/login?error=That%20link%20is%20invalid%20or%20expired.";
  return new NextResponse(null, { status: 303, headers: { Location: to } });
}
