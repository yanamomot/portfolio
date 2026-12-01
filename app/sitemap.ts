import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

const PATHS = ["/", "/work", "/work/factory-erp", "/about", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((p) => ({ url: `${siteUrl}${p === "/" ? "/" : p}` }));
}
