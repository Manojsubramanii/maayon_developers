import { Link } from "@tanstack/react-router";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
] as const;

export function Footer() {
  return (
    <footer className="bg-ink px-6 pb-10 pt-16 text-sand md:px-12 md:pt-24">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 md:grid-cols-[2fr_1fr_1fr] md:gap-12">
          <div>
            <div className="logo-mark">
              <p className="font-display text-4xl tracking-[0.22em] text-ivory md:text-6xl md:tracking-[0.24em]">
                MAAYON
              </p>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-sand/90 md:text-base">
              Thoughtfully planned individual homes, residential plots, and apartments across
              Trichy, Tamil Nadu.
            </p>
          </div>
          <div className="space-y-3.5">
            <p className="eyebrow text-bronze">Explore</p>
            {LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="link-lux block w-fit text-sm text-ivory/95 md:text-[0.95rem]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div className="space-y-3.5">
            <p className="eyebrow text-bronze">Visit &amp; Connect</p>
            <p className="text-sm text-ivory/95 md:text-[0.95rem]">
              Tiruchirappalli (Trichy), Tamil Nadu
            </p>
            <a
              href="tel:+919891227010"
              className="link-lux block w-fit text-sm text-sand/90 md:text-[0.95rem]"
            >
              +91 98912 27010
            </a>
            <a
              href="mailto:maayondevelopers@gmail.com"
              className="link-lux block w-fit break-all text-sm text-sand/90 md:text-[0.95rem]"
            >
              maayondevelopers@gmail.com
            </a>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-sand/20 pt-8 text-xs tracking-widest md:mt-16 md:flex-row md:gap-4">
          <span className="text-sand/85">© {new Date().getFullYear()} MAAYON DEVELOPERS</span>
          <span className="text-sand/80">Your happiness ~ Our Growth</span>
        </div>
      </div>
    </footer>
  );
}
