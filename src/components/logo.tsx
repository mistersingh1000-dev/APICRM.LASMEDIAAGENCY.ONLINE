import { COMPANY } from "@/lib/config";

export function Logo({ size = "md", showCompany = true }: { size?: "sm" | "md" | "lg"; showCompany?: boolean }) {
  const box = size === "lg" ? "h-10 w-10 text-sm" : size === "sm" ? "h-7 w-7 text-[10px]" : "h-9 w-9 text-xs";
  const title = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`flex ${box} shrink-0 items-center justify-center rounded-xl bg-emerald-600 font-extrabold text-white`}>API</span>
      <span className="flex flex-col leading-tight">
        <span className={`${title} font-bold text-emerald-700`}>API CRM</span>
        {showCompany && <span className="text-[11px] font-medium text-slate-500">by {COMPANY}</span>}
      </span>
    </span>
  );
}
