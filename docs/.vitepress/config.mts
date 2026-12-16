import { cpSync, existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "vitepress";
import { GA_ID } from "./theme/analytics";
import videoData from "./videos.json";

const SITE_URL = "https://ngxviewbuilder.io";
const SITE_DESCRIPTION =
  "NGX View Builder is an open source (MIT), visual, drag-and-drop form and view builder for Angular. Design forms, dashboards, and data tables as JSON in a low-code builder, and render them natively with a full Angular runtime.";
// Served by the landing build that is deployed next to these docs (projects/landing/public/brand).
const OG_IMAGE = `${SITE_URL}/brand/og.png`;

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "NGX View Builder",
  alternateName: "Angular Form & View Builder",
  description: SITE_DESCRIPTION,
  url: SITE_URL,
  image: OG_IMAGE,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  license: "https://opensource.org/licenses/MIT",
  isAccessibleForFree: true,
  keywords:
    "open source Angular form builder, MIT, Angular form builder, Angular view builder, Angular dashboard builder, low-code Angular, drag-and-drop form builder, JSON schema forms",
  featureList: [
    "Drag-and-drop visual form and view builder for Angular",
    "48 elements: inputs, choices, data tables, charts, KPI cards, tabs, steppers",
    "No-code conditional logic, validation, and expression language",
    "Live REST/route data sources with dependent fields and server-side tables",
    "Native Angular runtime with a typed API service and 59 events",
  ],
  sameAs: [
    "https://github.com/ngxviewbuilder/ngx-view-builder",
    "https://www.linkedin.com/company/ngx-view-builder/",
    "https://www.youtube.com/@ngxviewbuilder",
  ],
  publisher: { "@type": "Organization", name: "Heyde Labs, MB", url: SITE_URL },
};

/** ISO 8601 duration for schema.org, 173 → "PT2M53S". */
const isoDuration = (seconds: number) => `PT${Math.floor(seconds / 60)}M${seconds % 60}S`;

/**
 * A video lesson as schema.org VideoObject. The chapters become Clips, which Google can
 * show as key moments. The thumbnail is the copy served from docs/public/videos.
 */
function videoObject(video: (typeof videoData.videos)[number]) {
  const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;
  return {
    "@type": "VideoObject",
    name: video.youtubeTitle,
    description: video.description,
    thumbnailUrl: [`${SITE_URL}/videos/${video.id}.webp`, `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`],
    uploadDate: video.uploadDate,
    duration: isoDuration(video.seconds),
    embedUrl: `https://www.youtube.com/embed/${video.id}`,
    url: watchUrl,
    inLanguage: "en",
    publisher: { "@type": "Organization", name: "Heyde Labs, MB", url: SITE_URL },
    hasPart: video.chapters.map((chapter, index) => ({
      "@type": "Clip",
      name: chapter.title,
      startOffset: chapter.at,
      endOffset: video.chapters[index + 1]?.at ?? video.seconds,
      url: `${watchUrl}&t=${chapter.at}s`,
    })),
  };
}

/** Section names for breadcrumbs, by the first path segment. */
const SECTIONS: Record<string, string> = {
  creators: "Guide for creators",
  developers: "Guide for developers",
  ai: "AI reference",
};

export default defineConfig({
  lang: "en-US",
  title: "NGX View Builder",
  // Pages get "<Page title> | NGX View Builder". There is no home page here: the site
  // root belongs to the product landing page, this site holds the documentation only.
  titleTemplate: ":title | NGX View Builder",
  description: SITE_DESCRIPTION,
  cleanUrls: true,
  lastUpdated: true,
  sitemap: {
    hostname: SITE_URL,
    // The root is the product landing page, deployed next to these docs on the same domain.
    transformItems: (items) => [{ url: "" }, ...items],
  },
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/brand-mark.svg" }],
    ["link", { rel: "apple-touch-icon", href: "/apple-touch-icon.png" }],
    ["meta", { name: "theme-color", content: "#1554ff" }],
    ["meta", { name: "google-site-verification", content: "Gu0m-v64N5w1PHAX9p0uPPm-epZSUrNr1v-IZqBGLdw" }],
    ["meta", { name: "keywords", content: "open source Angular form builder, MIT, Angular form builder, Angular view builder, Angular dashboard builder, drag-and-drop form builder, low-code Angular, JSON schema forms, visual view builder, Angular data table builder, Angular low-code builder" }],
    // Site-wide Open Graph. Per-page og:title / og:description / og:url and the
    // canonical link are added in transformPageData below so every page reflects
    // its own content instead of the home page's.
    ["meta", { property: "og:site_name", content: "NGX View Builder" }],
    ["meta", { property: "og:image", content: OG_IMAGE }],
    ["meta", { property: "og:image:width", content: "1200" }],
    ["meta", { property: "og:image:height", content: "630" }],
    ["meta", { property: "og:image:alt", content: "The NGX View Builder logo on a dotted canvas" }],
    ["meta", { property: "og:locale", content: "en_US" }],
    // Twitter card (per-page title/description added in transformPageData)
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:image", content: OG_IMAGE }],
    // Structured data so answer engines (Perplexity, Google AI Overviews, etc.)
    // can identify what this product is without parsing prose.
    ["script", { type: "application/ld+json" }, JSON.stringify(STRUCTURED_DATA)],
    // gtag.js bootstrap, loads on every page like any standard gtag.js setup
    // (loading the library alone sends nothing, sets no cookie). Consent
    // defaults to denied here; theme/analytics.ts flips it to granted (and
    // only then calls `config`, which is what actually starts sending
    // measurement requests) once the visitor accepts the cookie banner. See
    // theme/components/CookieConsent.vue.
    ["script", { async: "", src: `https://www.googletagmanager.com/gtag/js?id=${GA_ID}` }],
    [
      "script",
      {},
      `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});`,
    ],
  ],
  // Emit a correct canonical URL and per-page Open Graph / Twitter tags for
  // every page. Without this, all pages would share the home page's og:url and
  // have no canonical, which weakens indexing of the individual doc pages.
  // The 404 page is built outside transformPageData's reach; keep it out of the index here.
  // scripts/generate-llms.mjs writes one Markdown file per page; they are published beside the HTML.
  buildEnd(siteConfig) {
    const markdownPages = path.join(siteConfig.srcDir, ".vitepress", "markdown-pages");
    if (existsSync(markdownPages)) cpSync(markdownPages, siteConfig.outDir, { recursive: true });
  },
  transformHead({ pageData }) {
    if (pageData.isNotFound) return [["meta", { name: "robots", content: "noindex" }]];
  },
  transformPageData(pageData) {
    const rel = pageData.relativePath;

    let route: string;
    if (rel.endsWith("/index.md"))
      route = "/" + rel.slice(0, -"index.md".length); // e.g. "/developers/"
    else route = "/" + rel.replace(/\.md$/, ""); // e.g. "/developers/installation"

    const canonical = `${SITE_URL}${route}`;
    const title = `${pageData.title} | NGX View Builder`;
    const description = pageData.description || SITE_DESCRIPTION;

    pageData.frontmatter.head ??= [];

    // The 404 page must not be indexed or claim a canonical URL of its own.
    if (pageData.isNotFound || rel === "404.md") {
      pageData.frontmatter.head.push(["meta", { name: "robots", content: "noindex" }]);
      return;
    }

    // Each doc page is an article inside a section: Google shows the breadcrumb trail in
    // results instead of a bare URL, and answer engines learn how the pages relate.
    const section = route.split("/")[1];
    const crumbs = [{ name: "NGX View Builder", item: `${SITE_URL}/` }];
    if (SECTIONS[section]) crumbs.push({ name: SECTIONS[section], item: `${SITE_URL}/${section}/` });
    if (canonical !== crumbs[crumbs.length - 1].item) crumbs.push({ name: pageData.title, item: canonical });
    const pageStructuredData = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "TechArticle",
          headline: pageData.title,
          description,
          url: canonical,
          image: OG_IMAGE,
          inLanguage: "en",
          ...(pageData.lastUpdated ? { dateModified: new Date(pageData.lastUpdated).toISOString() } : {}),
          about: {
            "@type": "SoftwareApplication",
            name: "NGX View Builder",
            url: SITE_URL,
            applicationCategory: "DeveloperApplication",
            operatingSystem: "Web",
          },
          author: { "@type": "Organization", name: "Heyde Labs, MB", url: SITE_URL },
          publisher: { "@type": "Organization", name: "Heyde Labs, MB", url: SITE_URL },
        },
        // A lesson is described on the guide page it belongs to.
        ...videoData.videos.filter((video) => video.page === route).map(videoObject),
        {
          "@type": "BreadcrumbList",
          itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
        },
      ],
    };

    pageData.frontmatter.head.push(
      ["meta", { property: "og:type", content: "article" }],
      ["script", { type: "application/ld+json" }, JSON.stringify(pageStructuredData)],
      ["link", { rel: "canonical", href: canonical }],
      ["link", { rel: "alternate", type: "text/markdown", href: `${canonical}${route.endsWith("/") ? "index.md" : ".md"}` }],
      ["meta", { property: "og:url", content: canonical }],
      ["meta", { property: "og:title", content: title }],
      ["meta", { property: "og:description", content: description }],
      ["meta", { name: "twitter:title", content: title }],
      ["meta", { name: "twitter:description", content: description }],
    );
  },
  themeConfig: {
    // Full logotype in the navbar (name is part of the image, so no text title).
    // Vector, with its own version for the dark navbar.
    logo: { light: "/brand.svg", dark: "/brand-dark.svg", alt: "NGX View Builder" },
    siteTitle: false,
    nav: [
      { text: "Creators", link: "/creators/", activeMatch: "/creators/" },
      { text: "Developers", link: "/developers/", activeMatch: "/developers/" },
      // AI reference intentionally has no nav tab: the /ai/ pages stay published
      // for AI agents (see public/llms.txt), humans reach them via direct links.
      { text: "Demo", link: "/demo", activeMatch: "/demo" },
      {
        text: "Community",
        link: "https://github.com/ngxviewbuilder/ngx-view-builder",
      },
      // Log In hidden for the demo-preview launch; restore with the deployed
      // portal URL when the full product ships:
      // { text: 'Log In', link: 'https://portal.ngxviewbuilder.io/login' },
    ],
    sidebar: {
      "/creators/": [
        {
          text: "Start here",
          collapsed: false,
          items: [
            { text: "Introduction", link: "/creators/" },
            { text: "The builder workspace", link: "/creators/workspace" },
            { text: "Your first form", link: "/creators/first-form" },
          ],
        },
        {
          text: "Building views",
          collapsed: false,
          items: [
            { text: "Pages & navigation", link: "/creators/pages" },
            { text: "Layout & containers", link: "/creators/layout" },
            { text: "Common properties", link: "/creators/properties" },
            { text: "Form settings", link: "/creators/form-settings" },
          ],
        },
        {
          text: "Elements",
          collapsed: false,
          items: [
            { text: "Overview", link: "/creators/elements/" },
            { text: "Text & number inputs", link: "/creators/elements/inputs" },
            {
              text: "Date & time inputs",
              link: "/creators/elements/date-time",
            },
            { text: "Choice inputs", link: "/creators/elements/choices" },
            { text: "Buttons & actions", link: "/creators/elements/buttons" },
            { text: "Containers", link: "/creators/elements/containers" },
            { text: "Tables & lists", link: "/creators/elements/tables" },
            { text: "Content & media", link: "/creators/elements/content" },
            { text: "Feedback & status", link: "/creators/elements/feedback" },
            { text: "Special inputs", link: "/creators/elements/special" },
          ],
        },
        {
          text: "Logic & expressions",
          collapsed: false,
          items: [
            { text: "Expressions basics", link: "/creators/expressions" },
            { text: "Conditional logic", link: "/creators/conditional-logic" },
            { text: "Calculated values", link: "/creators/calculated-values" },
            { text: "Function reference", link: "/creators/functions" },
            { text: "Cheat sheet", link: "/creators/cheat-sheet" },
          ],
        },
        {
          text: "Data & behaviour",
          collapsed: false,
          items: [
            { text: "Validation", link: "/creators/validation" },
            { text: "Events & actions", link: "/creators/events-actions" },
            { text: "Data sources", link: "/creators/data-sources" },
            { text: "Variables", link: "/creators/variables" },
            { text: "Dynamic text & templates", link: "/creators/templates" },
            { text: "Translations", link: "/creators/translations" },
          ],
        },
        {
          text: "Finishing",
          collapsed: false,
          items: [
            { text: "Preview & testing", link: "/creators/preview" },
            { text: "JSON editor", link: "/creators/json-editor" },
            { text: "Logic map", link: "/creators/logic-map" },
            { text: "Field documentation", link: "/creators/documentation" },
            { text: "API", link: "/creators/api" },
          ],
        },
      ],
      "/ai/": [
        {
          text: "AI reference",
          collapsed: false,
          items: [
            { text: "Overview & index", link: "/ai/" },
            { text: "Live builder command API", link: "/ai/command-api" },
            { text: "Generation contract", link: "/ai/generation-contract" },
            { text: "Layout model", link: "/ai/layout-model" },
            { text: "JSON authoring rules", link: "/ai/json-authoring-rules" },
            {
              text: "Element selection map",
              link: "/ai/element-selection-map",
            },
            { text: "Logic & expressions", link: "/ai/logic-and-expressions" },
            { text: "Element rules & value shapes", link: "/ai/element-rules" },
            { text: "Properties reference", link: "/ai/properties-reference" },
            { text: "Common mistakes", link: "/ai/common-mistakes" },
            { text: "Good practices", link: "/ai/good-practices" },
            { text: "Verified examples", link: "/ai/examples" },
          ],
        },
      ],
      "/developers/": [
        {
          text: "Start here",
          collapsed: false,
          items: [
            { text: "Introduction", link: "/developers/" },
            { text: "Installation", link: "/developers/installation" },
            { text: "Architecture", link: "/developers/architecture" },
          ],
        },
        {
          text: "Integration",
          collapsed: false,
          items: [
            {
              text: "Embedding the builder",
              link: "/developers/builder-integration",
            },
            {
              text: "Rendering views (runtime)",
              link: "/developers/runtime-integration",
            },
            { text: "Headless validation", link: "/developers/validator" },
            { text: "E2E testing", link: "/developers/e2e-testing" },
            { text: "Structure JSON", link: "/developers/structure-json" },
            {
              text: "Schema versioning",
              link: "/developers/schema-versioning",
            },
            { text: "License (MIT)", link: "/developers/licensing" },
          ],
        },
        {
          text: "Standalone elements",
          collapsed: false,
          items: [
            { text: "Overview", link: "/developers/standalone-elements" },
            {
              text: "Examples",
              link: "/developers/standalone-elements-examples",
            },
          ],
        },
        {
          text: "Host API",
          collapsed: false,
          items: [
            { text: "API service reference", link: "/developers/api-service" },
            {
              text: "API by area",
              collapsed: true,
              items: [
                { text: "Structure & pages", link: "/developers/api/structure" },
                { text: "Values & data", link: "/developers/api/data" },
                { text: "Elements", link: "/developers/api/elements" },
                { text: "Validation", link: "/developers/api/validation" },
                { text: "Data sources & variables", link: "/developers/api/data-sources" },
                { text: "Language & theme", link: "/developers/api/language-theme" },
                { text: "Extensions", link: "/developers/api/extensions" },
                { text: "Builder, templates & tables", link: "/developers/api/builder" },
              ],
            },
            { text: "Events reference", link: "/developers/events" },
            { text: "AI command API", link: "/developers/ai-command-api" },
            { text: "AI tooling", link: "/developers/ai-tooling" },
            {
              text: "Runtime variables",
              link: "/developers/runtime-variables",
            },
            {
              text: "Data source integration",
              link: "/developers/data-sources",
            },
          ],
        },
        {
          text: "Extending",
          collapsed: false,
          items: [
            { text: "Extensions overview", link: "/developers/extensions" },
            { text: "Custom elements", link: "/developers/custom-elements" },
            {
              text: "Custom expression functions",
              link: "/developers/custom-functions",
            },
            {
              text: "Custom properties",
              link: "/developers/custom-properties",
            },
            {
              text: "Custom validator types",
              link: "/developers/custom-validators",
            },
            { text: "Custom SVG icons", link: "/developers/icons" },
          ],
        },
        {
          text: "Appearance",
          collapsed: false,
          items: [
            { text: "Theming & design tokens", link: "/developers/theming" },
            { text: "Custom CSS", link: "/developers/custom-css" },
            { text: "UI translations", link: "/developers/ui-translations" },
            { text: "Accessibility and languages", link: "/developers/accessibility" },
          ],
        },
        {
          text: "Plugins",
          collapsed: false,
          items: [
            { text: "Using plugins", link: "/developers/plugins" },
            {
              text: "Templates plugin reference",
              link: "/developers/plugin-templates",
            },
            { text: "Logic map plugin", link: "/developers/plugin-logic-map" },
            { text: "Documentation plugin", link: "/developers/plugin-docs" },
            { text: "OpenAPI plugin", link: "/developers/plugin-openapi" },
            {
              text: "Building a plugin",
              link: "/developers/plugin-development",
            },
          ],
        },
      ],
    },
    // GitHub is not listed here: the navbar shows it as GitHubStarBadge (theme/Layout.vue),
    // so the star count is visible too.
    socialLinks: [{ icon: "youtube", link: "https://www.youtube.com/@ngxviewbuilder", ariaLabel: "YouTube" }],
    search: { provider: "local" },
    outline: { level: [2, 3], label: "On this page" },
    docFooter: { prev: "Previous", next: "Next" },
    // Data be laiko: dokumentacijos puslapiui valanda nieko nereiškia, o
    // "7/28/26, 9:15 PM" atrodo kaip commit'o žyma, ne kaip atnaujinimo data.
    lastUpdated: { formatOptions: { dateStyle: "medium" } },
    footer: {
      message:
        'NGX View Builder is open source under the MIT license. Found a bug or have an idea? <a href="https://github.com/ngxviewbuilder/ngx-view-builder/issues" target="_blank" rel="noopener">Open an issue</a>. ' +
        '<a href="https://github.com/ngxviewbuilder/ngx-view-builder/releases" target="_blank" rel="noopener">Releases</a> · <a href="/developers/licensing">MIT license</a> · <a href="/privacy">Privacy</a> · <a href="mailto:info@heydelabs.com">info@heydelabs.com</a>',
      copyright: `© ${new Date().getFullYear()} Heyde Labs, MB · NGX View Builder`,
    },
  },
});
