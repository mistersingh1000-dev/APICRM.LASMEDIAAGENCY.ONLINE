import { NextResponse } from "next/server";
import { drainQueue } from "@/lib/sender";
import { runFollowups } from "@/lib/automation";

export const maxDuration = 300;

/** Called by Vercel Cron or an external cron (e.g. cron-job.org) every minute. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  const qs = new URL(req.url).searchParams.get("secret");
  if (!secret || (auth !== `Bearer ${secret}` && qs !== secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const followups = await runFollowups().catch((e) => { console.error("followups failed", e); return 0; });
  const sent = await drainQueue(240_000);
  return NextResponse.json({ ok: true, processed: sent, followups });
}
