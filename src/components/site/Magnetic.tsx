import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useMagnetic } from "./Motion";

type To = "/" | "/projects" | "/about" | "/contact";

export function MagneticLink({
  to,
  children,
  variant = "",
}: {
  to: To;
  children: ReactNode;
  variant?: string;
}) {
  const ref = useMagnetic<HTMLAnchorElement>();
  return (
    <Link
      ref={ref}
      to={to}
      className={`btn-lux ${variant}`}
      style={{ transition: "transform .5s var(--ease-out-lux), color .55s" }}
    >
      {children} <span className="arrow">→</span>
    </Link>
  );
}
