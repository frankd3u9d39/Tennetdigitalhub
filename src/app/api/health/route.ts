import { NextResponse } from "next/server";
import { pool } from "@/lib/pg";

// Lightweight health check. A daily Vercel cron hits this so the Supabase free-tier database never pauses from
// inactivity (the `select 1` is a real database request, which resets Supabase's 7-day idle timer). Also handy for
// uptime monitors. No auth, no caching, trivial cost.
export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "no-store, max-age=0" };
  try {
    await pool.query("select 1");
    return NextResponse.json({ ok: true, db: "up", ts: new Date().toISOString() }, { headers });
  } catch {
    return NextResponse.json({ ok: false, db: "down" }, { status: 503, headers });
  }
}
