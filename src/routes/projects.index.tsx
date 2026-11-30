import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type CSSProperties } from "react";
import facade from "@/assets/facade-detail.webp";
import residences from "@/assets/residences.webp";
import { CompactHero } from "@/components/site/CompactHero";
import { Reveal } from "@/components/site/Reveal";
import { PROJECTS } from "@/data/projects";
import { applyOverrides, useCloudProjects, useOverrides } from "@/lib/admin-store";
import { cloudToProject } from "@/lib/cloud-projects";

export const Route = createFileRoute("/projects/")({
  head: () => ({
    meta: [
      { title: "Projects — Maayon Developers | Homes & Plots in Trichy" },
      {
        name: "description",
        content:
          "Explore Kailash Avenue and Krishna Gardens — thoughtfully planned homes and residential plots by Maayon Developers in Trichy.",
      },
      { property: "og:title", content: "Projects — Maayon Developers" },
      { property: "og:description", content: "Spaces planned with purpose in Trichy, Tamil Nadu." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Projects,
});

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Projects() {
  const overrides = useOverrides();
  const added = useCloudProjects();
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const projects = useMemo(() => {
    const merged = applyOverrides([...PROJECTS, ...added.map(cloudToProject)], overrides);
    const cloudSlugs = new Set(added.map((c) => c.slug));
    return [...merged].sort((a, b) => {
      const aCloud = cloudSlugs.has(a.slug) ? 1 : 0;
      const bCloud = cloudSlugs.has(b.slug) ? 1 : 0;
      if (aCloud !== bCloud) return bCloud - aCloud;
      if (a.slug === "kailash-avenue") return -1;
      if (b.slug === "kailash-avenue") return 1;
      return 0;
    });
  }, [added, overrides]);

  const statuses = useMemo(() => {
    const uniq = Array.from(new Set(projects.map((p) => p.status).filter(Boolean)));
    return ["All", ...uniq];
  }, [projects]);

  const visibleProjects =
    statusFilter === "All" ? projects : projects.filter((p) => p.status === statusFilter);

  return (
    <>
      <CompactHero
        img={facade}
        eyebrow="Portfolio"
        title="Our Projects"
        sub="Spaces planned with purpose — residential homes and plotted developments across Trichy."
      />

      <section className="border-b border-border bg-sand/20 px-6 py-4 md:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-olive/80">
            <Link to="/" className="eyebrow text-bronze-ink transition hover:text-maroon">
              Home
            </Link>
            <span aria-hidden>/</span>
            <span className="eyebrow text-maroon">Projects</span>
            <span aria-hidden className="mx-1 text-olive/35">
              ·
            </span>
            <span className="tabular-nums text-olive/85">
              {String(visibleProjects.length).padStart(2, "0")}{" "}
              {visibleProjects.length === 1 ? "Development" : "Developments"}
            </span>
          </div>

          {statuses.length > 2 && (
            <div className="flex flex-wrap items-center gap-1 border border-border bg-ivory p-1">
              {statuses.map((st) => {
                const active = statusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`eyebrow whitespace-nowrap px-3 py-1.5 transition-colors duration-200 ${
                      active ? "bg-maroon text-ivory" : "text-olive hover:text-maroon"
                    }`}
                  >
                    {st}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="px-6 py-12 md:px-12 md:py-20">
        {visibleProjects.length === 0 ? (
          <div className="mx-auto max-w-[1440px] border border-dashed border-border bg-ivory px-6 py-20 text-center">
            <h2 className="font-display text-3xl text-olive">Projects coming soon</h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-olive/85 md:text-base">
              New developments are being prepared. Reach out to our team for upcoming residential
              plots and homes in Trichy.
            </p>
            <Link to="/contact" className="btn-lux btn-solid mt-8">
              Talk to us <span className="arrow">→</span>
            </Link>
          </div>
        ) : (
          <div className="mx-auto max-w-[1440px] space-y-10 md:space-y-14">
            {visibleProjects.map((p, i) => {
              const previewFacts = [
                { label: "Location", value: p.address ?? p.loc },
                { label: "Status", value: p.status },
                ...p.facts.slice(0, 2),
              ];
              return (
                <Reveal key={p.slug}>
                  <article className="group grid border border-border bg-ivory shadow-[0_24px_54px_-38px_oklch(0.28_0.1_28/0.35)] transition-[border-color,box-shadow] duration-500 hover:border-maroon/35 md:grid-cols-12 md:items-stretch">
                    <Link
                      to="/projects/$slug"
                      params={{ slug: p.slug }}
                      data-cursor="view"
                      className={`relative block min-h-[250px] overflow-hidden border-b border-border sm:min-h-[340px] md:col-span-7 md:min-h-[440px] md:border-b-0 ${
                        i % 2 ? "md:order-2 md:border-l" : "md:border-r"
                      }`}
                    >
                      <div className="img-reveal lux-media h-full w-full !aspect-auto">
                        <img
                          src={p.img || residences}
                          alt={`${p.name}, ${p.loc}`}
                          loading="lazy"
                          width={1600}
                          height={1008}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div
                        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/45 to-transparent"
                        aria-hidden
                      />
                      <div className="absolute left-4 top-4 z-10 flex flex-wrap gap-2 sm:left-6 sm:top-6">
                        <span className="eyebrow bg-maroon px-3 py-1.5 text-ivory">{p.status}</span>
                        <span className="eyebrow bg-ivory px-3 py-1.5 text-maroon">
                          Project {p.n || String(i + 1).padStart(2, "0")}
                        </span>
                      </div>
                    </Link>

                    <div
                      className={`flex flex-col justify-between p-6 sm:p-8 md:col-span-5 md:p-10 ${
                        i % 2 ? "md:order-1" : ""
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-4">
                          <span className="eyebrow text-bronze-ink">{p.loc}</span>
                          <span className="font-display text-4xl leading-none tabular-nums text-bronze-ink/65 transition-colors duration-300 group-hover:text-maroon md:text-5xl">
                            {p.n || String(i + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <div className="grow-x mt-4 h-[2px] w-16 bg-bronze" style={d(80)} />

                        <h2
                          className="rv mt-5 font-display text-3xl leading-tight text-olive transition-colors duration-300 group-hover:text-maroon md:text-4xl"
                          style={d(110)}
                        >
                          <Link to="/projects/$slug" params={{ slug: p.slug }}>
                            {p.name}
                          </Link>
                        </h2>

                        <p
                          className="rv mt-3 text-sm leading-relaxed text-olive/90 md:text-base"
                          style={d(170)}
                        >
                          {p.line}
                        </p>

                        <dl
                          className="rv mt-6 grid grid-cols-1 border-l border-t border-border sm:grid-cols-2"
                          style={d(220)}
                        >
                          {previewFacts.map((f) => (
                            <div
                              key={f.label}
                              className="border-b border-r border-border bg-sand/15 p-3.5 transition-colors hover:bg-sand/30"
                            >
                              <dt className="eyebrow text-[0.68rem] text-bronze-ink">{f.label}</dt>
                              <dd
                                className={`mt-1 truncate text-sm font-medium ${
                                  f.label === "Status" ? "text-maroon" : "text-olive"
                                }`}
                                title={f.value}
                              >
                                {f.value}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      <div
                        className="rv mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
                        style={d(280)}
                      >
                        <Link
                          to="/projects/$slug"
                          params={{ slug: p.slug }}
                          className="btn-lux btn-solid"
                        >
                          View Overview <span className="arrow">→</span>
                        </Link>
                        <Link
                          to="/contact"
                          className="eyebrow border-b border-maroon/40 pb-1 text-maroon transition hover:border-maroon"
                        >
                          Enquire
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
