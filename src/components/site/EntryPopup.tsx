import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import logoMaroon from "@/assets/logo-maroon.webp";
import { useLiveBanners } from "@/lib/admin-store";

type PopupWindow = Window & {
  __maayonIntro?: boolean;
  __maayonPopupSeen?: boolean;
};

let modulePopupSeen = false;

function hasSeenPopup(): boolean {
  if (modulePopupSeen) return true;
  if (typeof window !== "undefined" && (window as PopupWindow).__maayonPopupSeen) {
    return true;
  }
  return false;
}

function markPopupSeen() {
  modulePopupSeen = true;
  if (typeof window !== "undefined") {
    (window as PopupWindow).__maayonPopupSeen = true;
  }
}

export function EntryPopup() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { banners: allBanners, loaded } = useLiveBanners();
  const banners = allBanners.filter((b) => b.active && b.img);

  const [delayMs] = useState(() =>
    path === "/" && (typeof window === "undefined" || !(window as PopupWindow).__maayonIntro)
      ? 3000
      : 600,
  );
  const [open, setOpen] = useState(false);
  const [timerReady, setTimerReady] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (hasSeenPopup()) return;
    const t = window.setTimeout(() => setTimerReady(true), delayMs);
    return () => window.clearTimeout(t);
  }, [delayMs]);

  useEffect(() => {
    if (!timerReady || hasSeenPopup()) return;
    if (loaded) {
      markPopupSeen();
      setOpen(true);
      return;
    }
    const fallback = window.setTimeout(() => {
      if (!hasSeenPopup()) {
        markPopupSeen();
        setOpen(true);
      }
    }, 900);
    return () => window.clearTimeout(fallback);
  }, [timerReady, loaded]);

  const close = useCallback(() => {
    markPopupSeen();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  if (!open) return null;

  const activeBanner = banners.length > 0 ? banners[index % banners.length] : undefined;

  if (activeBanner) {
    const external = /^https?:\/\//.test(activeBanner.linkUrl);
    const ctaLabel = activeBanner.linkLabel || (activeBanner.linkUrl ? "Explore" : "");

    return (
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/70 p-4 backdrop-blur-sm animate-in fade-in duration-300 sm:p-6"
        onClick={close}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeBanner.title}
          className="relative max-h-[90svh] w-full max-w-lg overflow-y-auto border border-border border-t-4 border-t-bronze bg-ivory text-olive shadow-2xl animate-in zoom-in-95 duration-300"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label="Close announcement"
            onClick={close}
            className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-maroon text-lg leading-none text-ivory shadow-lg transition hover:bg-olive"
          >
            ×
          </button>

          <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-ink">
            <img
              key={activeBanner.id}
              src={activeBanner.img}
              alt={activeBanner.title}
              className="h-full w-full object-cover"
            />
            {banners.length > 1 && (
              <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous announcement"
                  onClick={() => setIndex((c) => (c - 1 + banners.length) % banners.length)}
                  className="grid h-8 w-8 place-items-center bg-ivory/95 text-olive shadow transition hover:bg-maroon hover:text-ivory"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="bg-ivory/95 px-2.5 py-1 text-xs font-semibold tabular-nums text-olive shadow">
                  {String((index % banners.length) + 1).padStart(2, "0")} /{" "}
                  {String(banners.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  aria-label="Next announcement"
                  onClick={() => setIndex((c) => (c + 1) % banners.length)}
                  className="grid h-8 w-8 place-items-center bg-ivory/95 text-olive shadow transition hover:bg-maroon hover:text-ivory"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div className="p-6 sm:p-8">
            <p className="eyebrow text-bronze-ink">Announcement</p>
            <h2 className="mt-2 font-display text-2xl leading-tight text-olive sm:text-3xl">
              {activeBanner.title}
            </h2>
            {activeBanner.text && (
              <p className="mt-3 text-sm leading-relaxed text-olive/90 sm:text-base">
                {activeBanner.text}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-4">
              {activeBanner.linkUrl && ctaLabel ? (
                <>
                  {external ? (
                    <a
                      href={activeBanner.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={close}
                      className="btn-lux btn-solid"
                    >
                      {ctaLabel} <span className="arrow">→</span>
                    </a>
                  ) : (
                    <Link
                      to={activeBanner.linkUrl as "/"}
                      onClick={close}
                      className="btn-lux btn-solid"
                    >
                      {ctaLabel} <span className="arrow">→</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={close}
                    className="eyebrow border-b border-maroon/40 pb-1 text-maroon/90 transition hover:text-maroon"
                  >
                    Close
                  </button>
                </>
              ) : (
                <button type="button" onClick={close} className="btn-lux btn-solid">
                  Continue <span className="arrow">→</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/65 p-5 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={close}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Homes starting from 1,000 square feet"
        className="relative w-full max-w-sm animate-in zoom-in-95 duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative border border-border border-t-4 border-t-bronze bg-ivory p-6 text-maroon shadow-2xl sm:p-8">
          <img
            src={logoMaroon}
            alt=""
            aria-hidden
            width={640}
            height={712}
            className="mb-4 h-8 w-auto sm:mb-5 sm:h-9"
          />
          <p className="eyebrow text-bronze-ink">Starting from</p>
          <p className="mt-2 font-display text-4xl leading-none tabular-nums sm:text-5xl md:text-6xl">
            1,000 sq ft
          </p>
          <div className="my-4 h-px w-full bg-maroon/20 sm:my-5" />
          <p className="text-sm font-medium text-olive md:text-base">
            Home loan assistance available
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4 sm:mt-7 sm:gap-5">
            <Link to="/contact" onClick={close} className="btn-lux btn-solid py-3 text-xs">
              Enquire now <span className="arrow">→</span>
            </Link>
            <button
              type="button"
              onClick={close}
              className="eyebrow border-b border-maroon/40 pb-1 text-maroon/90 transition hover:text-maroon"
            >
              Maybe later
            </button>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close offer"
          onClick={close}
          className="absolute right-2 top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-maroon text-lg leading-none text-ivory shadow-lg transition hover:bg-olive sm:-right-3 sm:-top-3"
        >
          ×
        </button>
      </div>
    </div>
  );
}
