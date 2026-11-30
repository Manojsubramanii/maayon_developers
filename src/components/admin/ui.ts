export const field =
  "block w-full border border-border bg-ivory px-3.5 py-2.5 text-sm text-olive outline-none transition-colors placeholder:text-olive/45 focus:border-maroon";

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
