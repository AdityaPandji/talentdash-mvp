import Link from "next/link";

export function Pagination({
  page,
  totalPages,
  params,
  basePath = "/salaries"
}: {
  page: number;
  totalPages: number;
  params: Record<string, string | undefined>;
  basePath?: string;
}) {
  function href(nextPage: number) {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) next.set(key, value);
    });
    next.set("page", String(nextPage));
    return `${basePath}?${next.toString()}`;
  }

  return (
    <div className="flex items-center justify-between border-t border-neutral-200 bg-white px-4 py-3 text-sm">
      <p className="text-neutral-500">
        Page {page} of {totalPages}
      </p>
      <div className="flex gap-2">
        <Link
          aria-disabled={page <= 1}
          className={`border px-3 py-2 ${page <= 1 ? "pointer-events-none border-neutral-200 text-neutral-300" : "border-neutral-300 text-neutral-700 hover:bg-neutral-100"}`}
          href={href(Math.max(page - 1, 1))}
        >
          Previous
        </Link>
        <Link
          aria-disabled={page >= totalPages}
          className={`border px-3 py-2 ${page >= totalPages ? "pointer-events-none border-neutral-200 text-neutral-300" : "border-neutral-300 text-neutral-700 hover:bg-neutral-100"}`}
          href={href(Math.min(page + 1, totalPages))}
        >
          Next
        </Link>
      </div>
    </div>
  );
}
