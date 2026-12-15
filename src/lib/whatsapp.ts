import { GRAPH_VERSION } from "./config";

const BASE = `${process.env.GRAPH_API_BASE || "https://graph.facebook.com"}/${GRAPH_VERSION}`;

export class GraphError extends Error {
  constructor(message: string, public code?: number) {
    super(message);
  }
}

async function graph<T>(path: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}/${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const err = json.error as { message?: string; error_user_msg?: string; code?: number } | undefined;
    throw new GraphError(err?.error_user_msg || err?.message || `Meta API error ${res.status}`, err?.code);
  }
  return json as T;
}

export type PhoneInfo = {
  id: string;
  display_phone_number?: string;
  verified_name?: string;
  quality_rating?: string;
};

export function getPhoneNumber(phoneNumberId: string, token: string) {
  return graph<PhoneInfo>(
    `${phoneNumberId}?fields=display_phone_number,verified_name,quality_rating`,
    token,
  );
}

export type MetaTemplate = {
  id: string;
  name: string;
  language: string;
  status: string;
  category: string;
  components: Array<{ type: string; format?: string; text?: string }>;
};

export async function listTemplates(wabaId: string, token: string): Promise<MetaTemplate[]> {
  const out: MetaTemplate[] = [];
  let path: string | null =
    `${wabaId}/message_templates?fields=id,name,language,status,category,components&limit=100`;
  while (path) {
    const page: { data: MetaTemplate[]; paging?: { next?: string } } = await graph(path, token);
    out.push(...page.data);
    path = page.paging?.next ? page.paging.next.replace(`${BASE}/`, "") : null;
    if (out.length > 1000) break;
  }
  return out;
}

export function createTemplate(
  wabaId: string,
  token: string,
  body: { name: string; language: string; category: string; components: unknown[] },
) {
  return graph<{ id: string; status: string; category: string }>(
    `${wabaId}/message_templates`,
    token,
    { method: "POST", body: JSON.stringify(body) },
  );
}

export function sendMessage(phoneNumberId: string, token: string, payload: Record<string, unknown>) {
  return graph<{ messages: Array<{ id: string }> }>(`${phoneNumberId}/messages`, token, {
    method: "POST",
    body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", ...payload }),
  });
}

/** Count {{1}}, {{2}} ... placeholders in a template body. */
export function countVars(text: string): number {
  const nums = [...text.matchAll(/\{\{\s*(\d+)\s*\}\}/g)].map((m) => Number(m[1]));
  return nums.length ? Math.max(...nums) : 0;
}

export function templateParts(components: MetaTemplate["components"]) {
  const body = components.find((c) => c.type === "BODY")?.text ?? "";
  const header = components.find((c) => c.type === "HEADER");
  return { body, headerFormat: header?.format ?? null, headerText: header?.text ?? "" };
}
