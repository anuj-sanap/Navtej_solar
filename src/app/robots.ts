import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/owner", "/api", "/login"],
    },
    sitemap: "https://navtejsolartech.com/sitemap.xml",
  };
}
