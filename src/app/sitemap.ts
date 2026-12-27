import type { MetadataRoute } from "next";
import { getFeaturedEntries } from "@/components/pull-requests/featured";
import { SITE_URL } from "@/constants/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/resume",
    ...getFeaturedEntries().map((entry) => `/pr/${entry.id}`),
  ];
  return paths.map((path) => ({ url: new URL(path, SITE_URL).href }));
}
