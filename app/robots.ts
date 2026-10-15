import type { MetadataRoute } from "next";
import { isDemo } from "@/lib/site-mode";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: isDemo() ? { userAgent: "*", disallow: "/" } : { userAgent: "*", allow: "/" },
  };
}
