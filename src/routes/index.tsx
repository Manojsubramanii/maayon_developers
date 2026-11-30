import { createFileRoute, Link, ClientOnly } from "@tanstack/react-router";
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Hammer,
  Home as HomeIcon,
  Map as MapIcon,
  Plus,
  type LucideIcon,
} from "lucide-react";
import hero from "@/assets/hero-villa.webp";
import residences from "@/assets/residences.webp";
import facade from "@/assets/facade-detail.webp";
import logoGold from "@/assets/logo-gold.webp";
import talks from "@/assets/talk.png";
import { Reveal, Lines } from "@/components/site/Reveal";
import { MagneticLink } from "@/components/site/Magnetic";
import { PROJECTS } from "@/data/projects";
import { applyOverrides, useCloudProjects, useOverrides } from "@/lib/admin-store";
import { cloudToProject } from "@/lib/cloud-projects";
import { HOME_FAQ_ITEMS, HOME_FAQ_JSON_LD } from "@/lib/seo";

const Villa3D = lazy(() => import("@/components/site/Villa3D"));

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Maayon Developers — Premium Homes & Residential Plots in Trichy" },
      {
        name: "description",
        content:
          "Maayon Developers crafts thoughtfully planned individual homes from 1,000 sq ft, residential plots, and apartments in Trichy with home loan assistance.",
      },
      { property: "og:title", content: "Maayon Developers — Built With Purpose. Made To Belong." },
      {
        property: "og:description",
        content:
          "Premium homes and land in Trichy, Tamil Nadu. Rooted in legacy, designed for tomorrow.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "preload", as: "image", href: hero, type: "image/webp" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(HOME_FAQ_JSON_LD),
      },
    ],
  }),
  component: Home,
});

type IntroWindow = Window & { __maayonIntro?: boolean };
const v = (o: Record<string, string>) => o as CSSProperties;

function Tag({
  children,
  style,
  dark = false,
}: {
  children: ReactNode;
  style?: CSSProperties;
  dark?: boolean;
}) {
  return (
    <p
      className={`eyebrow rv flex items-center gap-3 md:gap-4 ${dark ? "text-sand" : "text-bronze-ink"}`}
      style={style}
    >
      <span className="h-px w-8 bg-bronze md:w-14" />
      {children}
    </p>
  );
}

const SERVICES: { icon: LucideIcon; label: string; desc: string }[] = [
  {
    icon: HomeIcon,
    label: "Individual Homes",
    desc: "Thoughtfully designed around your family's rhythm, light, and privacy.",
  },
  {
    icon: MapIcon,
    label: "Land Promoting",
    desc: "Clear titles, transparent documentation, and prime locations in Trichy.",
  },
  {
    icon: Hammer,
    label: "Home Renovation",
    desc: "Architectural renewal that brings lasting comfort to existing spaces.",
  },
  {
    icon: Building2,
    label: "Premium Apartments",
    desc: "Modern, well-connected residences crafted for everyday ease.",
  },
];

function Home() {
  const [intro] = useState(
    () => typeof window === "undefined" || !(window as IntroWindow).__maayonIntro,
  );
  const overrides = useOverrides();
  const added = useCloudProjects();

  const liveProjects = useMemo(() => {
    const merged = applyOverrides([...PROJECTS, ...added.map(cloudToProject)], overrides);
    // Show newly added cloud projects and ongoing featured projects first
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

  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const activeFeaturedIndex = liveProjects.length > 0 ? featuredIndex % liveProjects.length : 0;
  const featured = liveProjects[activeFeaturedIndex];

  useEffect(() => {
    (window as IntroWindow).__maayonIntro = true;
  }, []);
  const b = intro ? 1.8 : 0.15;

  return (
    <>
      {intro && (
        <div className="intro" aria-hidden>
          <div className="px-6 text-center">
            <img
              src={logoGold}
              alt=""
              width={640}
              height={712}
              className="mx-auto mb-5 h-16 w-auto md:h-24"
            />
            <p className="intro-logo logo-mark font-display text-3xl md:text-5xl">MAAYON</p>
            <div className="intro-line" />
          </div>
        </div>
      )}

      {/* HERO */}
      <section
        className="relative h-[100svh] min-h-[580px] overflow-hidden bg-ink"
        style={v({ "--h": `${b}s` })}
      >
        <div className="hero-media absolute inset-0">
          <img
            src={hero}
            alt="Maayon residence courtyard at dusk in Trichy"
            width={1920}
            height={1088}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0" style={{ background: "var(--veil)" }} />
        </div>

        <div className="relative mx-auto flex h-full max-w-[1440px] flex-col px-6 pb-12 pt-24 text-ivory sm:pb-14 sm:pt-28 md:px-12 md:pb-20 md:pt-32">
          <div className="flex flex-1 flex-col justify-center">
            <p
              className="eyebrow hero-fade mb-4 flex items-center gap-3 text-sand sm:mb-5 md:gap-4"
              style={v({ "--d": `${b + 0.5}s` })}
            >
              <span className="h-px w-8 bg-bronze md:w-14" /> Maayon Real Estate · Trichy
            </p>
            <h1 className="display-xl max-w-5xl text-ivory">
              {["A Beginning to", "Generations of Happiness"].map((l, i) => (
                <span
                  key={l}
                  className="hero-line block overflow-hidden pb-[0.1em]"
                  style={v({ "--d": `${b + 0.65 + i * 0.16}s` })}
                >
                  <span className="block">{l}</span>
                </span>
              ))}
            </h1>
          </div>

          <div className="mt-6 flex flex-col gap-6 sm:mt-8 sm:gap-8 lg:flex-row lg:items-end lg:justify-between">
            <p
              className="hero-fade flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-sand md:text-base"
              style={v({ "--d": `${b + 1.1}s` })}
            >
              {[
                "Thoughtfully planned homes",
                "Carefully developed spaces",
                "Built for generations.",
              ].map((t, i) => (
                <span key={t} className="flex items-center gap-x-3">
                  {i > 0 && (
                    <span aria-hidden className="hidden h-3.5 w-px bg-bronze sm:inline-block" />
                  )}
                  {t}
                </span>
              ))}
            </p>
            <div
              className="hero-fade flex flex-wrap items-center gap-5"
              style={v({ "--d": `${b + 1.25}s` })}
            >
              <MagneticLink to="/projects" variant="btn-light">
                Explore Projects
              </MagneticLink>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED PROJECT — single focal showcase synced live with Admin */}
      {featured && (
        <section className="flex min-h-[88svh] flex-col px-6 pb-12 pt-16 md:min-h-[96svh] md:px-12 md:pb-16 md:pt-24">
          <Reveal className="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3 md:mb-6 md:pb-4">
              <Tag>Featured Project</Tag>
              <div className="rv flex items-center gap-4" style={v({ "--d": "120ms" })}>
                <Link
                  to="/projects"
                  className="eyebrow hidden border-b border-maroon/40 pb-0.5 text-maroon transition hover:border-maroon sm:inline-block"
                >
                  All Projects →
                </Link>
                {liveProjects.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Previous featured project"
                      onClick={() =>
                        setFeaturedIndex((c) => (c - 1 + liveProjects.length) % liveProjects.length)
                      }
                      className="grid h-9 w-9 place-items-center border border-border text-olive transition hover:border-maroon hover:text-maroon"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next featured project"
                      onClick={() => setFeaturedIndex((c) => (c + 1) % liveProjects.length)}
                      className="grid h-9 w-9 place-items-center border border-border text-olive transition hover:border-maroon hover:text-maroon"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
                <p className="eyebrow tabular-nums text-maroon">
                  {String(activeFeaturedIndex + 1).padStart(2, "0")} /{" "}
                  {String(liveProjects.length).padStart(2, "0")}
                </p>
              </div>
            </div>

            <Link
              to="/projects/$slug"
              params={{ slug: featured.slug }}
              className="group flex min-h-0 flex-1 flex-col"
              data-cursor="view"
            >
              <div className="img-reveal lux-media relative min-h-[250px] flex-1 border border-border !aspect-auto sm:min-h-[340px]">
                <img
                  key={featured.slug}
                  src={featured.img || residences}
                  alt={`${featured.name} by Maayon Developers in ${featured.loc}`}
                  loading="lazy"
                  width={1600}
                  height={1008}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-ink/40 to-transparent"
                  aria-hidden
                />
                <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-2 sm:left-5 sm:top-5 md:left-7 md:top-7">
                  <span className="eyebrow bg-maroon px-3 py-1.5 text-ivory sm:px-3.5">
                    {featured.status}
                  </span>
                  <span className="eyebrow bg-ivory px-3 py-1.5 text-maroon sm:px-3.5">
                    From 1,000 sq ft
                  </span>
                  <span className="eyebrow hidden bg-olive px-3.5 py-1.5 text-ivory sm:inline-block">
                    Home loan assistance
                  </span>
                </div>
              </div>

              <div className="mt-5 grid shrink-0 gap-5 md:mt-6 md:grid-cols-[1fr_auto] md:items-end md:gap-8">
                <div className="shift">
                  <h2 className="display-lg rv text-olive">{featured.name}</h2>
                  <p
                    className="eyebrow rv mt-2.5 inline-block bg-sand px-3 py-1.5 text-maroon md:mt-3"
                    style={v({ "--d": "100ms" })}
                  >
                    {featured.address || featured.loc}
                  </p>
                </div>
                <div className="rv md:text-right" style={v({ "--d": "200ms" })}>
                  <p className="mb-4 line-clamp-2 max-w-md text-sm leading-relaxed text-olive/90 md:mb-5 md:line-clamp-none md:text-base">
                    {featured.line}
                  </p>
                  <span className="btn-lux btn-solid">
                    View Project <span className="arrow">→</span>
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        </section>
      )}

      {/* BRAND STATEMENT */}
      <section className="border-y border-border bg-sand/30 px-6 py-16 md:px-12 md:py-24">
        <Reveal className="mx-auto max-w-[1440px]">
          <Tag>Maayon Philosophy</Tag>
          <h2 className="display-xl mt-6 text-olive md:mt-8">
            <span data-drift="-40" className="block">
              <Lines lines={["A Legacy of Trust"]} />
            </span>
            <span data-drift="40" className="block text-maroon md:pl-[10vw]">
              <Lines lines={["A Pursuit of Excellence."]} start={200} />
            </span>
          </h2>
        </Reveal>
      </section>

      {/* 3D MODEL */}
      <section className="px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 md:grid-cols-12 md:gap-12">
          <Reveal className="md:col-span-4">
            <Tag>Explore in 3D</Tag>
            <h2 className="display-lg rv mt-4 text-olive md:mt-5" style={v({ "--d": "100ms" })}>
              Walk around your future home.
            </h2>
            <p
              className="rv mt-4 text-sm leading-relaxed text-olive/90 md:mt-5 md:text-base"
              style={v({ "--d": "200ms" })}
            >
              Drag or swipe to rotate the interactive architectural model and inspect every
              elevation in day or dusk light.
            </p>
          </Reveal>
          <div
            className="h-[340px] cursor-grab border border-border bg-sand/40 shadow-[var(--shadow-soft)] sm:h-[420px] md:col-span-8 md:h-[520px]"
            aria-label="Interactive 3D model of a Maayon villa"
          >
            <ClientOnly fallback={<div className="h-full w-full bg-sand/40" />}>
              <Suspense fallback={<div className="h-full w-full bg-sand/40" />}>
                <Villa3D />
              </Suspense>
            </ClientOnly>
          </div>
        </div>
      </section>

      {/* OUR SERVICES */}
      <section id="services" className="border-t border-border px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="mb-10 flex flex-col justify-between gap-4 md:mb-12 md:flex-row md:items-end">
            <div>
              <Tag>Our Services</Tag>
              <h2 className="display-lg rv mt-4 text-olive" style={v({ "--d": "100ms" })}>
                Built around how families live.
              </h2>
            </div>
            <p
              className="rv max-w-sm text-sm leading-relaxed text-olive/80 md:text-right md:text-base"
              style={v({ "--d": "180ms" })}
            >
              From cleared land to turnkey homes, every stage is handled under one roof.
            </p>
          </Reveal>
          <div className="grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s, i) => {
              const Icon = s.icon;
              return (
                <Reveal
                  key={s.label}
                  className="group relative flex flex-col justify-between border-b border-r border-border bg-ivory p-6 transition-[transform,background-color,box-shadow] duration-500 ease-[var(--ease-out-lux)] hover:-translate-y-1 hover:bg-sand/35 hover:shadow-[0_20px_44px_-30px_oklch(0.28_0.1_28/0.35)] sm:p-7 md:p-8"
                >
                  <div>
                    <div
                      className="grow-x mb-6 h-[2px] w-full bg-bronze/75 transition-colors duration-500 group-hover:bg-maroon"
                      style={v({ "--d": `${i * 110}ms` })}
                    />
                    <div className="flex items-start justify-between gap-4">
                      <p
                        className="rv font-display text-5xl leading-none tabular-nums text-bronze-ink/70 transition-[transform,color] duration-500 ease-[var(--ease-out-lux)] group-hover:-translate-y-0.5 group-hover:text-maroon sm:text-6xl"
                        style={v({ "--d": `${i * 90}ms` })}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </p>
                      <span
                        className="rv grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border bg-sand/40 text-maroon transition-[transform,background-color,color,border-color] duration-500 ease-[var(--ease-out-lux)] group-hover:scale-110 group-hover:border-maroon group-hover:bg-maroon group-hover:text-ivory"
                        style={v({ "--d": `${i * 90 + 60}ms` })}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                    </div>
                    <h3
                      className="rv mt-6 font-display text-2xl text-maroon transition-transform duration-500 ease-[var(--ease-out-lux)] group-hover:translate-x-1 md:text-3xl"
                      style={v({ "--d": `${i * 90 + 110}ms` })}
                    >
                      {s.label}
                    </h3>
                    <p
                      className="rv mt-3 text-sm leading-relaxed text-olive/90 md:text-base"
                      style={v({ "--d": `${i * 90 + 180}ms` })}
                    >
                      {s.desc}
                    </p>
                  </div>
                  <div className="mt-7 pt-4">
                    <span
                      aria-hidden
                      className="block h-px w-full origin-left scale-x-25 bg-bronze/55 transition-transform duration-500 ease-[var(--ease-out-lux)] group-hover:scale-x-100 group-hover:bg-maroon"
                    />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* NUMBERS */}
      <section className="relative overflow-hidden bg-maroon px-6 py-16 text-ivory md:px-12 md:py-24">
        <img
          src={facade}
          alt=""
          loading="lazy"
          className="absolute right-0 top-0 hidden h-full w-1/3 object-cover opacity-20 md:block"
          data-parallax="0.12"
        />
        <div className="relative mx-auto grid max-w-[1440px] gap-12 md:grid-cols-2 md:gap-20">
          <Reveal>
            <Counter to={50} suffix="+" />
            <div className="grow-x mt-5 h-0.5 w-20 bg-bronze" style={v({ "--d": "250ms" })} />
            <p className="eyebrow rv mt-5 text-sand" style={v({ "--d": "350ms" })}>
              Years of Legacy
            </p>
          </Reveal>
          <Reveal>
            <p className="font-display text-5xl leading-none sm:text-6xl md:text-8xl">
              <Lines lines={["Trusted"]} />
            </p>
            <div className="grow-x mt-5 h-0.5 w-20 bg-bronze" style={v({ "--d": "250ms" })} />
            <p className="eyebrow rv mt-5 text-sand" style={v({ "--d": "350ms" })}>
              By Generations in Trichy
            </p>
          </Reveal>
        </div>
      </section>

      {/* AEO FAQ SECTION */}
      <section className="border-b border-border bg-sand/25 px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-12 md:gap-14">
          <Reveal className="md:col-span-5">
            <Tag>Common Questions</Tag>
            <h2 className="display-lg rv mt-4 text-olive" style={v({ "--d": "100ms" })}>
              Everything you should know before you invest.
            </h2>
            <div className="grow-x mt-6 h-px w-20 bg-bronze" style={v({ "--d": "180ms" })} />
            <p
              className="rv mt-5 max-w-md text-sm leading-relaxed text-olive/85 md:text-base"
              style={v({ "--d": "240ms" })}
            >
              Clear answers on plots, home loan assistance, legal registration, and project
              timelines across Trichy.
            </p>
            <div className="rv mt-7" style={v({ "--d": "300ms" })}>
              <Link
                to="/contact"
                className="eyebrow inline-flex items-center gap-2 border-b border-maroon/50 pb-1 text-maroon transition hover:border-maroon"
              >
                Have another question? Ask our team <span className="arrow">→</span>
              </Link>
            </div>
          </Reveal>

          <Reveal className="md:col-span-7">
            <div className="divide-y divide-border border-y border-border bg-ivory">
              {HOME_FAQ_ITEMS.map((item, i) => {
                const isOpen = openFaq === i;
                return (
                  <div
                    key={item.q}
                    data-open={isOpen}
                    className={`faq-item rv transition-colors duration-300 ${
                      isOpen ? "bg-sand/20" : "hover:bg-sand/15"
                    }`}
                    style={v({ "--d": `${i * 90}ms` })}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq((cur) => (cur === i ? null : i))}
                      className="flex w-full items-start justify-between gap-4 px-5 py-5 text-left transition-colors sm:px-7 sm:py-6"
                    >
                      <span className="flex items-baseline gap-4 sm:gap-5">
                        <span className="eyebrow shrink-0 tabular-nums text-bronze-ink">
                          0{i + 1}
                        </span>
                        <span
                          className={`font-display text-xl leading-snug transition-colors duration-300 md:text-2xl ${
                            isOpen ? "text-maroon" : "text-olive"
                          }`}
                        >
                          {item.q}
                        </span>
                      </span>
                      <span
                        className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-[transform,background-color,color,border-color] duration-300 ${
                          isOpen
                            ? "rotate-45 border-maroon bg-maroon text-ivory"
                            : "border-border text-maroon hover:border-maroon"
                        }`}
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                    <div className="faq-body">
                      <div>
                        <p
                          className={`px-5 pb-6 pl-12 text-sm leading-relaxed text-olive/90 transition-opacity duration-300 sm:px-7 sm:pl-16 md:text-base ${
                            isOpen ? "opacity-100" : "opacity-0"
                          }`}
                        >
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-[1440px] items-center gap-8 md:grid-cols-2 md:gap-14">
          <Reveal>
            <Tag>Start a Conversation</Tag>
            <h2 className="display-lg mt-5 text-olive">
              <Lines lines={["Let's bring your", "dream home to life."]} />
            </h2>
            <p
              className="rv mt-5 text-base font-medium text-maroon md:text-lg"
              style={v({ "--d": "300ms" })}
            >
              Thoughtfully Planned, Carefully Crafted.
            </p>
            <div className="rv mt-8" style={v({ "--d": "420ms" })}>
              <MagneticLink to="/contact" variant="btn-solid">
                Talk to us
              </MagneticLink>
            </div>
          </Reveal>
          <div className="relative h-64 overflow-hidden border border-border shadow-[var(--shadow-soft)] sm:h-80 md:h-[460px]">
            <img
              src={talks}
              alt="Maayon residence courtyard at dusk"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </>
  );
}

function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now(),
          dur = 2000;
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / dur);
          setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <p ref={ref} className="font-display text-6xl leading-none sm:text-7xl md:text-9xl">
      {n}
      {suffix}
    </p>
  );
}
