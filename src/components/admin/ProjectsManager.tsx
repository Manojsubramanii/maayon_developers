import { useState, type ChangeEvent, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PROJECTS } from "@/data/projects";
import { deleteProject, saveProject, useCloudProjects, type CloudProject } from "@/lib/admin-store";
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
import { ImagePicker } from "./ImagePicker";
import { field, slugify } from "./ui";

const STATUSES = ["Ongoing", "Upcoming", "Completed"];
const MAX_PHOTOS = 3;

export function AddedProjects() {
  const list = useCloudProjects();
  const [editing, setEditing] = useState<CloudProject | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<CloudProject | null>(null);
  const taken = [...PROJECTS.map((p) => p.slug), ...list.map((p) => p.slug)];

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    await deleteProject(target.slug);
    toast("Project deleted.");
  };

  if (editing) {
    return (
      <ProjectForm
        key={editing === "new" ? "new" : editing.slug}
        initial={editing === "new" ? null : editing}
        count={list.length}
        taken={taken}
        onClose={() => setEditing(null)}
      />
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl">Added projects</h3>
          <p className="mt-1 text-sm text-olive/70">
            Projects you add here appear on the Home page and Projects page with their own dedicated
            detail page.
          </p>
        </div>
        <button type="button" onClick={() => setEditing("new")} className="btn-lux btn-solid">
          <Plus className="h-4 w-4" /> Add project
        </button>
      </div>

      {list.length === 0 ? (
        <div className="mt-6 border border-dashed border-border px-6 py-12 text-center">
          <p className="font-display text-xl">No added projects yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-olive/70">
            Click Add project to publish a new project with photos and details.
          </p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {list.map((p) => (
            <li key={p.slug} className="flex flex-wrap items-center gap-4 py-4">
              <img
                src={p.img}
                alt={p.name}
                className="h-16 w-24 shrink-0 border border-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-xl">{p.name}</p>
                <p className="text-sm text-olive/70">
                  {p.loc} · {p.status} ·{" "}
                  <a
                    href={`/projects/${p.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-maroon"
                  >
                    View page
                  </a>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(p)}
                  aria-label={`Edit ${p.name}`}
                  className="grid h-10 w-10 place-items-center border border-border hover:border-olive"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(p)}
                  aria-label={`Delete ${p.name}`}
                  className="grid h-10 w-10 place-items-center border border-border text-olive/70 hover:border-maroon hover:text-maroon"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={!!pendingDelete} onOpenChange={(open) => !open && setPendingDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {pendingDelete?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This project will be removed from the Home page and Projects page. This cannot be
              undone.
            </AlertDialogDescription>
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

type Fields = {
  name: string;
  slug: string;
  loc: string;
  status: string;
  tagline: string;
  line: string;
  overview: string;
  address: string;
  mapQuery: string;
  brochure: string;
};

function ProjectForm({
  initial,
  count,
  taken,
  onClose,
}: {
  initial: CloudProject | null;
  count: number;
  taken: string[];
  onClose: () => void;
}) {
  const isNew = !initial;
  const [v, setV] = useState<Fields>({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    loc: initial?.loc ?? "",
    status: initial?.status ?? "Ongoing",
    tagline: initial?.tagline ?? "",
    line: initial?.line ?? "",
    overview: initial?.overview ?? "",
    address: initial?.address ?? "",
    mapQuery: initial?.mapQuery ?? "",
    brochure: initial?.brochure ?? "",
  });
  const [slugTouched, setSlugTouched] = useState(false);
  const [img, setImg] = useState(initial?.img ?? "");
  const [gallery, setGallery] = useState<string[]>(initial?.gallery ?? []);
  const [saving, setSaving] = useState(false);

  const set =
    (k: keyof Fields) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const val = e.target.value;
      setV((s) => ({
        ...s,
        [k]: val,
        ...(k === "name" && isNew && !slugTouched ? { slug: slugify(val) } : {}),
      }));
    };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const slug = v.slug.trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 128) {
      toast("Use lowercase letters, numbers and hyphens for the page address.");
      return;
    }
    if (isNew && taken.includes(slug)) {
      toast("That page address is already used. Pick another.");
      return;
    }
    if (!img) {
      toast("Add a cover image.");
      return;
    }
    const brochure = v.brochure.trim();
    if (brochure && !/^(\/|https?:\/\/)/.test(brochure)) {
      toast("The brochure link should start with https:// (or / for a file on this site).");
      return;
    }
    const project: CloudProject = {
      slug,
      n: initial?.n ?? String(PROJECTS.length + count + 1).padStart(2, "0"),
      name: v.name.trim(),
      loc: v.loc.trim(),
      status: v.status,
      tagline: v.tagline.trim(),
      line: v.line.trim(),
      overview: v.overview.trim(),
      address: v.address.trim(),
      mapQuery: v.mapQuery.trim(),
      brochure,
      img,
      gallery: gallery.filter(Boolean).slice(0, MAX_PHOTOS),
      createdAt: initial?.createdAt ?? Date.now(),
    };
    if (!project.name || !project.loc || !project.tagline || !project.line || !project.overview) {
      toast("Please fill in all required project details.");
      return;
    }
    if (JSON.stringify(project).length > 900_000) {
      toast("The images are too large together. Remove a photo or use a smaller image.");
      return;
    }
    setSaving(true);
    try {
      await saveProject(project);
      toast("Project saved and published to the live site.");
      onClose();
    } catch (err) {
      console.error(err);
      toast("Couldn't save the project. Check that you're signed in as an admin.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6 border border-border bg-sand/20 p-5 md:p-8">
      <h3 className="font-display text-2xl">{isNew ? "Add project" : `Edit ${initial?.name}`}</h3>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm">Project name</span>
          <input
            required
            maxLength={160}
            value={v.name}
            onChange={set("name")}
            className={`${field} mt-1.5`}
          />
        </label>
        <label className="block">
          <span className="text-sm">Page address</span>
          <div className="mt-1.5 flex items-center border border-border bg-ivory focus-within:border-maroon">
            <span className="pl-3.5 text-sm text-olive/60">/projects/</span>
            <input
              required
              maxLength={128}
              disabled={!isNew}
              value={v.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug")(e);
              }}
              className="w-full bg-transparent px-1 py-2.5 text-sm outline-none disabled:opacity-60"
            />
          </div>
        </label>
        <label className="block">
          <span className="text-sm">Location</span>
          <input
            required
            maxLength={160}
            value={v.loc}
            onChange={set("loc")}
            placeholder="e.g. Srirangam, Trichy"
            className={`${field} mt-1.5`}
          />
        </label>
        <label className="block">
          <span className="text-sm">Status</span>
          <select value={v.status} onChange={set("status")} className={`${field} mt-1.5`}>
            {STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="block">
        <span className="text-sm">Tagline (shown on the project page header)</span>
        <input
          required
          maxLength={240}
          value={v.tagline}
          onChange={set("tagline")}
          className={`${field} mt-1.5`}
        />
      </label>
      <label className="block">
        <span className="text-sm">Short summary (shown on the Home &amp; Projects pages)</span>
        <textarea
          required
          maxLength={500}
          rows={2}
          value={v.line}
          onChange={set("line")}
          className={`${field} mt-1.5 resize-none`}
        />
      </label>
      <label className="block">
        <span className="text-sm">Overview</span>
        <textarea
          required
          maxLength={8000}
          rows={5}
          value={v.overview}
          onChange={set("overview")}
          className={`${field} mt-1.5`}
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm">Full address (optional)</span>
          <input
            maxLength={300}
            value={v.address}
            onChange={set("address")}
            className={`${field} mt-1.5`}
          />
        </label>
        <label className="block">
          <span className="text-sm">Map search text (optional)</span>
          <input
            maxLength={300}
            value={v.mapQuery}
            onChange={set("mapQuery")}
            placeholder="Place name, Tiruchirappalli"
            className={`${field} mt-1.5`}
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm">Brochure link (optional PDF)</span>
        <input
          maxLength={1000}
          value={v.brochure}
          onChange={set("brochure")}
          placeholder="https://… link to the brochure PDF"
          className={`${field} mt-1.5`}
        />
        <span className="mt-1 block text-xs text-olive/60">
          Shows a View Brochure button on the project page.
        </span>
      </label>

      <ImagePicker label="Cover image" value={img} onChange={setImg} />

      <div className="space-y-4">
        <p className="text-sm">Photo gallery (optional, up to {MAX_PHOTOS})</p>
        {gallery.map((g, i) => (
          <ImagePicker
            key={i}
            label={`Photo ${i + 1}`}
            value={g}
            maxWidth={1200}
            quality={0.72}
            onChange={(val) => setGallery((cur) => cur.map((x, k) => (k === i ? val : x)))}
            onRemove={() => setGallery((cur) => cur.filter((_, k) => k !== i))}
          />
        ))}
        {gallery.length < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => setGallery((cur) => [...cur, ""])}
            className="border border-border px-3.5 py-2 text-sm hover:border-olive"
          >
            Add photo
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" disabled={saving} className="btn-lux btn-solid disabled:opacity-60">
          {saving ? "Saving" : "Save project"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="border border-border px-4 py-2.5 text-sm hover:border-olive"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
