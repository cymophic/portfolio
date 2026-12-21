import { websiteURL, projects } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap() {
  const detailPages = projects
    .filter((p) => p.page && p.visible !== false)
    .map((p) => ({
      url: `${websiteURL}/projects/${p.slug}/`,
      lastModified: new Date(),
    }));

  return [
    { url: `${websiteURL}/`, lastModified: new Date() },
    { url: `${websiteURL}/projects/`, lastModified: new Date() },
    ...detailPages,
  ];
}
