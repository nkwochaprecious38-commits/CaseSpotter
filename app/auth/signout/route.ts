import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase/server";

export async function POST() {
  const db = await supabase();
  await db.auth.signOut();
  // Relative Location keeps the public host behind a reverse proxy.
  return new NextResponse(null, { status: 303, headers: { Location: "/login?ok=You%20have%20signed%20out." } });
}
