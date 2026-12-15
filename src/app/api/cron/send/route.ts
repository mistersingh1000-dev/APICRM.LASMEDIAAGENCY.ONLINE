import { NextResponse } from "next/server";
import { drainQueue } from "@/lib/sender";

export const maxDuration = 300;

/** Called by Vercel Cron or an external cron (e.g. cron-job.org) every minute. */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  const qs = new URL(req.url).searchParams.get("secret");
  if (!secret || (auth !== `Bearer ${secret}` && qs !== secret)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sent = await drainQueue(270_000);
  return NextResponse.json({ ok: true, processed: sent });
}
