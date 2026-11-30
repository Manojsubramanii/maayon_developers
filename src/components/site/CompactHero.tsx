import type { CSSProperties } from "react";

export function CompactHero({
  img,
  eyebrow,
  title,
  sub,
}: {
  img: string;
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <section className="relative isolate flex min-h-[300px] items-end overflow-hidden bg-ink sm:min-h-[340px] md:min-h-[430px]">
      <img
        src={img}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        style={{
          animation: "hero-zoom 2.8s var(--ease-out-lux) 0.1s both",
          transform: "scale(1.08)",
        }}
      />
      <div className="absolute inset-0 -z-10" style={{ background: "var(--veil-compact)" }} />
      <div className="mx-auto w-full max-w-[1440px] px-6 pb-10 pt-28 text-ivory sm:pb-12 sm:pt-32 md:px-12 md:pb-16 md:pt-40">
        <p
          className="eyebrow hero-fade flex items-center gap-3 text-sand sm:gap-4"
          style={{ "--d": "0.15s" } as CSSProperties}
        >
          <span className="h-px w-8 bg-bronze sm:w-10 md:w-14" />
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl text-balance font-display text-3xl leading-[1.1] text-ivory sm:text-5xl md:text-6xl">
          <span
            className="hero-line block overflow-hidden pb-[0.08em]"
            style={{ "--d": "0.28s" } as CSSProperties}
          >
            <span>{title}</span>
          </span>
        </h1>
        {sub && (
          <p
            className="hero-fade mt-4 max-w-2xl text-sm leading-relaxed text-ivory/90 sm:text-base md:text-lg"
            style={{ "--d": "0.45s" } as CSSProperties}
          >
            {sub}
          </p>
        )}
      </div>
    </section>
  );
}
