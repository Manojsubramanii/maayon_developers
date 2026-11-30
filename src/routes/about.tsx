import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  BrickWall,
  ChevronLeft,
  ChevronRight,
  FileCheck,
  Route as RouteIcon,
  ShieldCheck,
  Sprout,
  Handshake,
} from "lucide-react";
import land from "@/assets/land.webp";
import hero from "@/assets/hero-villa.webp";
import journeyLegacy from "@/assets/journey-legacy.png";
import journeyExperience from "@/assets/journey-experience.png";
import journeyTrust from "@/assets/journey-trust.png";
import journeyFuture from "@/assets/journey-future.png";
import venkadaraman from "@/assets/team-venkadaraman.jpg";
import ramakrishnan from "@/assets/team-ramakrishnan.jpg";
import apoorva from "@/assets/team-approva.png";
import { CompactHero } from "@/components/site/CompactHero";
import { Reveal, Lines } from "@/components/site/Reveal";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — Maayon Developers | Real Estate Legacy in Trichy" },
      {
        name: "description",
        content:
          "Learn about Maayon Developers — a journey of learning, building, and growing thoughtfully planned homes and land in Trichy.",
      },
      { property: "og:title", content: "About Maayon Developers" },
      { property: "og:description", content: "A Journey of Learning, Building and Growing." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

/* ---------- Journey content: edit the text here ---------- */
const STEPS = [
  {
    w: "Legacy",
    tag: "Where it began",
    img: journeyLegacy,
    text: "Maayon began with a simple belief from our founder, Mr. Venkadaraman — land and homes should be dealt with honestly and built to last. That belief still guides every project we take up in Trichy.",
  },
  {
    w: "Experience",
    tag: "What we've learned",
    img: journeyExperience,
    text: "Project after project, choosing the right land, planning layouts and building homes has taught us what families truly need: easy access, natural light, sound construction and paperwork that is clear from day one.",
  },
  {
    w: "Trust",
    tag: "What we stand by",
    img: journeyTrust,
    text: "Clear documents, fair terms and straight answers — before the sale and long after handover. We measure our work by whether a family would happily recommend us to the next.",
  },
  {
    w: "The Future",
    tag: "Where we're headed",
    img: journeyFuture,
    text: "With our leadership carrying the founding values forward, we're growing carefully — new layouts and residences across Trichy, planned for sustainable living and value that lasts for generations.",
  },
];

const WHY = [
  {
    icon: FileCheck,
    title: "Clear legal documents",
    text: "Complete paperwork and registrations, explained in plain words before you decide.",
  },
  {
    icon: BrickWall,
    title: "Quality construction",
    text: "High-quality materials and careful execution in every home we build.",
  },
  {
    icon: RouteIcon,
    title: "Thoughtful planning",
    text: "Well-planned roads, layouts and access, designed for everyday living.",
  },
  {
    icon: ShieldCheck,
    title: "Safe surroundings",
    text: "Secure, comfortable neighbourhoods where families feel at home.",
  },
  {
    icon: Handshake,
    title: "Honest dealings",
    text: "Straight answers, fair terms and support that continues after handover.",
  },
  {
    icon: Sprout,
    title: "Long-term value",
    text: "Land and homes planned to hold their worth for generations.",
  },
];

const TEAM = [
  {
    role: "Founder",
    name: "Mr. Venkadaraman",
    img: venkadaraman,
    bio: "Established the foundation of the business with a belief in quality, honest trade and lasting relationships. His vision laid the groundwork for the organisation's journey across generations.",
  },
  {
    role: "Managing Director",
    name: "Mr. Ramakrishnan V",
    img: ramakrishnan,
    bio: "Carrying forward the family's business legacy, he leads the organisation with a focus on business growth, strong relationships and responsible management",
  },
  {
    role: "Chief Operating Officer",
    name: "Ms. Apoorva Ramakrishnan",
    img: apoorva,
    bio: "Secured All India Rank 16 and graduated in Architecture from the School of Planning and Architecture, New Delhi. She now leads the organisation's operations and strategic growth, bringing an architectural perspective, structured thinking and a vision for building the next phase of the business.",
  },
];

function About() {
  return (
    <>
      <CompactHero
        img={land}
        eyebrow="About Maayon"
        title="A Journey of Learning, Building and Growing."
        sub="Rooted in Trichy, guided by trust, craftsmanship, and long-term architectural value."
      />

      <section className="px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 md:grid-cols-12 md:gap-16">
          <Reveal className="md:col-span-5">
            <div className="img-reveal aspect-[4/3] border border-border md:aspect-[4/5]">
              <img
                src={hero}
                alt="Maayon home courtyard"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </Reveal>
          <div className="space-y-12 md:col-span-6 md:col-start-7">
            <Reveal>
              <p className="eyebrow rv text-bronze-ink">Our Story</p>
              <h2
                className="rv mt-4 font-display text-3xl leading-snug text-olive md:text-4xl"
                style={d(100)}
              >
                Built on trust, lasting relationships, and attention to every detail.
              </h2>
              <p className="rv mt-5 text-base leading-relaxed text-olive/90" style={d(180)}>
                At Maayon Developers, these principles guide the way we approach every project 
                from identifying the right opportunities to planning, designing, and execution. We
                believe every development deserves a balance of thoughtful planning and quality
                construction.
              </p>
              <p className="rv mt-4 text-base leading-relaxed text-olive/90" style={d(240)}>
                From efficient use of space and natural light to functionality, material selection,
                and build quality, every detail contributes to spaces that serve their purpose and
                stand the test of time.
              </p>
            </Reveal>
            <Reveal>
              <p className="eyebrow rv text-bronze-ink">Our Approach</p>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {[
                  {
                    title: "Thoughtful planning.",
                    detail: "Layouts shaped around natural light, ventilation, and family flow.",
                  },
                  {
                    title: "Quality execution.",
                    detail: "Tested materials, attentive site supervision, and lasting finishes.",
                  },
                  {
                    title: "Long-term value.",
                    detail: "Clear documentation and neighbourhoods built to appreciate over time.",
                  },
                ].map((item, i) => (
                  <li
                    key={item.title}
                    className="rv group relative px-3 py-5 transition-colors duration-300 hover:bg-sand/30"
                    style={d(120 + i * 110)}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span className="font-display text-2xl text-olive transition-[transform,color] duration-500 ease-[var(--ease-out-lux)] group-hover:translate-x-2 group-hover:text-maroon md:text-3xl">
                        {item.title}
                      </span>
                      <span className="eyebrow shrink-0 tabular-nums text-bronze-ink transition-colors duration-300 group-hover:text-maroon">
                        0{i + 1}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-olive/80 transition-transform duration-500 ease-[var(--ease-out-lux)] group-hover:translate-x-2">
                      {item.detail}
                    </p>
                    <span
                      aria-hidden
                      className="grow-x mt-3 block h-px w-16 bg-bronze/75 transition-colors duration-300 group-hover:bg-maroon"
                      style={d(220 + i * 110)}
                    />
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-maroon px-6 py-20 text-center text-ivory md:px-12 md:py-28">
        <Reveal className="mx-auto max-w-4xl">
          <p className="eyebrow rv text-bronze">Our Belief</p>
          <h2 className="mt-5 font-display text-3xl leading-tight md:text-5xl">
            <Lines
              lines={["Bringing Every Space to Life Through Thoughtful Design."]}
              start={120}
              step={180}
            />
          </h2>
        </Reveal>
      </section>

      <section className="px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-[1440px]">
          <Reveal>
            <p className="eyebrow rv text-bronze-ink">Why Maayon</p>
            <h2 className="display-lg rv mt-4 max-w-2xl text-olive" style={d(100)}>
              What goes into building a place you call home.
            </h2>
          </Reveal>
          <Reveal>
            <ul className="mt-10 grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3 md:mt-14">
              {WHY.map((w, i) => {
                const Icon = w.icon;
                return (
                  <li
                    key={w.title}
                    className="rv group border-b border-r border-border bg-ivory p-7 transition-[transform,background-color,box-shadow] duration-500 ease-[var(--ease-out-lux)] hover:-translate-y-1 hover:bg-sand/35 hover:shadow-[0_18px_40px_-28px_oklch(0.28_0.1_28/0.35)] md:p-8"
                    style={d(i * 80)}
                  >
                    <div
                      className="grow-x mb-5 h-[2px] w-12 bg-bronze/75 transition-colors duration-300 group-hover:bg-maroon"
                      style={d(i * 80 + 70)}
                    />
                    <span className="grid h-12 w-12 place-items-center rounded-full bg-maroon/10 text-maroon transition duration-300 group-hover:scale-110 group-hover:bg-maroon group-hover:text-ivory">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 font-display text-2xl text-olive transition-transform duration-300 group-hover:translate-x-1 group-hover:text-maroon">
                      {w.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-olive/90 md:text-base">
                      {w.text}
                    </p>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="overflow-x-clip border-t border-border px-6 py-16 md:px-12 md:py-24">
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="eyebrow rv text-bronze-ink">Leadership</p>
              <h2 className="display-lg rv mt-4 text-olive" style={d(100)}>
                The people behind Maayon.
              </h2>
            </div>
            <p className="rv max-w-sm text-sm text-olive/80 md:text-right" style={d(160)}>
              Three generations of stewardship guiding every layout, material choice, and handover.
            </p>
          </Reveal>

          <LeadershipShowcase />
        </div>
      </section>

      <Journey />
    </>
  );
}

function LeadershipShowcase() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const dirRef = useRef(1);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const id = window.setInterval(() => {
      setActive((cur) => {
        if (cur >= TEAM.length - 1) dirRef.current = -1;
        else if (cur <= 0) dirRef.current = 1;
        return cur + dirRef.current;
      });
    }, 3200);
    return () => window.clearInterval(id);
  }, [paused]);

  const step = (delta: number) => {
    setActive((cur) => (cur + delta + TEAM.length) % TEAM.length);
  };

  return (
    <div className="mt-10 md:mt-14">
      {/* Mobile / small screens: smooth ping-pong horizontal carousel so every leader glides into view */}
      <div
        className="md:hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <div className="overflow-hidden border border-border bg-sand/20">
          <div
            className="flex transition-transform duration-700 ease-[var(--ease-out-lux)]"
            style={{ transform: `translate3d(-${active * 100}%, 0, 0)` }}
          >
            {TEAM.map((m) => (
              <article
                key={m.role}
                className="flex w-full shrink-0 flex-col px-6 pb-8 pt-8 text-center"
              >
                {/* Rectangular portrait */}
                <div className="mx-auto aspect-[4/5] w-full max-w-[240px] overflow-hidden border border-border bg-ivory">
                  <img
                    src={m.img}
                    alt={`${m.name}, ${m.role}`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <h3 className="mt-6 font-display text-xl text-olive">{m.name}</h3>
                <p className="eyebrow mt-1.5 text-bronze-ink">{m.role}</p>
                <p className="mt-4 text-sm leading-relaxed text-olive/90">{m.bio}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {TEAM.map((m, idx) => (
              <button
                key={m.role}
                type="button"
                aria-label={`View ${m.name}`}
                onClick={() => setActive(idx)}
                className={`h-1.5 transition-all duration-300 ${
                  active === idx ? "w-8 bg-maroon" : "w-3 bg-border hover:bg-bronze"
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous team member"
              onClick={() => step(-1)}
              className="grid h-9 w-9 place-items-center border border-border bg-ivory text-olive transition hover:border-maroon hover:text-maroon"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next team member"
              onClick={() => step(1)}
              className="grid h-9 w-9 place-items-center border border-border bg-ivory text-olive transition hover:border-maroon hover:text-maroon"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Tablet & desktop: all three leaders visible, gliding horizontally and returning smoothly */}
      <div className="hidden overflow-hidden px-4 py-2 md:block">
        <div className="leadership-pingpong mx-auto grid max-w-5xl grid-cols-3 gap-8">
          {TEAM.map((m, i) => (
            <Reveal key={m.role} className="h-full">
              <article
                className="rv group flex h-full flex-col border border-border bg-sand/20 px-7 pb-8 pt-7 text-center transition-[transform,background-color,border-color,box-shadow] duration-500 ease-[var(--ease-out-lux)] hover:-translate-y-1 hover:border-maroon/35 hover:bg-sand/35 hover:shadow-[0_18px_40px_-28px_oklch(0.28_0.1_28/0.35)]"
                style={d(i * 110)}
              >
                {/* Rectangular portrait — the photo zooms gently inside the frame on hover */}
                <div className="aspect-[4/5] w-full overflow-hidden border border-border bg-ivory">
                  <img
                    src={m.img}
                    alt={`${m.name}, ${m.role}`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-[var(--ease-out-lux)] group-hover:scale-105"
                  />
                </div>
                <h3 className="mt-6 font-display text-2xl text-olive transition-colors duration-300 group-hover:text-maroon">
                  {m.name}
                </h3>
                <p className="eyebrow mt-1.5 text-bronze-ink">{m.role}</p>
                <p className="mt-4 text-[0.95rem] leading-relaxed text-olive/90">{m.bio}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   Journey — all four points visible at once, each with picture + text.
   Phone / tablet: vertical timeline whose line fills as you scroll.
   Laptop / desktop: four columns; the line draws left → right and the
   cards rise in one after another.
   ===================================================================== */

const EASE = "var(--ease-out-lux, cubic-bezier(0.22, 1, 0.36, 1))";
const POP = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/** Becomes true once the element scrolls into view (and stays true). */
function useInView<T extends Element>(threshold = 0.2) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, inView]);
  return [ref, inView] as const;
}

function Journey() {
  const [wrapRef, wrapIn] = useInView<HTMLDivElement>(0.25);
  const fillRef = useRef<HTMLSpanElement>(null);

  // Phone / tablet: the vertical line fills in step with the scroll.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = 0;
      const wrap = wrapRef.current;
      const fill = fillRef.current;
      if (!wrap || !fill) return;
      const r = wrap.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.65 - r.top) / (r.height || 1)));
      fill.style.transform = `scaleY(${p})`;
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      cancelAnimationFrame(raf);
    };
  }, [wrapRef]);

  return (
    <section className="border-t border-border bg-ivory px-6 py-16 motion-reduce:[--motion:0] md:px-12 md:py-24">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <Reveal className="md:col-span-7">
            <p className="eyebrow rv text-bronze-ink">Our Journey</p>
            <h2 className="display-lg rv mt-4 text-olive" style={d(100)}>
              Four ideas that carry Maayon forward.
            </h2>
          </Reveal>
          <Reveal className="md:col-span-4 md:col-start-9">
            <p className="rv text-base leading-relaxed text-olive/90" style={d(200)}>
              From the first plot of land to the homes we're planning next — where we started, and
              what we're building toward.
            </p>
          </Reveal>
        </div>

        <div ref={wrapRef} className="relative mt-12 md:mt-16">
          {/* Vertical line — phone / tablet */}
          <span
            aria-hidden
            className="absolute bottom-0 left-[15px] top-0 w-[2px] bg-olive/15 [mask-image:linear-gradient(to_bottom,black_85%,transparent)] lg:hidden"
          >
            <span
              ref={fillRef}
              className="absolute inset-0 origin-top bg-maroon"
              style={{ transform: "scaleY(0)" }}
            />
          </span>

          {/* Horizontal line — laptop / desktop */}
          <span
            aria-hidden
            className="absolute left-0 right-0 top-[15px] hidden h-[2px] bg-olive/15 [mask-image:linear-gradient(to_right,black_88%,transparent)] lg:block"
          >
            <span
              className="absolute inset-0 origin-left bg-maroon"
              style={{
                transform: `scaleX(${wrapIn ? 1 : 0})`,
                transitionProperty: "transform",
                transitionDuration: "calc(1800ms * var(--motion, 1))",
                transitionTimingFunction: EASE,
              }}
            />
          </span>

          <ol className="grid gap-14 lg:grid-cols-4 lg:gap-8">
            {STEPS.map((s, i) => (
              <JourneyStep key={s.w} step={s} index={i} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function JourneyStep({ step, index }: { step: (typeof STEPS)[number]; index: number }) {
  const [ref, inView] = useInView<HTMLLIElement>(0.2);

  // --stagger is 0 on phones (each card animates as you reach it) and
  // 260ms on desktop (all four appear together, cascading left → right).
  const anim = (delay: number, duration = 900, ease = EASE): CSSProperties => ({
    transitionProperty: "transform, opacity, clip-path",
    transitionDuration: `calc(${duration}ms * var(--motion, 1))`,
    transitionDelay: `calc((${delay}ms + ${index} * var(--stagger)) * var(--motion, 1))`,
    transitionTimingFunction: ease,
  });
  const rise = (delay: number, y = 18): CSSProperties => ({
    ...anim(delay),
    opacity: inView ? 1 : 0,
    transform: inView ? "translateY(0)" : `translateY(${y}px)`,
  });

  return (
    <li
      ref={ref}
      className="group relative pl-12 [--stagger:0ms] lg:pl-0 lg:pt-14 lg:[--stagger:260ms]"
    >
      {/* Numbered node with a one-time pulse */}
      <span
        aria-hidden
        className="absolute left-0 top-0 z-10 grid h-8 w-8 place-items-center rounded-full bg-maroon text-ivory ring-4 ring-ivory"
        style={{ ...anim(0, 700, POP), transform: `scale(${inView ? 1 : 0})` }}
      >
        <span
          className="absolute inset-0 rounded-full bg-maroon"
          style={{
            ...anim(500, 1100),
            opacity: inView ? 0 : 0.45,
            transform: `scale(${inView ? 2.6 : 1})`,
          }}
        />
        <span className="relative text-[10px] font-medium tabular-nums tracking-wider">
          0{index + 1}
        </span>
      </span>

      <div className="md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:items-center md:gap-10 lg:block">
        {/* Picture: wipes up from the bottom while settling from a zoom */}
        <div
          className="overflow-hidden border border-border"
          style={{ ...anim(120, 1300), clipPath: inView ? "inset(0 0 0 0)" : "inset(100% 0 0 0)" }}
        >
          <div className="aspect-[16/10] overflow-hidden md:aspect-[4/5]">
            <div className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]">
              <img
                src={step.img}
                alt={`${step.w} — Maayon Developers`}
                loading="lazy"
                className="h-full w-full object-cover"
                style={{ ...anim(120, 1600), transform: inView ? "scale(1)" : "scale(1.18)" }}
              />
            </div>
          </div>
        </div>

        {/* Text */}
        <div className="mt-6 md:mt-0 lg:mt-6">
          <p className="eyebrow text-bronze-ink" style={rise(320, 12)}>
            {step.tag}
          </p>
          <h3 className="mt-2 overflow-hidden pb-1 font-display text-3xl text-olive transition-colors duration-300 group-hover:text-maroon md:text-4xl lg:text-[2rem] xl:text-4xl">
            <span
              className="block"
              style={{
                ...anim(400, 1000),
                transform: inView ? "translateY(0)" : "translateY(110%)",
              }}
            >
              {step.w}
            </span>
          </h3>
          <span
            aria-hidden
            className="mt-4 block h-px w-12 origin-left bg-bronze"
            style={{ ...anim(540), transform: `scaleX(${inView ? 1 : 0})` }}
          />
          <p
            className="mt-4 text-sm leading-relaxed text-olive/90 md:text-base lg:text-sm xl:text-base"
            style={rise(620)}
          >
            {step.text}
          </p>
        </div>
      </div>
    </li>
  );
}