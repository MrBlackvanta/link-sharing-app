import { SITE_URL } from "@/data";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/profile`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/preview`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/login`, changeFrequency: "yearly", priority: 0.3 },
    {
      url: `${SITE_URL}/create-account`,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
