import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Download,
  ExternalLink,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PROJECTS } from "@/data/projects";
import {
  clearOverride,
  deleteEnquiry,
  enquiriesToCsv,
  setOverride,
  signIn,
  signInWithGoogle,
  signOut,
  updateEnquiry,
  useAuth,
  useCloudProjects,
  useEnquiries,
  useIsAdmin,
  useOverrides,
  type Enquiry,
  type EnquiryStatus,
} from "@/lib/admin-store";
import { AddedProjects } from "@/components/admin/ProjectsManager";
import { BannersManager } from "@/components/admin/BannersManager";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin — Maayon Developers" }, { name: "robots", content: "noindex,nofollow" }],
  }),
  component: AdminPage,
});

const STATUSES: { value: EnquiryStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
];

const STATUS_STYLE: Record<EnquiryStatus, string> = {
  new: "bg-maroon text-ivory",
  contacted: "bg-bronze/20 text-olive",
  closed: "bg-olive/10 text-olive/60",
};

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const field =
  "block w-full border border-border bg-ivory px-3.5 py-2.5 text-sm text-olive outline-none transition-colors placeholder:text-olive/45 focus:border-maroon";

/* ---------------- Gate ---------------- */
function AdminPage() {
  const { user, ready } = useAuth();
  const { allowed, checking } = useIsAdmin(user);

  if (!ready || (user && checking)) return <div className="min-h-screen bg-ivory" />;
  if (!user) return <Login />;
  if (!allowed) return <NoAccess email={user.email ?? ""} />;
  return <Dashboard onLogout={() => signOut()} />;
}

function NoAccess({ email }: { email: string }) {
  return (
    <main className="grid min-h-screen place-items-center bg-ivory px-6">
      <div className="w-full max-w-sm border border-border bg-sand/20 p-8">
        <h1 className="font-display text-3xl text-olive">No access</h1>
        <p className="mt-2 text-sm leading-relaxed text-olive/75">
          {email || "This account"} isn&apos;t an authorized admin account. Sign in with an admin
          Google account.
        </p>
        <button
          type="button"
          onClick={() => signOut()}
          className="btn-lux btn-solid mt-6 w-full justify-center"
        >
          Sign out
        </button>
      </div>
    </main>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const googleLogin = async () => {
    setBusy(true);
    setError("");
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      if (code.includes("popup-closed-by-user")) {
        setError("Sign-in window was closed before completing login.");
      } else if (code.includes("popup-blocked")) {
        setError("Pop-up was blocked by your browser. Allow pop-ups and try again.");
      } else {
        setError("Google sign-in failed. Please try again.");
      }
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await signIn(email, password);
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      setError(
        code.includes("too-many-requests")
          ? "Too many attempts. Wait a few minutes and try again."
          : code.includes("network")
            ? "Can't reach the server. Check your connection."
            : code.includes("operation-not-allowed")
              ? "Email/password sign-in is disabled. Please use Google Sign-In above."
              : "That email or password is incorrect.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-ivory px-6 py-12">
      <div className="w-full max-w-sm border border-border bg-sand/20 p-7 sm:p-8">
        <p className="eyebrow text-bronze">Maayon Studio</p>
        <h1 className="mt-2 font-display text-3xl text-olive">Admin Portal</h1>
        <p className="mt-2 text-sm leading-relaxed text-olive/75">
          Sign in to publish projects, manage home page banners, and respond to enquiries.
        </p>

        <button
          type="button"
          onClick={googleLogin}
          disabled={busy}
          className="btn-lux btn-solid mt-6 w-full justify-center disabled:opacity-60"
        >
          {busy ? "Signing in..." : "Sign in with Google"}
        </button>

        {error && (
          <p className="mt-4 text-sm text-maroon" role="alert">
            {error}
          </p>
        )}

        <div className="mt-6 border-t border-border pt-4">
          <button
            type="button"
            onClick={() => setShowEmailForm((s) => !s)}
            className="text-xs font-medium tracking-wide text-olive/70 underline hover:text-maroon"
          >
            {showEmailForm ? "Hide email sign-in" : "Sign in with email & password instead"}
          </button>

          {showEmailForm && (
            <form onSubmit={submit} className="mt-4 space-y-4">
              <label className="block">
                <span className="text-sm text-olive">Email</span>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`${field} mt-1.5`}
                />
              </label>
              <label className="block">
                <span className="text-sm text-olive">Password</span>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${field} mt-1.5`}
                />
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full border border-maroon px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-maroon transition hover:bg-maroon hover:text-ivory disabled:opacity-60"
              >
                {busy ? "Signing in" : "Sign in"}
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <Link to="/" className="text-xs text-olive/70 hover:text-maroon">
            ← Back to main website
          </Link>
        </div>
      </div>
    </main>
  );
}

/* ---------------- Dashboard ---------------- */
function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<"enquiries" | "projects" | "banners">("enquiries");
  const enquiries = useEnquiries(true);
  const newCount = enquiries.filter((e) => e.status === "new").length;
  const added = useCloudProjects();
  const overrides = useOverrides();
  const liveCount = PROJECTS.filter((p) => !overrides[p.slug]?.hidden).length + added.length;

  return (
    <div className="min-h-screen bg-ivory text-olive">
      <header className="border-b border-border bg-ivory">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-5 py-4 md:px-10">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link to="/" className="font-display text-xl tracking-[0.06em] hover:text-maroon">
              Maayon Developers
            </Link>
            <span className="hidden text-sm text-olive/60 sm:inline">Admin</span>
          </div>
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-sm text-olive/80 hover:text-maroon"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">View live site</span>
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 text-sm text-olive/80 hover:text-maroon"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-5 py-8 md:px-10 md:py-12">
        <div className="grid gap-px border border-border bg-border sm:grid-cols-3">
          <Stat label="Total enquiries" value={enquiries.length} />
          <Stat label="Waiting for a reply" value={newCount} highlight={newCount > 0} />
          <Stat label="Live projects" value={liveCount} />
        </div>

        <div
          role="tablist"
          className="mt-10 flex gap-6 overflow-x-auto border-b border-border sm:gap-8"
        >
          {(["enquiries", "projects", "banners"] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={`-mb-px shrink-0 border-b-2 pb-3 font-display text-xl capitalize transition-colors sm:text-2xl ${
                tab === t
                  ? "border-maroon text-maroon"
                  : "border-transparent text-olive/60 hover:text-olive"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {tab === "enquiries" && <Enquiries list={enquiries} />}
          {tab === "projects" && (
            <div className="space-y-14">
              <AddedProjects />
              <div>
                <h3 className="font-display text-2xl">Existing projects</h3>
                <div className="mt-3">
                  <Projects />
                </div>
              </div>
            </div>
          )}
          {tab === "banners" && <BannersManager />}
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="bg-ivory p-5 sm:p-6">
      <p className="text-sm text-olive/70">{label}</p>
      <p
        className={`mt-1 font-display text-4xl sm:text-5xl ${highlight ? "text-maroon" : "text-olive"}`}
      >
        {value}
      </p>
    </div>
  );
}

/* ---------------- Enquiries ---------------- */
function Enquiries({ list }: { list: Enquiry[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | EnquiryStatus>("all");
  const [pendingDelete, setPendingDelete] = useState<Enquiry | null>(null);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.filter(
      (e) =>
        (filter === "all" || e.status === filter) &&
        (!s ||
          [e.name, e.phone, e.email, e.message, e.interest].some((v) =>
            v.toLowerCase().includes(s),
          )),
    );
  }, [list, q, filter]);

  const exportCsv = () => {
    const blob = new Blob([enquiriesToCsv(shown)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `maayon-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    await deleteEnquiry(target.id);
    toast("Enquiry deleted.");
  };

  return (
    <section>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-olive/50" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, phone, email or message"
            className={`${field} pl-10`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(["all", ...STATUSES.map((s) => s.value)] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`border px-3.5 py-2 text-sm capitalize transition-colors ${
                filter === f
                  ? "border-maroon bg-maroon text-ivory"
                  : "border-border text-olive hover:border-olive"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!shown.length}
          className="flex items-center justify-center gap-2 border border-border px-3.5 py-2 text-sm hover:border-olive disabled:opacity-40"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      {shown.length === 0 ? (
        <div className="mt-8 border border-dashed border-border px-6 py-16 text-center">
          <p className="font-display text-2xl">
            {list.length ? "No enquiries match." : "No enquiries yet."}
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-olive/70">
            {list.length
              ? "Clear the search or pick another status."
              : "Enquiries sent from the Contact Us page will appear here in real time."}
          </p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {shown.map((e) => {
            const wa = `https://wa.me/${e.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`;
            return (
              <li key={e.id} className="grid gap-4 py-6 md:grid-cols-[1fr_auto]">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="font-display text-2xl">{e.name}</h3>
                    <span className={`px-2.5 py-0.5 text-xs ${STATUS_STYLE[e.status]}`}>
                      {STATUSES.find((s) => s.value === e.status)?.label}
                    </span>
                    <span className="text-sm text-olive/60">{fmt(e.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-sm text-bronze">{e.interest}</p>
                  <p className="mt-3 max-w-2xl whitespace-pre-wrap break-words text-sm leading-relaxed text-olive/90">
                    {e.message}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    <a
                      href={`tel:${e.phone}`}
                      className="flex items-center gap-1.5 hover:text-maroon"
                    >
                      <Phone className="h-4 w-4" /> {e.phone}
                    </a>
                    <a
                      href={`mailto:${e.email}`}
                      className="flex items-center gap-1.5 break-all hover:text-maroon"
                    >
                      <Mail className="h-4 w-4" /> {e.email}
                    </a>
                    <a
                      href={wa}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 hover:text-maroon"
                    >
                      <MessageCircle className="h-4 w-4" /> WhatsApp
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-2 md:flex-col md:items-end">
                  <select
                    aria-label={`Status for ${e.name}`}
                    value={e.status}
                    onChange={(ev) =>
                      updateEnquiry(e.id, { status: ev.target.value as EnquiryStatus })
                    }
                    className={`${field} w-auto`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(e)}
                    aria-label={`Delete enquiry from ${e.name}`}
                    className="grid h-10 w-10 place-items-center border border-border text-olive/70 hover:border-maroon hover:text-maroon"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete enquiry from {pendingDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-maroon text-ivory hover:bg-olive"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

/* ---------------- Projects ---------------- */
function Projects() {
  const overrides = useOverrides();

  return (
    <section>
      <p className="max-w-2xl text-sm text-olive/75">
        Update the status or summary line shown on the Home and Projects pages, or hide a project
        from the public site. Changes go live for every visitor as soon as you save.
      </p>
      <ul className="mt-6 space-y-6">
        {PROJECTS.map((p) => (
          <ProjectRow
            key={p.slug}
            slug={p.slug}
            name={p.name}
            loc={p.loc}
            baseStatus={p.status}
            baseLine={p.line}
            baseBrochure={p.brochure ?? ""}
            ovr={overrides[p.slug]}
          />
        ))}
      </ul>
    </section>
  );
}

function ProjectRow({
  slug,
  name,
  loc,
  baseStatus,
  baseLine,
  baseBrochure,
  ovr,
}: {
  slug: string;
  name: string;
  loc: string;
  baseStatus: string;
  baseLine: string;
  baseBrochure: string;
  ovr?: { status?: string; line?: string; hidden?: boolean; brochure?: string } | undefined;
}) {
  const resolvedStatus = ovr?.status ?? baseStatus;
  const resolvedLine = ovr?.line ?? baseLine;
  const resolvedBrochure = ovr?.brochure ?? baseBrochure;

  const [status, setStatus] = useState(resolvedStatus);
  const [line, setLine] = useState(resolvedLine);
  const [brochure, setBrochure] = useState(resolvedBrochure);

  useEffect(() => {
    setStatus(resolvedStatus);
    setLine(resolvedLine);
    setBrochure(resolvedBrochure);
  }, [resolvedStatus, resolvedLine, resolvedBrochure]);

  const hidden = !!ovr?.hidden;
  const dirty = status !== resolvedStatus || line !== resolvedLine || brochure !== resolvedBrochure;

  const save = async () => {
    const b = brochure.trim();
    if (b && !/^(\/|https?:\/\/)/.test(b)) {
      toast("The brochure link should start with https:// (or / for a file on this site).");
      return;
    }
    await setOverride(slug, { status: status.trim(), line: line.trim(), brochure: b });
    toast(`${name} saved and updated on the live site.`);
  };
  const reset = async () => {
    await clearOverride(slug);
    setStatus(baseStatus);
    setLine(baseLine);
    setBrochure(baseBrochure);
    toast(`${name} reset to the original details.`);
  };

  return (
    <li className={`border border-border p-5 sm:p-6 ${hidden ? "bg-olive/5" : "bg-sand/20"}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl">{name}</h3>
          <p className="text-sm text-olive/70">{loc}</p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={!hidden}
            onChange={(e) => setOverride(slug, { hidden: !e.target.checked })}
            className="h-4 w-4 accent-[var(--maroon)]"
          />
          Show on public site
        </label>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-[220px_1fr]">
        <label className="block">
          <span className="text-sm">Status</span>
          <input
            maxLength={60}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`${field} mt-1.5`}
          />
        </label>
        <label className="block">
          <span className="text-sm">Summary line</span>
          <textarea
            maxLength={500}
            value={line}
            onChange={(e) => setLine(e.target.value)}
            rows={2}
            className={`${field} mt-1.5 resize-none`}
          />
        </label>
      </div>
      <label className="mt-4 block">
        <span className="text-sm">Brochure link (optional PDF)</span>
        <input
          maxLength={1000}
          value={brochure}
          onChange={(e) => setBrochure(e.target.value)}
          placeholder="https://… or /brochures/name.pdf"
          className={`${field} mt-1.5`}
        />
      </label>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={save}
          disabled={!dirty}
          className="btn-lux btn-solid disabled:opacity-40"
        >
          Save changes
        </button>
        {ovr && (
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 border border-border px-4 py-2.5 text-sm hover:border-olive"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        )}
      </div>
    </li>
  );
}
