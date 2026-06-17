export function LevelDistribution({ values }: { values: Record<string, number> }) {
  const entries = Object.entries(values);
  const total = entries.reduce((sum, [, count]) => sum + count, 0);

  return (
    <div className="border border-neutral-200 bg-white p-4">
      <h2 className="text-base font-semibold text-neutral-950">Level distribution</h2>
      <div className="mt-4 space-y-3">
        {entries.map(([level, count]) => (
          <div key={level}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-medium text-neutral-700">{level.replace("_", " ")}</span>
              <span className="text-neutral-500">{count}</span>
            </div>
            <div className="h-2 bg-neutral-100">
              <div className="h-2 bg-neutral-950" style={{ width: `${Math.round((count / total) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
