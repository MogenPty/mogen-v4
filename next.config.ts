import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "media.base44.com",
        port: "",
      },
    ],
  },
  // Redirects are managed here in next.config.ts (single source of truth);
  // Next.js serves them natively. The database redirect layer was removed;
  // the redirect/404 tables remain in the schema for reference only.
  async redirects() {
    return [
      {
        source: "/blog/:path*",
        destination: "/articles/:path*",
        permanent: true,
      },
      // Legacy /news/* (old thin articles since removed) → the articles hub.
      {
        source: "/news/:path*",
        destination: "/articles/:path*",
        permanent: true,
      },
      {
        source: "/services/brand-identity",
        destination: "/services/business-documentation",
        permanent: true,
      },
      {
        source: "/services/seo-services",
        destination: "/services/seo",
        permanent: true,
      },
      {
        source: "/services/mobile-development",
        destination: "/services",
        permanent: false,
      },
      {
        // Legacy mobile app dev service page → web development.
        source: "/services/mobile-app-development/",
        destination: "/services",
        permanent: false,
      },
      // SEO remediation: legacy URLs with search impressions but no v4
      // equivalent page. Each target is the genuine successor surface —
      // never a blanket homepage redirect.
      {
        // Brits is a served area (no office page); the directory covers it.
        // Brits legacy sub-paths (e.g. /locations/brits/brand-identity) → directory.
        source: "/locations/brits/:path*",
        destination: "/locations/maboloka",
        permanent: true,
      },
      {
        source: "/services/web-design",
        destination: "/services/web-development",
        permanent: true,
      },
      {
        // Legacy blog article → articles hub.
        source: "/blog/the-future-of-web-development-in-south-africa",
        destination: "/articles",
        permanent: true,
      },
      {
        // Legacy work showcase → the v4 approach/success-stories surface.
        source: "/portfolio/:path*",
        destination: "/success-stories",
        permanent: false,
      },
      {
        // Legacy terms URL seen in search data.
        source: "/terms-conditions/:path*",
        destination: "/terms-of-service",
        permanent: true,
      },
    ];
  },
};

const withMDX = createMDX({
  options: {
    // Plugin names as strings: remark/rehype functions are not serializable
    // and Turbopack requires serializable MDX options (see Next.js MDX docs).
    // remark-frontmatter MUST come first: @next/mdx does not strip YAML
    // frontmatter by default, so without it the `---` fences render as
    // <hr/> rules and the key: value lines render as article text.
    // Metadata still comes from gray-matter in lib/articles/loader.ts.
    remarkPlugins: ["remark-frontmatter", "remark-gfm"],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
