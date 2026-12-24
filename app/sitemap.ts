// app/sitemap.ts: lists every page, built from the same catalog the site navigation uses.
import type { MetadataRoute } from "next";
import { LABS, LESSONS, MODULES, lessonHref } from "@/content/catalog";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

const PAGES = ["/", "/garage/", "/modules/", "/test-track/", "/toolkit/", "/toolkit/think-first/", "/toolkit/policy-decoder/", "/toolkit/citation-builder/", "/toolkit/prompt-cards/", "/road-test/", "/the-drive/", "/license/", "/electives/", "/electives/ai-and-your-future-career/", "/electives/creating-with-ai/", "/educators/", "/glossary/", "/about/", "/judges/", "/references/", "/accessibility/"];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...PAGES, ...MODULES.map((m) => `/modules/${m.slug}/`), ...LESSONS.map((l) => lessonHref(l.id)), ...LABS.map((l) => `/test-track/${l.id}/`)];
  return [...new Set(paths)].map((p) => ({ url: `${SITE.url}${p}` }));
}
