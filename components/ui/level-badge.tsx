import type { Level } from "@prisma/client";

const levelStyles: Record<Level, string> = {
  L3: "bg-slate-100 text-slate-800 ring-slate-200",
  SDE_I: "bg-slate-100 text-slate-800 ring-slate-200",
  L4: "bg-blue-100 text-blue-800 ring-blue-200",
  SDE_II: "bg-blue-100 text-blue-800 ring-blue-200",
  L5: "bg-indigo-100 text-indigo-800 ring-indigo-200",
  SDE_III: "bg-indigo-100 text-indigo-800 ring-indigo-200",
  L6: "bg-purple-100 text-purple-800 ring-purple-200",
  STAFF: "bg-purple-100 text-purple-800 ring-purple-200",
  PRINCIPAL: "bg-[#0f2747] text-white ring-[#0f2747]",
  IC4: "bg-blue-100 text-blue-800 ring-blue-200",
  IC5: "bg-indigo-100 text-indigo-800 ring-indigo-200"
};

export function LevelBadge({ level }: { level: Level }) {
  return (
    <span className={`inline-flex rounded px-2 py-1 text-xs font-semibold ring-1 ${levelStyles[level]}`}>
      {level.replace("_", " ")}
    </span>
  );
}
