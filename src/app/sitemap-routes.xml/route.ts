import { getServerSupabase } from "@/lib/supabase/server";
import { isRouteQualityGated } from "@/lib/seo/quality-gate";

export const dynamic = "force-dynamic";
export const revalidate = 86400;

export async function GET() {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://dutydecoder.com";
    const defaultDate = "2026-03-26T00:00:00Z";

    // Top verified high-value trade corridors as reliable fallback
    const CURATED_DEFAULT_SLUGS = [
        "graphics-card-from-cn-to-de",
        "medical-blood-pressure-monitors-from-tr-to-sa",
        "medical-endoscopic-cameras-from-vn-to-sg",
        "solar-panels-from-cn-to-gb",
        "lithium-batteries-from-cn-to-us",
        "electric-vehicles-from-cn-to-eu",
        "cotton-t-shirts-from-in-to-us",
        "leather-shoes-from-it-to-us",
        "automotive-parts-from-mx-to-us",
        "cnc-milling-from-jp-to-de",
    ];

    let routeUrls: Array<{ loc: string; lastmod: string }> = [];

    try {
        const supabase = getServerSupabase();
        // List every route that passes the SAME quality gate the page uses for
        // index/noindex. Previously this was capped at 300 rows and used a
        // different filter, so ~2,700 indexable pages were missing from the sitemap.
        const PAGE_SIZE = 1000;
        const MAX_URLS = 45000; // stay under the 50k-per-sitemap protocol limit

        for (let from = 0; from < MAX_URLS; from += PAGE_SIZE) {
            const { data: pages, error } = await supabase
                .from("landed_costs")
                .select("slug, created_at, guide_html, market_insight, semantic_h2_problem, semantic_h2_solution, faqs_json, needs_human_review")
                .not("slug", "is", null)
                .not("calculation_json", "is", null)
                .not("needs_human_review", "is", true)
                .order("created_at", { ascending: false })
                .range(from, from + PAGE_SIZE - 1);

            if (error || !pages || pages.length === 0) break;

            for (const p of pages) {
                // calculation_json is guaranteed non-null by the query filter above
                if (!isRouteQualityGated({ ...p, calculation_json: true })) continue;
                routeUrls.push({
                    loc: `${baseUrl}/calculate/${p.slug}/`,
                    lastmod: p.created_at ? new Date(p.created_at).toISOString() : defaultDate,
                });
            }

            if (pages.length < PAGE_SIZE) break;
        }
    } catch {
        // Fallback to curated default corridors if database query times out
    }

    if (routeUrls.length === 0) {
        routeUrls = CURATED_DEFAULT_SLUGS.map((slug) => ({
            loc: `${baseUrl}/calculate/${slug}/`,
            lastmod: defaultDate,
        }));
    }

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routeUrls
    .map(
        (r) => `  <url>
    <loc>${r.loc}</loc>
    <lastmod>${r.lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`
    )
    .join("\n")}
</urlset>`;

    return new Response(xml, {
        headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
        },
    });
}
