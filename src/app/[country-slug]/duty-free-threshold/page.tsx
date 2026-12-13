import { COUNTRY_BY_SLUG, ALL_COUNTRY_SLUGS } from "@/lib/countries";
import { getServerSupabase } from "@/lib/supabase/server";
import { CountrySupportPage } from "@/components/CountrySupportPage";
import type { Metadata } from "next";
import { seoTitle } from "@/lib/seo/title";

export async function generateStaticParams() {
    return ALL_COUNTRY_SLUGS.map(slug => ({ "country-slug": slug }));
}

export async function generateMetadata({ params }: any): Promise<Metadata> {
    const { "country-slug": slug } = await params;
    const country = COUNTRY_BY_SLUG[slug];
    if (!country) return {};

    const supabase = getServerSupabase();
    const { data } = await supabase.from("country_hubs").select("threshold_page").eq("country_slug", slug).maybeSingle();
    const pageData = data?.threshold_page as any;

    const title = pageData?.title || `${country.name} duty free threshold`;
    const description = pageData?.meta_description || `Comprehensive duty free threshold guide for ${country.name}.`;

    return {
        title: seoTitle(title, title),
        description,
        alternates: { canonical: `/${slug}/duty-free-threshold/` },
        openGraph: {
            title,
            description,
            url: `/${slug}/duty-free-threshold/`,
            type: "article",
        }
    };
}

export default async function Page({ params }: any) {
    const { "country-slug": slug } = await params;
    const { data } = await getServerSupabase().from("country_hubs").select("threshold_page").eq("country_slug", slug).maybeSingle();
    return <CountrySupportPage slug={slug} pageType="threshold_page" data={data?.threshold_page} />;
}
