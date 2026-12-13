// ============================================================
// SEO title + URL helpers
// ============================================================

export const SITE_URL = (process.env.NEXT_PUBLIC_BASE_URL || "https://dutydecoder.com").replace(/\/+$/, "");
export const BRAND = "DutyDecoder";

/** Google usually shows ~60 characters of a title before truncating. */
const MAX_TITLE_WITH_BRAND = 60;

/**
 * Build a Next.js metadata title that never ends up doubled or overly long.
 *
 * - Strips any brand suffix already baked into DB-generated titles
 *   ("... | DutyDecoder", "... | Duty Decoder").
 * - Appends " | DutyDecoder" only when the result still fits in ~60 chars.
 * - Returns `{ absolute }` so the root layout template is not applied twice.
 */
export function seoTitle(raw: string | null | undefined, fallback: string): { absolute: string } {
    const base = (raw || fallback)
        .replace(/\s*[|\-–—]\s*Duty\s?Decoder\s*$/i, "")
        .replace(/\s+/g, " ")
        .trim();

    const branded = `${base} | ${BRAND}`;
    return { absolute: branded.length <= MAX_TITLE_WITH_BRAND ? branded : base };
}

/** Absolute URL with the trailing slash the site uses (next.config trailingSlash: true). */
export function absoluteUrl(path: string): string {
    if (/^https?:\/\//i.test(path)) return path;
    let p = path.startsWith("/") ? path : `/${path}`;
    if (!p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p)) p += "/";
    return `${SITE_URL}${p}`;
}
