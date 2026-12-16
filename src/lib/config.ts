export const BRAND = process.env.NEXT_PUBLIC_BRAND_NAME || "API CRM - LAS Media Agency";
export const COMPANY = process.env.NEXT_PUBLIC_COMPANY_NAME || "LAS Media Agency";
export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
export const GRAPH_VERSION = process.env.GRAPH_API_VERSION || "v26.0";
export const DEFAULT_COUNTRY_CODE = process.env.DEFAULT_COUNTRY_CODE || "91";

export function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}
