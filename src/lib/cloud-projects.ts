import type { Project } from "@/data/projects";
import type { CloudProject } from "./admin-store";

export type { Project };

/** Turn a project added in the admin into the shape the site's pages expect. */
export function cloudToProject(c: CloudProject): Project {
  return {
    slug: c.slug,
    n: c.n,
    name: c.name,
    loc: c.loc,
    status: c.status,
    line: c.line,
    tagline: c.tagline,
    overview: c.overview,
    img: c.img,
    address: c.address || undefined,
    mapQuery: c.mapQuery || undefined,
    brochure: c.brochure || undefined,
    gallery: c.gallery,
    facts: [],
    nearby: [],
    features: [],
  } as unknown as Project;
}
