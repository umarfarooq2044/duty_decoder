// ============================================================
// Programmatic Quality Gate for /calculate/[slug] pages
// ------------------------------------------------------------
// Single source of truth used by BOTH the page (index/noindex)
// and the XML sitemap, so the sitemap never lists noindex URLs
// and never leaves out indexable ones.
// ============================================================

export interface QualityGateRow {
    needs_human_review?: boolean | null;
    calculation_json?: unknown;
    guide_html?: string | null;
    market_insight?: string | null;
    semantic_h2_problem?: string | null;
    semantic_h2_solution?: string | null;
    faqs_json?: unknown;
}

const MIN_UNIQUE_WORDS = 250;
const MIN_FAQS = 3;

function countWords(text: string | null | undefined): number {
    if (!text) return 0;
    return text.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
}

export function isRouteQualityGated(data: QualityGateRow | null | undefined): boolean {
    if (!data) return false;
    if (data.needs_human_review) return false;

    // 1. Must have a valid computed breakdown
    if (!data.calculation_json) return false;

    // 2. Minimum unique explanatory content
    const totalWords =
        countWords(data.guide_html) +
        countWords(data.market_insight) +
        countWords(data.semantic_h2_problem) +
        countWords(data.semantic_h2_solution);
    if (totalWords < MIN_UNIQUE_WORDS) return false;

    // 3. At least 3 structured FAQs
    const faqs = Array.isArray(data.faqs_json) ? data.faqs_json : [];
    if (faqs.length < MIN_FAQS) return false;

    return true;
}
