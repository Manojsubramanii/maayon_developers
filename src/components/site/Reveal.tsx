import { useEffect, useRef, type ElementType, type ReactNode, type CSSProperties } from "react";

export function Reveal({
  as: Tag = "div",
  className = "",
  children,
  style,
  threshold = 0.06,
}: {
  as?: ElementType;
  className?: string;
  children: ReactNode;
  style?: CSSProperties;
  threshold?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("is-in");
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          el.classList.add("is-in");
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}

export function Lines({
  lines,
  className = "",
  step = 130,
  start = 0,
}: {
  lines: string[];
  className?: string;
  step?: number;
  start?: number;
}) {
  return (
    <>
      {lines.map((l, i) => (
        <span
          key={l}
          className={`line-mask ${className}`}
          style={{ "--d": `${start + i * step}ms` } as CSSProperties}
        >
          <span>{l}</span>
        </span>
      ))}
    </>
  );
}
