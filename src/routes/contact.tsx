import { createFileRoute } from "@tanstack/react-router";
import { useState, type CSSProperties, type FormEvent } from "react";
import { Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import courtyard from "@/assets/courtyard.webp";
import { CompactHero } from "@/components/site/CompactHero";
import { Reveal } from "@/components/site/Reveal";
import { addEnquiry } from "@/lib/admin-store";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — Maayon Developers | Trichy Real Estate" },
      {
        name: "description",
        content:
          "Let's talk about your next address. Reach Maayon Developers in Trichy for individual homes, plots, and site visits.",
      },
      { property: "og:title", content: "Contact Maayon Developers" },
      { property: "og:description", content: "Let's talk about your next address in Trichy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Contact,
});

const DETAILS: { icon: LucideIcon; label: string; value: string; href?: string }[] = [
  { icon: Phone, label: "Call", value: "+91 98912 27010", href: "tel:+919891227010" },
  {
    icon: Mail,
    label: "Email",
    value: "maayondevelopers@gmail.com",
    href: "mailto:maayondevelopers@gmail.com",
  },
  { icon: MapPin, label: "Visit", value: "Tiruchirappalli (Trichy), Tamil Nadu" },
];

const INTERESTS = [
  "Buying land",
  "Buying a home",
  "Site visit",
  "Home renovation",
  "Something else",
];

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

const inputCls =
  "mt-2 block w-full border border-border bg-ivory px-4 py-3.5 text-sm text-olive outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-olive/45 focus:border-maroon focus:ring-1 focus:ring-maroon/20 md:text-base";

function Field({
  label,
  name,
  type = "text",
  required = true,
  minLength,
  maxLength,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
}) {
  return (
    <label className="block">
      <span className="eyebrow text-bronze-ink">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        className={inputCls}
      />
    </label>
  );
}

function Contact() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const name = String(f.get("name") ?? "").trim();
    const phone = String(f.get("phone") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const interest = String(f.get("interest") ?? "").trim();
    const message = String(f.get("message") ?? "").trim();

    if (name.length < 1 || phone.length < 5 || email.length < 3 || message.length < 1) {
      toast("Please enter a valid name, phone number (at least 5 digits), email, and details.");
      return;
    }

    setSending(true);
    try {
      await addEnquiry({ name, phone, email, interest, message });
      setSent(true);
      form.reset();
      toast("Thank you. Maayon will be in touch shortly.");
    } catch (err) {
      console.error(err);
      toast("Your enquiry didn't send. Check your connection or call us on +91 98912 27010.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <CompactHero
        img={courtyard}
        eyebrow="Contact Us"
        title="Let's talk about your next address."
        sub="Planning to buy land, build an individual home, or schedule a site visit in Trichy? We'd love to hear from you."
      />

      <section className="px-6 py-14 md:px-12 md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-12 md:grid-cols-12 md:gap-16">
          <Reveal className="md:col-span-5 md:sticky md:top-28 md:self-start">
            <p className="eyebrow rv text-bronze-ink">Direct Channels</p>
            <h2
              className="rv mt-4 font-display text-3xl leading-snug text-olive md:text-4xl"
              style={d(90)}
            >
              Speak directly with our team in Trichy.
            </h2>
            <div className="grow-x mt-5 h-px w-20 bg-bronze" style={d(150)} />
            <p
              className="rv mt-4 text-sm leading-relaxed text-olive/90 md:text-base"
              style={d(200)}
            >
              Share what you are looking for — plot size, home layout, budget, or preferred locality
              — and we will respond within one working day.
            </p>

            <ul className="mt-10 space-y-5 border-t border-border pt-8">
              {DETAILS.map((item, idx) => {
                const Icon = item.icon;
                const inner = (
                  <>
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-maroon/10 text-maroon transition duration-300 group-hover:scale-105 group-hover:bg-maroon group-hover:text-ivory">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 leading-tight transition-transform duration-300 group-hover:translate-x-1">
                      <span className="eyebrow block text-[0.7rem] text-bronze-ink">
                        {item.label}
                      </span>
                      <span className="mt-1 block break-words text-base font-medium text-olive">
                        {item.value}
                      </span>
                    </span>
                  </>
                );
                return (
                  <li key={item.label} className="rv" style={d(260 + idx * 90)}>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="group flex items-center gap-4 transition hover:opacity-90"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="group flex items-center gap-4">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>

          <Reveal className="md:col-span-7">
            <form
              onSubmit={submit}
              className="rv flex flex-col gap-6 border border-border bg-sand/20 p-6 shadow-[0_24px_54px_-38px_oklch(0.28_0.1_28/0.3)] md:p-10"
              style={d(120)}
            >
              <div className="grow-x h-[2px] w-16 bg-bronze" style={d(200)} />
              {sent && (
                <div
                  role="status"
                  className="border border-maroon/25 bg-ivory p-4 text-sm leading-relaxed text-maroon animate-in fade-in slide-in-from-top-2 duration-300"
                >
                  Thank you for your enquiry. Our team will contact you within one working day.
                </div>
              )}

              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Your name" name="name" minLength={1} maxLength={120} />
                <Field label="Phone" name="phone" type="tel" minLength={5} maxLength={32} />
              </div>
              <Field label="Email" name="email" type="email" minLength={3} maxLength={160} />

              <label className="block">
                <span className="eyebrow text-bronze-ink">What is it about</span>
                <select name="interest" defaultValue={INTERESTS[0]} className={inputCls}>
                  {INTERESTS.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="eyebrow text-bronze-ink">Details</span>
                <textarea
                  name="message"
                  rows={4}
                  required
                  minLength={1}
                  maxLength={3000}
                  placeholder="Plot size, budget, location, or anything we should know."
                  className={`${inputCls} resize-none`}
                />
              </label>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="btn-lux btn-solid disabled:opacity-60"
                >
                  {sending ? "Sending" : sent ? "Send Another Enquiry" : "Send Enquiry"}{" "}
                  <span className="arrow">→</span>
                </button>
                <p className="mt-4 text-xs text-olive/75">
                  We usually reply within one working day.
                </p>
              </div>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}
