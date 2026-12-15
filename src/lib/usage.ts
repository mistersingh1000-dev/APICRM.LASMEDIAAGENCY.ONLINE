import { sql } from "drizzle-orm";
import { db } from "@/db";

export async function getUsage(userId: string) {
  const [row] = (
    await db.execute<{ contacts: number; messages: number }>(sql`
      select
        (select count(*)::int from contacts where user_id = ${userId}) as contacts,
        (select count(*)::int from messages where user_id = ${userId} and direction = 'out'
           and created_at >= date_trunc('month', now())) as messages`)
  ).rows;
  return row;
}
