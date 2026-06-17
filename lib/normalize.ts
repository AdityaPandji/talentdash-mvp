export function toNormalizedCompanyName(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\b(inc|llc|ltd|limited|corp|corporation|pvt|private)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function slugify(value: string) {
  return toNormalizedCompanyName(value).replace(/\s+/g, "-");
}
