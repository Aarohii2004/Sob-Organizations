import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

// Vercel sets VERCEL_PROJECT_PRODUCTION_URL during builds. Set SITE_URL to override it.
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const site = process.env.SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:4321");

export default defineConfig({ site, trailingSlash: "always", integrations: [sitemap({ filter: (page) => !page.endsWith("/organizations/") })] });
