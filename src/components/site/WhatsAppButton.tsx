import { whatsappLink } from "@/lib/contact";

export function WhatsAppButton() {
  return (
    <>
      <style>{`
        @keyframes wa-ring {
          0% { transform: scale(1); opacity: .5; }
          75%, 100% { transform: scale(1.55); opacity: 0; }
        }
        .wa-ring { animation: wa-ring 2.4s ease-out infinite; }
        @media (prefers-reduced-motion: reduce) { .wa-ring { animation: none; } }
      `}</style>

      <a
        href={whatsappLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Maayon on WhatsApp"
        className="group fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-full border border-ivory/25 bg-maroon py-1.5 pl-1.5 pr-4 text-ivory shadow-[0_14px_34px_-10px_oklch(0.15_0.014_45/0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-olive md:bottom-7 md:right-7 md:gap-3 md:py-2 md:pl-2 md:pr-6"
      >
        <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ivory text-maroon md:h-12 md:w-12">
          <span className="wa-ring absolute inset-0 rounded-full bg-ivory" aria-hidden />
          <svg
            viewBox="0 0 24 24"
            className="relative h-5 w-5 md:h-7 md:w-7"
            fill="currentColor"
            aria-hidden
          >
            <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zm0-21.6C5.5.2.2 5.5.2 12c0 2.1.5 4.1 1.6 5.9L.1 24l6.3-1.6A11.8 11.8 0 0 0 23.8 12C23.8 5.5 18.5.2 12 .2z" />
          </svg>
        </span>
        <span className="flex flex-col leading-tight">
          <span className="text-[10px] text-ivory/75 md:text-[11px]">Chat on</span>
          <span className="text-xs font-semibold tracking-wide sm:text-sm md:text-base">
            WhatsApp
          </span>
        </span>
      </a>
    </>
  );
}
