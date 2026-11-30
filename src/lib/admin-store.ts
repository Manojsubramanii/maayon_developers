import { useEffect, useState } from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from "firebase/auth";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
  type Timestamp,
} from "firebase/firestore";
import { toast } from "sonner";
import { getAuthClient, getDb, handleFirestoreError, OperationType } from "./firebase";

/* ---------- Types ---------- */
export type EnquiryStatus = "new" | "contacted" | "closed";

export type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  interest: string;
  message: string;
  createdAt: string; // ISO
  status: EnquiryStatus;
};

export type ProjectOverride = {
  status?: string;
  line?: string;
  hidden?: boolean;
  brochure?: string;
};
export type Overrides = Record<string, ProjectOverride>;

/* ---------- Enquiries ---------- */
/** Call from the public contact form. Throws on failure so the form can show an error. */
export async function addEnquiry(
  input: Pick<Enquiry, "name" | "phone" | "email" | "interest" | "message">,
) {
  const path = "enquiries";
  try {
    await addDoc(collection(getDb(), path), {
      name: input.name.trim().slice(0, 120),
      phone: input.phone.trim().slice(0, 32),
      email: input.email.trim().slice(0, 160),
      interest: input.interest.trim().slice(0, 100),
      message: input.message.trim().slice(0, 3000),
      status: "new",
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateEnquiry(id: string, patch: Partial<Pick<Enquiry, "status">>) {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(getDb(), "enquiries", id), patch);
  } catch (err) {
    toast("Couldn't save that change. Check your admin permissions and try again.");
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteEnquiry(id: string) {
  const path = `enquiries/${id}`;
  try {
    await deleteDoc(doc(getDb(), "enquiries", id));
  } catch (err) {
    toast("Couldn't delete that enquiry. Check your admin permissions and try again.");
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function enquiriesToCsv(list: Enquiry[]) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const head = ["Date", "Name", "Phone", "Email", "Interest", "Status", "Message"];
  const rows = list.map((e) =>
    [
      new Date(e.createdAt).toLocaleString("en-IN"),
      e.name,
      e.phone,
      e.email,
      e.interest,
      e.status,
      e.message,
    ]
      .map(esc)
      .join(","),
  );
  return [head.join(","), ...rows].join("\n");
}

/* ---------- Project overrides ---------- */
export async function setOverride(slug: string, patch: ProjectOverride) {
  const clean = Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined));
  const path = `projectOverrides/${slug}`;
  try {
    await setDoc(doc(getDb(), "projectOverrides", slug), clean, { merge: true });
  } catch (err) {
    toast("Couldn't save project override. Check your admin permissions and try again.");
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function clearOverride(slug: string) {
  const path = `projectOverrides/${slug}`;
  try {
    await deleteDoc(doc(getDb(), "projectOverrides", slug));
  } catch (err) {
    toast("Couldn't reset project override. Check your admin permissions and try again.");
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

/** Merge saved admin edits into the base project list. */
export function applyOverrides<
  T extends { slug: string; status: string; line: string; brochure?: string | undefined },
>(projects: readonly T[], overrides: Overrides): T[] {
  return projects
    .filter((p) => !overrides[p.slug]?.hidden)
    .map((p) => ({
      ...p,
      status: overrides[p.slug]?.status || p.status,
      line: overrides[p.slug]?.line || p.line,
      brochure: overrides[p.slug]?.brochure || p.brochure,
    }));
}

/* ---------- Live hooks ---------- */
export function useEnquiries(enabled = true) {
  const [list, setList] = useState<Enquiry[]>([]);
  useEffect(() => {
    if (!enabled) return;
    const path = "enquiries";
    const q = query(collection(getDb(), path), orderBy("createdAt", "desc"));
    return onSnapshot(
      q,
      (snap) =>
        setList(
          snap.docs.map((d) => {
            const x = d.data({ serverTimestamps: "estimate" });
            return {
              id: d.id,
              name: String(x["name"] ?? ""),
              phone: String(x["phone"] ?? ""),
              email: String(x["email"] ?? ""),
              interest: String(x["interest"] ?? ""),
              message: String(x["message"] ?? ""),
              status: (x["status"] ?? "new") as EnquiryStatus,
              createdAt: (
                (x["createdAt"] as Timestamp | undefined)?.toDate() ?? new Date()
              ).toISOString(),
            };
          }),
        ),
      (err) => {
        toast("You don't have permission to read enquiries. Sign in with an admin account.");
        console.error(err);
      },
    );
  }, [enabled]);
  return list;
}

/** Public: the Home and Projects pages use this too, so edits go live for every visitor. */
export function useOverrides() {
  const [ovr, setOvr] = useState<Overrides>({});
  useEffect(() => {
    const path = "projectOverrides";
    return onSnapshot(
      collection(getDb(), path),
      (snap) =>
        setOvr(Object.fromEntries(snap.docs.map((d) => [d.id, d.data() as ProjectOverride]))),
      (err) => {
        console.error("Failed to subscribe to projectOverrides:", err);
      },
    );
  }, []);
  return ovr;
}

/* ---------- Auth ---------- */
const DEFAULT_ADMIN_EMAILS = ["manojshivan2003@gmail.com", "maayondevelopers@gmail.com"];

const ENV_ADMIN_EMAILS = ((import.meta.env["VITE_ADMIN_EMAILS"] as string | undefined) ?? "")
  .split(",")
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);

const ADMIN_EMAILS = Array.from(new Set([...DEFAULT_ADMIN_EMAILS, ...ENV_ADMIN_EMAILS]));

export const isAdminEmail = (u: User | null) =>
  !!u?.email && u.emailVerified !== false && ADMIN_EMAILS.includes(u.email.toLowerCase());

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(
    () =>
      onAuthStateChanged(getAuthClient(), (u) => {
        setUser(u);
        setReady(true);
      }),
    [],
  );
  return { user, ready };
}

export function useIsAdmin(user: User | null) {
  const [allowed, setAllowed] = useState(() => isAdminEmail(user));
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!user) {
      setAllowed(false);
      setChecking(false);
      return;
    }
    if (isAdminEmail(user)) {
      setAllowed(true);
      setChecking(false);
      return;
    }
    let active = true;
    setChecking(true);
    getDoc(doc(getDb(), "admins", user.uid))
      .then((snap) => {
        if (active) setAllowed(snap.exists());
      })
      .catch(() => {
        if (active) setAllowed(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  return { allowed, checking };
}

export const signInWithGoogle = () => {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(getAuthClient(), provider);
};

export const signIn = (email: string, password: string) =>
  signInWithEmailAndPassword(getAuthClient(), email.trim(), password);

export const signOut = () => fbSignOut(getAuthClient());

/* ---------- Projects added in the admin ---------- */
export type CloudProject = {
  slug: string; // also the Firestore document id and the page address
  n: string;
  name: string;
  loc: string;
  status: string;
  tagline: string;
  line: string;
  overview: string;
  address: string;
  mapQuery: string;
  brochure: string;
  img: string;
  gallery: string[];
  createdAt: number;
};

const toCloudProject = (id: string, x: DocumentData): CloudProject => ({
  slug: id,
  n: String(x["n"] ?? ""),
  name: String(x["name"] ?? ""),
  loc: String(x["loc"] ?? ""),
  status: String(x["status"] ?? "Ongoing"),
  tagline: String(x["tagline"] ?? ""),
  line: String(x["line"] ?? ""),
  overview: String(x["overview"] ?? ""),
  address: String(x["address"] ?? ""),
  mapQuery: String(x["mapQuery"] ?? ""),
  brochure: String(x["brochure"] ?? ""),
  img: String(x["img"] ?? ""),
  gallery: Array.isArray(x["gallery"]) ? (x["gallery"] as unknown[]).map(String) : [],
  createdAt: Number(x["createdAt"] ?? 0),
});

/** Throws on failure so the form can show a message. */
export async function saveProject(p: CloudProject) {
  const path = `projects/${p.slug}`;
  const payload: CloudProject = {
    slug: p.slug.slice(0, 128),
    n: p.n.slice(0, 16),
    name: p.name.slice(0, 160),
    loc: p.loc.slice(0, 160),
    status: p.status,
    tagline: p.tagline.slice(0, 240),
    line: p.line.slice(0, 500),
    overview: p.overview.slice(0, 8000),
    address: p.address.slice(0, 300),
    mapQuery: p.mapQuery.slice(0, 300),
    brochure: p.brochure.slice(0, 1000),
    img: p.img.slice(0, 900000),
    gallery: p.gallery.slice(0, 3).map((g) => g.slice(0, 900000)),
    createdAt: p.createdAt,
  };
  try {
    await setDoc(doc(getDb(), "projects", p.slug), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteProject(slug: string) {
  const path = `projects/${slug}`;
  try {
    await deleteDoc(doc(getDb(), "projects", slug));
  } catch (err) {
    toast("Couldn't delete project. Check your admin permissions and try again.");
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function useCloudProjects() {
  const [list, setList] = useState<CloudProject[]>([]);
  useEffect(() => {
    const path = "projects";
    return onSnapshot(
      query(collection(getDb(), path), orderBy("createdAt", "asc")),
      (snap) => setList(snap.docs.map((d) => toCloudProject(d.id, d.data()))),
      (err) => {
        console.error("Failed to subscribe to projects:", err);
      },
    );
  }, []);
  return list;
}

export function useCloudProject(slug: string) {
  const [state, setState] = useState<{ project: CloudProject | null; loading: boolean }>({
    project: null,
    loading: true,
  });
  useEffect(() => {
    setState({ project: null, loading: true });
    return onSnapshot(
      doc(getDb(), "projects", slug),
      (snap) =>
        setState({
          project: snap.exists() ? toCloudProject(snap.id, snap.data()) : null,
          loading: false,
        }),
      (err) => {
        console.error("Failed to subscribe to project:", err);
        setState({ project: null, loading: false });
      },
    );
  }, [slug]);
  return state;
}

/* ---------- Banners ---------- */
export type Banner = {
  id: string;
  title: string;
  text: string;
  img: string;
  linkLabel: string;
  linkUrl: string;
  active: boolean;
  order: number;
  createdAt: number;
};

/** Throws on failure so the form can show a message. */
export async function saveBanner(b: Banner) {
  const path = `banners/${b.id}`;
  const data = {
    title: b.title.slice(0, 200),
    text: b.text.slice(0, 600),
    img: b.img.slice(0, 900000),
    linkLabel: b.linkLabel.slice(0, 80),
    linkUrl: b.linkUrl.slice(0, 1000),
    active: Boolean(b.active),
    order: Math.max(0, Math.min(10000, Number(b.order) || 0)),
    createdAt: b.createdAt,
  };
  try {
    await setDoc(doc(getDb(), "banners", b.id), data);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function deleteBanner(id: string) {
  const path = `banners/${id}`;
  try {
    await deleteDoc(doc(getDb(), "banners", id));
  } catch (err) {
    toast("Couldn't delete banner. Check your admin permissions and try again.");
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export function useLiveBanners() {
  const [state, setState] = useState<{ banners: Banner[]; loaded: boolean }>({
    banners: [],
    loaded: false,
  });
  useEffect(() => {
    const path = "banners";
    return onSnapshot(
      collection(getDb(), path),
      (snap) =>
        setState({
          banners: snap.docs
            .map((d): Banner => {
              const x = d.data();
              return {
                id: d.id,
                title: String(x["title"] ?? ""),
                text: String(x["text"] ?? ""),
                img: String(x["img"] ?? ""),
                linkLabel: String(x["linkLabel"] ?? ""),
                linkUrl: String(x["linkUrl"] ?? ""),
                active: x["active"] !== false,
                order: Number(x["order"] ?? 0),
                createdAt: Number(x["createdAt"] ?? 0),
              };
            })
            .sort((a, b) => a.order - b.order || b.createdAt - a.createdAt),
          loaded: true,
        }),
      (err) => {
        console.error("Failed to subscribe to banners:", err);
        setState((cur) => ({ ...cur, loaded: true }));
      },
    );
  }, []);
  return state;
}

export function useBanners() {
  return useLiveBanners().banners;
}
