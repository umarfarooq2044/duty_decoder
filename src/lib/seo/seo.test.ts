import { describe, expect, it } from "vitest";
import { seoTitle, absoluteUrl } from "./title";
import { isRouteQualityGated } from "./quality-gate";

describe("seoTitle", () => {
    it("adds the brand when the title is short", () => {
        expect(seoTitle("Pakistan Import Tax Guide", "x")).toEqual({ absolute: "Pakistan Import Tax Guide | DutyDecoder" });
    });

    it("drops the brand instead of exceeding ~60 chars", () => {
        const long = "US Import Duty, Customs Tariff Rates & Duty Calculator Alternatives";
        expect(seoTitle(long, "x")).toEqual({ absolute: long });
    });

    it("never doubles a brand suffix already stored in the DB", () => {
        expect(seoTitle("US Import Guide 2026 | DutyDecoder", "x").absolute).toBe("US Import Guide 2026 | DutyDecoder");
        expect(seoTitle("Landed Cost | Duty Decoder", "x").absolute).toBe("Landed Cost | DutyDecoder");
    });

    it("uses the fallback when the DB title is missing", () => {
        expect(seoTitle(null, "Fallback Title").absolute).toBe("Fallback Title | DutyDecoder");
    });
});

describe("absoluteUrl", () => {
    it("adds the trailing slash the site canonicalises to", () => {
        expect(absoluteUrl("/united-states")).toBe("https://dutydecoder.com/united-states/");
        expect(absoluteUrl("/logo.png")).toBe("https://dutydecoder.com/logo.png");
    });
});

describe("isRouteQualityGated", () => {
    const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");
    const faqs = [{}, {}, {}];

    it("passes rich pages", () => {
        expect(isRouteQualityGated({ calculation_json: {}, guide_html: `<p>${words(260)}</p>`, faqs_json: faqs })).toBe(true);
    });

    it("fails thin, unreviewed or FAQ-less pages", () => {
        expect(isRouteQualityGated({ calculation_json: {}, guide_html: words(100), faqs_json: faqs })).toBe(false);
        expect(isRouteQualityGated({ calculation_json: {}, guide_html: words(300), faqs_json: [{}] })).toBe(false);
        expect(isRouteQualityGated({ needs_human_review: true, calculation_json: {}, guide_html: words(300), faqs_json: faqs })).toBe(false);
        expect(isRouteQualityGated({ guide_html: words(300), faqs_json: faqs })).toBe(false);
    });
});
