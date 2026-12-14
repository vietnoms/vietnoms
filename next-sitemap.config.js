// Packaged drinks and placeholder items have thin pages that dilute the
// sitemap. They stay reachable on the menu; they just aren't submitted.
const THIN_MENU_SLUGS = [
  "bottled-water",
  "chi-forest",
  "coconut-water",
  "coke",
  "coke-zero",
  "hint-water",
  "pellegrino-ciao",
  "sparkling-limeade",
  "sprite",
  "unflavored-sparkling-water",
  "nc-mm-chicken-wings-coming-soon",
];

/** @type {import('next-sitemap').IConfig} */
module.exports = {
  // Always the canonical www host: vietnoms.com 308-redirects to www, and a
  // sitemap full of redirecting URLs wastes crawl budget. Deliberately not
  // read from NEXT_PUBLIC_SITE_URL, which may still hold the apex domain.
  siteUrl: "https://www.vietnoms.com",
  generateRobotsTxt: true,
  changefreq: "weekly",
  priority: 0.7,
  exclude: [
    "/order/confirmation",
    "/order/checkout",
    "/terms",
    "/privacy",
    "/feedback/*",
    "/unsubscribe/*",
    "/admin",
    "/admin/*",
    "/api/*",
    "/our-story", // noindex while in development
    "/llms.txt",
    ...THIN_MENU_SLUGS.map((slug) => `/menu/${slug}`),
  ],
  robotsTxtOptions: {
    policies: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/order/confirmation",
          "/order/checkout",
          "/feedback/",
          "/unsubscribe/",
          "/admin/",
        ],
      },
    ],
  },
  transform: async (config, path) => {
    // Custom priorities per route
    let priority = 0.7;
    let changefreq = "weekly";

    if (path === "/") {
      priority = 1.0;
      changefreq = "daily";
    } else if (path === "/menu") {
      priority = 0.9;
      changefreq = "daily";
    } else if (path.startsWith("/menu/")) {
      priority = 0.8;
      changefreq = "weekly";
    } else if (path === "/order") {
      priority = 0.8;
    } else if (path === "/catering") {
      priority = 0.8;
    } else if (path === "/specials") {
      priority = 0.8;
      changefreq = "daily";
    } else if (path === "/rewards") {
      priority = 0.8;
    } else if (path === "/faq") {
      priority = 0.6;
    } else if (path === "/careers") {
      priority = 0.4;
    } else if (path === "/blog") {
      priority = 0.8;
      changefreq = "daily";
    } else if (path.startsWith("/blog/")) {
      priority = 0.7;
      changefreq = "monthly";
    }

    return {
      loc: path,
      changefreq,
      priority,
      lastmod: new Date().toISOString(),
    };
  },
};
