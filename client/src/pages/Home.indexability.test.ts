import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../..");
const html = readFileSync(resolve(root, "client/index.html"), "utf8");
const home = readFileSync(resolve(root, "client/src/pages/Home.tsx"), "utf8");
const notFound = readFileSync(resolve(root, "client/src/pages/NotFound.tsx"), "utf8");
const errorBoundary = readFileSync(resolve(root, "client/src/components/ErrorBoundary.tsx"), "utf8");
const robots = readFileSync(resolve(root, "client/public/robots.txt"), "utf8");
const sitemap = readFileSync(resolve(root, "client/public/sitemap.xml"), "utf8");

describe("indexabilité de la landing", () => {
  it("expose le contenu essentiel avant le rendu JavaScript", () => {
    expect(html).toContain('<main id="seo-fallback">');
    expect(html).toContain("Votre ligne. Vos règles.");
    expect(html).toContain("NIP-17, NIP-44 v2 et NIP-59");
  });

  it("conserve des directives d’exploration et une URL canonique cohérentes", () => {
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    expect(canonical).toBe("https://mateorey22.github.io/threnyx-landing/");
    expect(html).toContain('name="robots" content="index, follow');
    expect(html).not.toMatch(/name="robots" content="[^"\n]*noindex/i);
    expect(html).not.toContain("maximum-scale=1");
    expect(html).not.toContain("umami");
    expect(html).not.toContain("%VITE_ANALYTICS_");
    expect(html).not.toContain('rel="preconnect" href="https://files.manuscdn.com"');
    expect(html).toContain('property="og:image:alt"');
    expect(html).toContain("notifications quand l’application est fermée");
    expect(robots).toContain("User-agent: Googlebot\nAllow: /");
    expect(robots).toContain(`Sitemap: ${canonical}sitemap.xml`);
    expect(sitemap).toContain(`<loc>${canonical}</loc>`);
    expect(sitemap).toContain("<lastmod>2026-12-28</lastmod>");
  });

  it("publie un JSON-LD valide et strictement aligné avec le contenu visible", () => {
    const ldRaw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    expect(ldRaw).toBeTruthy();
    const graph = JSON.parse(ldRaw!)["@graph"] as Array<Record<string, any>>;
    const app = graph.find(item => item["@type"] === "WebApplication");
    const faq = graph.find(item => item["@type"] === "FAQPage");
    expect(app?.isAccessibleForFree).toBe(true);
    expect(app?.offers?.price).toBe("0");
    expect(Array.isArray(faq?.mainEntity)).toBe(true);
    expect(faq!.mainEntity.length).toBe(6);

    const fallback = html.match(/<main id="seo-fallback">([\s\S]*?)<\/main>/)?.[1] || "";
    for (const entry of faq!.mainEntity) {
      expect(fallback).toContain(entry.name);
      expect(fallback).toContain(entry.acceptedAnswer.text);
      expect(home).toContain(entry.name);
      expect(home).toContain(entry.acceptedAnswer.text);
    }
  });

  it("garantit la visibilité sans opacité nulle et des liens externes sûrs", () => {
    expect(home).toContain('<MotionConfig reducedMotion="user">');
    expect(home).toContain('className="skip-link"');
    expect(home).not.toMatch(/opacity:\s*0/);
    for (const source of [home, notFound, errorBoundary]) {
      const blankTags = source.match(/<a\b[^>]*target="_blank"[^>]*>/g) || [];
      expect(blankTags.length).toBeGreaterThan(0);
      for (const tag of blankTags) {
        expect(tag).toMatch(/rel="noopener noreferrer"/);
      }
    }
  });
});
