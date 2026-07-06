import type { MetadataRoute } from "next";
import { getSeries } from "@/lib/episodes";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const { site_url } = getSeries();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site_url}/sitemap.xml`,
  };
}
