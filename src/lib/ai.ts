import Anthropic from "@anthropic-ai/sdk";

/** Model is configurable from Vercel env (AI_MODEL); defaults to Claude Opus 5.5. */
export const AI_MODEL = process.env.AI_MODEL || "claude-opus-5-5";
export const aiConfigured = () => !!process.env.ANTHROPIC_API_KEY;

let client: Anthropic | null = null;
function getClient() {
  if (!client) client = new Anthropic(); // reads ANTHROPIC_API_KEY
  return client;
}

export type ChatTurn = { role: "customer" | "business"; text: string };

/**
 * Write one short WhatsApp reply for a business, from its own business info and the
 * recent conversation. Returns null when there is nothing safe to send.
 */
export async function aiReply(opts: {
  businessName: string;
  businessInfo: string;
  tone: string;
  handoffText: string;
  history: ChatTurn[];
}): Promise<string | null> {
  if (!aiConfigured()) return null;

  // Messages must alternate and start/end with the customer.
  const msgs: Array<{ role: "user" | "assistant"; content: string }> = [];
  for (const t of opts.history) {
    const role = t.role === "customer" ? "user" : "assistant";
    const last = msgs[msgs.length - 1];
    if (last && last.role === role) last.content += "\n" + t.text;
    else msgs.push({ role, content: t.text });
  }
  while (msgs.length && msgs[0].role !== "user") msgs.shift();
  if (!msgs.length || msgs[msgs.length - 1].role !== "user") return null;

  const handoff = opts.handoffText.trim() || "Thank you! Hamari team jaldi aapse contact karegi.";
  const system = [
    `You are the WhatsApp assistant for "${opts.businessName}". Reply to the customer's latest message.`,
    `Tone: ${opts.tone}. Reply in the same language and script the customer writes in (Hindi, Hinglish, Punjabi or English).`,
    "Keep it short: 1-4 sentences, plain text, WhatsApp style, at most one emoji.",
    "Use ONLY the business information below for prices, offers, timings, addresses and policies. Never invent them.",
    `If the answer isn't in the business information, or the customer wants a human, a refund, a complaint resolved or anything sensitive, reply exactly with: ${handoff}`,
    "Never ask for passwords, OTPs, card or bank details.",
    "",
    "<business_information>",
    opts.businessInfo.trim() || "(not provided)",
    "</business_information>",
  ].join("\n");

  try {
    const res = await getClient().beta.messages.create({
      model: AI_MODEL,
      max_tokens: 1024,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low" },
      system,
      messages: msgs,
    });
    if (res.stop_reason === "refusal") return handoff;
    const text = res.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return text ? text.slice(0, 1000) : null;
  } catch (e) {
    console.error("aiReply failed:", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return null;
  }
}
