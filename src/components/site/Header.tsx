import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";
import logoIvory from "@/assets/logo-ivory.webp";
import logoMaroon from "@/assets/logo-maroon.webp";

const NAV = [
  { to: "/", label: "Home", exact: true },
  { to: "/projects", label: "Projects", exact: false },
  { to: "/about", label: "About Us", exact: false },
  { to: "/contact", label: "Contact Us", exact: false },
] as const;

export function Header() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setOpen(false), [path]);

  const overHero = !scrolled && !open;
  const tone = overHero ? "text-ivory" : "text-olive";

  return (
    <>
      <header
        className={`nav-in fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,padding] duration-700 ${
          overHero
            ? "border-transparent bg-gradient-to-b from-ink/55 via-ink/25 to-transparent py-4 md:py-5"
            : "border-border bg-ivory/95 py-3.5 shadow-[0_8px_30px_-20px_oklch(0.28_0.1_28/0.25)] backdrop-blur-md"
        }`}
        style={
          {
            "--nav-delay":
              path === "/" &&
              !(
                typeof window !== "undefined" &&
                (window as unknown as { __maayonIntro?: boolean }).__maayonIntro
              )
                ? "2.4s"
                : "0s",
          } as CSSProperties
        }
      >
        <div
          className={`mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 md:px-12 ${tone}`}
        >
          <Link
            to="/"
            aria-label="Maayon Developers home"
            className="logo-mark flex shrink-0 items-center gap-3 sm:gap-3.5 md:gap-4"
          >
            <span className="relative -mt-0.5 block h-9 w-8 shrink-0 sm:h-10 sm:w-9 md:-mt-1 md:h-12 md:w-11 xl:h-14 xl:w-12">
              <img
                src={logoIvory}
                alt=""
                width={640}
                height={715}
                className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${
                  overHero ? "opacity-100" : "opacity-0"
                }`}
              />
              <img
                src={logoMaroon}
                alt=""
                width={640}
                height={712}
                className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${
                  overHero ? "opacity-0" : "opacity-100"
                }`}
              />
            </span>
            <span className="font-display whitespace-nowrap text-xl tracking-[0.04em] sm:text-2xl sm:tracking-[0.05em] md:text-[1.9rem] md:tracking-[0.06em] xl:text-[2.15rem]">
              Maayon Developers
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden items-center gap-9 lg:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: n.exact }}
                className="eyebrow link-lux shrink-0 whitespace-nowrap !text-[0.82rem] font-semibold !tracking-[0.18em]"
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <Link
            to="/contact"
            className="eyebrow group hidden shrink-0 items-center gap-2.5 whitespace-nowrap border-b border-current pb-1 !text-[0.82rem] font-semibold !tracking-[0.18em] lg:flex"
          >
            Enquire <span className="arrow">→</span>
          </Link>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="relative h-11 w-11 shrink-0 lg:hidden"
          >
            <span
              className={`absolute left-2 right-2 h-px bg-current transition-transform duration-500 ${
                open ? "top-1/2 rotate-45" : "top-[16px]"
              }`}
            />
            <span
              className={`absolute left-2 right-2 h-px bg-current transition-transform duration-500 ${
                open ? "top-1/2 -rotate-45" : "top-[26px]"
              }`}
            />
          </button>
        </div>
      </header>

      <div
        data-open={open}
        aria-hidden={!open}
        className="menu-panel pointer-events-none invisible fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-ivory px-6 pb-10 pt-24 data-[open=true]:pointer-events-auto data-[open=true]:visible sm:pt-28 lg:hidden"
      >
        <ul className="space-y-4 sm:space-y-5">
          {NAV.map((n, i) => (
            <li key={n.to} style={{ "--i": i } as CSSProperties}>
              <Link
                to={n.to}
                activeOptions={{ exact: n.exact }}
                className="flex items-baseline justify-between border-b border-border pb-3.5 sm:pb-4"
              >
                <span className="font-display text-4xl font-semibold text-olive sm:text-5xl md:text-6xl">
                  {n.label}
                </span>
                <span className="eyebrow tabular-nums !text-[0.85rem] font-semibold text-bronze-ink">
                  0{i + 1}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <ul>
          <li style={{ "--i": 5 } as CSSProperties}>
            <Link
              to="/contact"
              className="btn-lux btn-solid w-full justify-between !text-[0.95rem] font-semibold"
            >
              Enquire <span className="arrow">→</span>
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
}