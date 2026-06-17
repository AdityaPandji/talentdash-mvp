export function Stat({ label, value, helper }: { label: string; value: string; helper?: string }) {
  return (
    <div className="border border-neutral-200 bg-white p-4">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-neutral-950">{value}</p>
      {helper ? <p className="mt-1 text-sm text-neutral-500">{helper}</p> : null}
    </div>
  );
}
