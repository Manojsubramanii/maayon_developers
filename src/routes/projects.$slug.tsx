import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  BrickWall,
  Bus,
  ChevronLeft,
  ChevronRight,
  Droplets,
  ExternalLink,
  FileCheck,
  FileText,
  GraduationCap,
  Hospital,
  Landmark,
  MapPin,
  Plane,
  Route as RouteIcon,
  ShieldCheck,
  ShoppingBag,
  TrainFront,
  Trees,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { CompactHero } from "@/components/site/CompactHero";
import { Reveal } from "@/components/site/Reveal";
import { PROJECTS, getProject, type IconKey, type Nearby } from "@/data/projects";
import { applyOverrides, useCloudProject, useCloudProjects, useOverrides } from "@/lib/admin-store";
import { cloudToProject, type Project } from "@/lib/cloud-projects";

const ICONS: Record<IconKey, LucideIcon> = {
  temple: Landmark,
  train: TrainFront,
  bus: Bus,
  hospital: Hospital,
  school: GraduationCap,
  shop: ShoppingBag,
  airport: Plane,
  place: MapPin,
  road: RouteIcon,
  bricks: BrickWall,
  shield: ShieldCheck,
  documents: FileCheck,
  water: Droplets,
  power: Zap,
  green: Trees,
};

const placeQuery = (n: Nearby) => n.query ?? `${n.place}, Tiruchirappalli`;
const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export const Route = createFileRoute("/projects/$slug")({
  loader: ({ params }) => ({ project: getProject(params.slug) ?? null }),
  head: ({ loaderData }) => {
    const p = loaderData?.project;
    const title = p ? `${p.name} — Maayon Developers` : "Project — Maayon Developers";
    const description = p
      ? `${p.name}, ${p.loc}. ${p.tagline}`
      : "A Maayon Developers project in Trichy.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      scripts: p
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Residence",
                name: p.name,
                description: p.overview,
                address: {
                  "@type": "PostalAddress",
                  streetAddress: p.address ?? p.loc,
                  addressLocality: "Tiruchirappalli",
                  addressRegion: "Tamil Nadu",
                  addressCountry: "IN",
                },
              }),
            },
          ]
        : [],
    };
  },
  component: ProjectRoute,
  notFoundComponent: () => (
    <section className="px-6 py-36 text-center">
      <h1 className="font-display text-4xl text-olive">Project not found</h1>
      <Link
        to="/projects"
        className="eyebrow mt-8 inline-block border-b border-maroon pb-1 text-maroon"
      >
        ← Back to projects
      </Link>
    </section>
  ),
});

function NotFoundBlock() {
  return (
    <section className="px-6 py-36 text-center">
      <h1 className="font-display text-4xl text-olive">Project not found</h1>
      <Link
        to="/projects"
        className="eyebrow mt-8 inline-block border-b border-maroon pb-1 text-maroon"
      >
        ← Back to projects
      </Link>
    </section>
  );
}

function ProjectRoute() {
  const { project } = Route.useLoaderData();
  const { slug } = Route.useParams();
  if (project) return <ProjectView p={project} />;
  return <AddedProject slug={slug} />;
}

/** Projects created in the admin are loaded from Firestore. */
function AddedProject({ slug }: { slug: string }) {
  const { project, loading } = useCloudProject(slug);
  if (loading) return <div className="min-h-[70svh]" />;
  if (!project) return <NotFoundBlock />;
  return <ProjectView p={cloudToProject(project)} />;
}

function ProjectView({ p }: { p: Project }) {
  const [focus, setFocus] = useState<Nearby | null>(null);
  const overrides = useOverrides();
  const added = useCloudProjects();
  const status = overrides[p.slug]?.status || p.status;
  const brochure = overrides[p.slug]?.brochure || p.brochure;
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => setFocus(null), [p.slug]);

  const allLiveProjects = applyOverrides([...PROJECTS, ...added.map(cloudToProject)], overrides);
  const currentIdx = allLiveProjects.findIndex((x) => x.slug === p.slug);
  const next =
    allLiveProjects.length > 1
      ? allLiveProjects[(currentIdx >= 0 ? currentIdx + 1 : 0) % allLiveProjects.length]
      : undefined;

  const facts = [
    { label: "Location", value: p.address ?? p.loc },
    { label: "Status", value: status },
    ...p.facts,
  ];
  const glanceFacts = facts.slice(0, 4);
  const nearby = [...p.nearby].sort((a, b) => a.mins - b.mins);
  const hasMap = Boolean(p.mapQuery);
  const hasPhotos = p.gallery.length > 0;
  const showEnquireBand = status === "Ongoing" || status === "Upcoming";
  const paragraphs = p.overview.split("\n\n").filter(Boolean);

  const showOnMap = (n: Nearby) => {
    setFocus((cur) => (cur?.place === n.place ? null : n));
    mapRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <>
      <CompactHero
        img={p.img}
        eyebrow={`Project ${p.n} · ${status}`}
        title={p.name}
        sub={p.tagline}
      />

      {/* CONNECTED BREADCRUMB STRIP */}
      <section className="border-b border-border bg-sand/20 px-6 py-4 md:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs">
            <Link to="/" className="eyebrow text-bronze-ink transition hover:text-maroon">
              Home
            </Link>
            <span aria-hidden className="text-olive/45">
              /
            </span>
            <Link to="/projects" className="eyebrow text-bronze-ink transition hover:text-maroon">
              Projects
            </Link>
            <span aria-hidden className="text-olive/45">
              /
            </span>
            <span className="eyebrow text-maroon">{p.name}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-5">
            {brochure && (
              <a
                href={brochure}
                target="_blank"
                rel="noopener noreferrer"
                className="eyebrow inline-flex items-center gap-1.5 text-olive transition hover:text-maroon"
              >
                <FileText className="h-3.5 w-3.5 text-maroon" /> Brochure
              </a>
            )}
            <Link
              to="/contact"
              className="eyebrow inline-flex items-center gap-2 border-b border-maroon/40 pb-0.5 text-maroon transition hover:border-maroon"
            >
              Schedule Site Visit <span className="arrow">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* AT-A-GLANCE SPECIFICATION STRIP */}
      <section className="border-b border-border bg-ivory px-6 md:px-12">
        <Reveal>
          <dl className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-border border-x border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {glanceFacts.map((f, idx) => (
              <div
                key={f.label}
                className="rv group px-5 py-5 transition-colors duration-300 hover:bg-sand/25 sm:border-b sm:border-border lg:border-b-0 md:px-7 md:py-6"
                style={d(idx * 80)}
              >
                <div
                  className="grow-x mb-3 h-[2px] w-10 bg-bronze transition-all duration-300 group-hover:bg-maroon"
                  style={d(idx * 80 + 60)}
                />
                <dt className="eyebrow text-[0.7rem] text-bronze-ink">{f.label}</dt>
                <dd
                  className={`mt-1.5 text-sm font-semibold leading-snug md:text-base ${
                    f.label === "Status" ? "text-maroon" : "text-olive"
                  }`}
                >
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {/* PROJECT OVERVIEW & FULL SPECIFICATIONS */}
      <section className="px-6 py-12 md:px-12 md:py-20">
        <Reveal>
          <div className="mx-auto grid max-w-[1440px] items-start gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-7">
              <p className="eyebrow rv flex items-center gap-3 text-bronze-ink">
                <span className="h-px w-8 bg-bronze md:w-12" /> Project Overview
              </p>
              <h2 className="display-lg rv mt-4 text-olive" style={d(90)}>
                {p.tagline || p.name}
              </h2>
              <div className="grow-x mt-5 h-px w-24 bg-bronze" style={d(160)} />

              <div className="mt-6 max-w-2xl space-y-5 text-sm leading-relaxed text-olive/90 md:text-base md:leading-relaxed">
                {paragraphs.map((para, idx) => (
                  <p key={para} className="rv" style={d(190 + idx * 70)}>
                    {para}
                  </p>
                ))}
              </div>

              <div
                className="rv mt-9 flex flex-wrap items-center gap-4 border-t border-border pt-7"
                style={d(320)}
              >
                <Link to="/contact" className="btn-lux btn-solid">
                  Enquire About {p.name} <span className="arrow">→</span>
                </Link>
                {brochure && (
                  <>
                    <a
                      href={brochure}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-lux text-maroon"
                    >
                      <FileText className="h-4 w-4" /> View Brochure
                    </a>
                    <a
                      href={brochure}
                      download
                      className="eyebrow border-b border-maroon/40 pb-1 text-maroon transition hover:border-maroon"
                    >
                      Download PDF
                    </a>
                  </>
                )}
              </div>
            </div>

            <aside
              className="rv border border-border bg-sand/20 p-6 sm:p-8 lg:col-span-5"
              style={d(140)}
            >
              <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
                <p className="eyebrow text-bronze-ink">Project Details</p>
                <span className="eyebrow tabular-nums text-maroon">
                  {String(facts.length).padStart(2, "0")} Specs
                </span>
              </div>
              <dl className="divide-y divide-border">
                {facts.map((f) => (
                  <div
                    key={f.label}
                    className="grid grid-cols-[minmax(110px,38%)_1fr] items-baseline gap-4 py-3.5 transition-colors hover:bg-ivory/60"
                  >
                    <dt className="eyebrow text-[0.7rem] text-bronze-ink">{f.label}</dt>
                    <dd
                      className={`text-right text-sm font-medium leading-snug md:text-[0.95rem] ${
                        f.label === "Status" ? "text-maroon" : "text-olive"
                      }`}
                    >
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </Reveal>
      </section>

      {/* EVERYTHING WITHIN REACH */}
      {nearby.length > 0 && (
        <section className="border-t border-border bg-sand/15 px-6 py-12 md:px-12 md:py-16">
          <div className="mx-auto max-w-[1440px]">
            <WithinReach items={nearby} active={focus} onSelect={hasMap ? showOnMap : undefined} />
          </div>
        </section>
      )}

      {/* HIGHLIGHTS & ASSURED CONSTRUCTION MATERIALS */}
      {(p.features.length > 0 || (p.materials && p.materials.length > 0)) && (
        <section className="border-t border-border px-6 py-12 md:px-12 md:py-20">
          <div className="mx-auto max-w-[1440px] space-y-14">
            {p.features.length > 0 && (
              <Reveal>
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
                  <div>
                    <p className="eyebrow rv text-bronze-ink">Highlights</p>
                    <h2
                      className="rv mt-3 font-display text-3xl text-olive md:text-4xl"
                      style={d(80)}
                    >
                      Crafted for comfort and confidence.
                    </h2>
                  </div>
                </div>
                <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {p.features.map((f, idx) => {
                    const Icon = ICONS[f.icon];
                    return (
                      <li
                        key={f.text}
                        className="rv group border border-border bg-ivory p-5 transition-[transform,border-color,background-color] duration-300 hover:-translate-y-0.5 hover:border-maroon/40 hover:bg-sand/25 sm:p-6"
                        style={d(idx * 70)}
                      >
                        <div
                          className="grow-x mb-4 h-[2px] w-10 bg-bronze/75 transition-colors duration-300 group-hover:bg-maroon"
                          style={d(idx * 70 + 50)}
                        />
                        <div className="flex items-start gap-4">
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon/10 text-maroon transition duration-300 group-hover:scale-105 group-hover:bg-maroon group-hover:text-ivory">
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="text-sm font-medium leading-relaxed text-olive md:text-[0.95rem]">
                            {f.text}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            )}

            {p.materials && p.materials.length > 0 && (
              <Reveal>
                <div className="border border-border bg-sand/20 p-6 sm:p-8 md:p-10">
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
                    <div>
                      <p className="eyebrow rv text-bronze-ink">Specifications</p>
                      <h3
                        className="rv mt-2 font-display text-2xl text-olive md:text-3xl"
                        style={d(80)}
                      >
                        Assured Construction Materials
                      </h3>
                    </div>
                    <span className="eyebrow rv text-maroon" style={d(120)}>
                      Built to last
                    </span>
                  </div>
                  <ul className="mt-6 grid gap-x-10 gap-y-4 sm:grid-cols-2">
                    {p.materials.map((m, idx) => (
                      <li
                        key={m}
                        className="rv flex items-baseline gap-3 border-b border-border/60 pb-3 text-sm leading-relaxed text-olive md:text-[0.95rem]"
                        style={d(100 + idx * 55)}
                      >
                        <span className="eyebrow shrink-0 tabular-nums text-bronze-ink">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* GALLERY & MAP */}
      {(hasPhotos || hasMap) && (
        <section className="border-t border-border px-6 py-12 md:px-12 md:py-16">
          <Reveal>
            <div className="mx-auto grid max-w-[1440px] gap-6 md:grid-cols-12 md:items-stretch">
              {hasPhotos && (
                <div className={`rv ${hasMap ? "md:col-span-7" : "md:col-span-12"}`}>
                  <ProjectGallery key={p.slug} images={p.gallery} alt={p.name} />
                </div>
              )}
              {hasMap && (
                <div
                  ref={mapRef}
                  className={`rv scroll-mt-24 ${hasMap && hasPhotos ? "md:col-span-5" : "md:col-span-12"}`}
                  style={d(120)}
                >
                  <MapPanel
                    query={focus ? placeQuery(focus) : p.mapQuery!}
                    directionsTo={p.mapQuery!}
                    focus={focus}
                    onReset={() => setFocus(null)}
                    className={hasPhotos ? "h-80 md:h-full md:min-h-[28rem]" : "h-80 md:h-96"}
                  />
                </div>
              )}
            </div>
          </Reveal>
        </section>
      )}

      {showEnquireBand && (
        <section className="border-t border-border bg-sand/30 px-6 py-14 md:px-12 md:py-20">
          <Reveal>
            <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="rv eyebrow text-bronze-ink">Enquire</p>
                <h2 className="rv mt-3 font-display text-3xl text-olive md:text-5xl" style={d(100)}>
                  Interested in {p.name}?
                </h2>
              </div>
              <div className="rv" style={d(180)}>
                <Link to="/contact" className="btn-lux btn-solid">
                  Talk to Us <span className="arrow">→</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      <section className="border-t border-border px-6 py-8 md:px-12">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <Link
            to="/projects"
            className="eyebrow border-b border-border pb-1 text-bronze-ink transition hover:text-maroon"
          >
            ← All projects
          </Link>
          {next && next.slug !== p.slug && (
            <Link
              to="/projects/$slug"
              params={{ slug: next.slug }}
              data-cursor="view"
              className="group inline-flex items-center gap-3 font-display text-lg text-olive transition hover:text-maroon md:text-2xl"
            >
              Next: {next.name} <span className="arrow">→</span>
            </Link>
          )}
        </div>
      </section>
    </>
  );
}

function ProjectGallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  if (images.length === 0) return null;
  const go = (dir: number) => setIndex((c) => (c + dir + images.length) % images.length);

  return (
    <div
      className="outline-none"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
    >
      <div className="relative overflow-hidden border border-border bg-olive/5">
        <img
          key={index}
          src={images[index]}
          alt={`${alt} — image ${index + 1}`}
          className="h-64 w-full animate-in fade-in object-cover duration-500 sm:h-80 md:h-[28rem]"
        />
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-ivory/90 text-olive shadow transition hover:bg-maroon hover:text-ivory"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-ivory/90 text-olive shadow transition hover:bg-maroon hover:text-ivory"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="absolute bottom-3 right-3 bg-ivory/90 px-3 py-1 text-xs font-semibold tabular-nums text-olive">
              {index + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto">
          {images.map((src, k) => (
            <button
              key={`${src}-${k}`}
              type="button"
              onClick={() => setIndex(k)}
              aria-label={`Show image ${k + 1}`}
              className={`h-16 w-24 shrink-0 overflow-hidden border transition ${
                k === index
                  ? "border-maroon opacity-100"
                  : "border-border opacity-60 hover:opacity-100"
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function WithinReach({
  items,
  active,
  onSelect,
}: {
  items: Nearby[];
  active: Nearby | null;
  onSelect?: ((n: Nearby) => void) | undefined;
}) {
  const [ref, seen] = useInView<HTMLUListElement>();
  const max = Math.max(...items.map((n) => n.mins));

  return (
    <Reveal>
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div>
          <p className="eyebrow rv text-bronze-ink">Connectivity</p>
          <h2 className="rv mt-2 font-display text-3xl text-olive md:text-4xl" style={d(80)}>
            Everything within reach.
          </h2>
        </div>
        {onSelect && (
          <p className="rv text-xs text-olive/80 md:text-sm" style={d(120)}>
            Tap any landmark to highlight it on the map below
          </p>
        )}
      </div>

      <ul ref={ref} className="mt-8 grid border-l border-t border-border bg-ivory sm:grid-cols-2">
        {items.map((n, k) => {
          const Icon = ICONS[n.icon];
          const on = active?.place === n.place;
          return (
            <li key={n.place} className="border-b border-r border-border">
              <button
                type="button"
                disabled={!onSelect}
                onClick={() => onSelect?.(n)}
                className={`group flex w-full items-center gap-4 px-5 py-4 text-left transition-colors disabled:cursor-default sm:px-6 sm:py-5 ${
                  on ? "bg-maroon/5" : "hover:bg-sand/25"
                }`}
              >
                <span
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition duration-300 ${
                    on
                      ? "border-maroon bg-maroon text-ivory"
                      : "border-border text-bronze-ink group-hover:border-maroon group-hover:text-maroon"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm font-medium text-olive md:text-base">
                      {n.place}
                    </span>
                    <span className="shrink-0 font-display text-2xl leading-none tabular-nums text-maroon">
                      {n.mins}
                      <span className="ml-1 font-sans text-xs text-olive/75">min</span>
                    </span>
                  </span>
                  <span className="mt-2.5 block h-[3px] overflow-hidden rounded-full bg-border">
                    <span
                      className="block h-full rounded-full bg-bronze transition-[width] duration-1000 ease-out"
                      style={{
                        width: seen ? `${Math.max(12, (n.mins / max) * 100)}%` : "0%",
                        transitionDelay: `${k * 120}ms`,
                      }}
                    />
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Reveal>
  );
}

function MapPanel({
  query,
  directionsTo,
  focus,
  onReset,
  className,
}: {
  query: string;
  directionsTo: string;
  focus: Nearby | null;
  onReset: () => void;
  className: string;
}) {
  const [sat, setSat] = useState(false);
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=${focus ? 14 : 15}&t=${sat ? "k" : "m"}&output=embed`;

  return (
    <div className={`flex flex-col border border-border bg-ivory ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 text-xs">
        <span className="inline-flex min-w-0 items-center gap-2 text-olive">
          <MapPin className="h-4 w-4 shrink-0 text-maroon" />
          {focus ? (
            <>
              <span className="truncate">
                {focus.place} · {focus.mins} min away
              </span>
              <button
                type="button"
                onClick={onReset}
                aria-label="Back to project location"
                className="text-olive/60 transition hover:text-maroon"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            "Project location"
          )}
        </span>

        <div className="flex items-center gap-2">
          <div className="flex border border-border p-0.5">
            {["Map", "Satellite"].map((label, k) => (
              <button
                key={label}
                type="button"
                onClick={() => setSat(k === 1)}
                className={`px-3 py-1 transition-colors ${sat === (k === 1) ? "bg-maroon text-ivory" : "text-olive hover:text-maroon"}`}
              >
                {label}
              </button>
            ))}
          </div>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(directionsTo)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-2 py-1 text-maroon transition hover:underline"
          >
            Directions <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <iframe
        key={src}
        title="Location map"
        src={src}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="w-full flex-1"
      />
    </div>
  );
}

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}
