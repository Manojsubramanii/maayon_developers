import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBanner, saveBanner, useBanners, type Banner } from "@/lib/admin-store";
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
import { field } from "./ui";

export function BannersManager() {
  const list = useBanners();
  const [editing, setEditing] = useState<Banner | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Banner | null>(null);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const target = pendingDelete;
    setPendingDelete(null);
    await deleteBanner(target.id);
    toast("Banner deleted.");
  };

  if (editing) {
    return (
      <BannerForm
        key={editing === "new" ? "new" : editing.id}
        initial={editing === "new" ? null : editing}
        nextOrder={list.length + 1}
        onClose={() => setEditing(null)}
      />
    );
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl">Welcome pop-up banners</h3>
          <p className="mt-1 max-w-xl text-sm text-olive/75">
            Active banners appear once as a welcome pop-up when a visitor enters the website. With
            more than one active banner, visitors can flip through them. Lower order numbers come
            first.
          </p>
        </div>
        <button type="button" onClick={() => setEditing("new")} className="btn-lux btn-solid">
          <Plus className="h-4 w-4" /> Add banner
        </button>
      </div>

      {list.length === 0 ? (
        <div className="mt-6 border border-dashed border-border px-6 py-12 text-center">
          <p className="font-display text-xl">No banners yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-olive/70">
            Add a banner to promote a launch, offer or site visit day.
          </p>
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {list.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-4 py-4">
              <img
                src={b.img}
                alt={b.title}
                className="h-16 w-28 shrink-0 border border-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-xl">{b.title}</p>
                <p className="text-sm text-olive/70">
                  Order {b.order} · {b.active ? "Showing in pop-up" : "Hidden"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={b.active}
                    onChange={(e) =>
                      saveBanner({ ...b, active: e.target.checked }).catch(() =>
                        toast("Couldn't update the banner."),
                      )
                    }
                    className="h-4 w-4 accent-[var(--maroon)]"
                  />
                  Show
                </label>
                <button
                  type="button"
                  onClick={() => setEditing(b)}
                  aria-label={`Edit ${b.title}`}
                  className="grid h-10 w-10 place-items-center border border-border hover:border-olive"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(b)}
                  aria-label={`Delete ${b.title}`}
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
            <AlertDialogTitle>Delete banner &ldquo;{pendingDelete?.title}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This banner will immediately disappear from the welcome pop-up.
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

function BannerForm({
  initial,
  nextOrder,
  onClose,
}: {
  initial: Banner | null;
  nextOrder: number;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [text, setText] = useState(initial?.text ?? "");
  const [img, setImg] = useState(initial?.img ?? "");
  const [linkLabel, setLinkLabel] = useState(initial?.linkLabel ?? "");
  const [linkUrl, setLinkUrl] = useState(initial?.linkUrl ?? "");
  const [order, setOrder] = useState(String(initial?.order ?? nextOrder));
  const [active, setActive] = useState(initial?.active ?? true);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!img) {
      toast("Add a banner image.");
      return;
    }
    const url = linkUrl.trim();
    if (url && !/^(\/|https?:\/\/)/.test(url)) {
      toast("The link should start with / (a page on this site) or https://");
      return;
    }
    const banner: Banner = {
      id: initial?.id ?? crypto.randomUUID(),
      title: title.trim(),
      text: text.trim(),
      img,
      linkLabel: linkLabel.trim(),
      linkUrl: url,
      active,
      order: Math.max(0, Math.min(10000, Number(order) || 0)),
      createdAt: initial?.createdAt ?? Date.now(),
    };
    if (!banner.title) {
      toast("Add a banner headline.");
      return;
    }
    if (JSON.stringify(banner).length > 900_000) {
      toast("That image is too large. Use a smaller one.");
      return;
    }
    setSaving(true);
    try {
      await saveBanner(banner);
      toast("Banner saved and published to the welcome pop-up.");
      onClose();
    } catch (err) {
      console.error(err);
      toast("Couldn't save the banner. Check that you're signed in as an admin.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-6 border border-border bg-sand/20 p-5 md:p-8">
      <h3 className="font-display text-2xl">{initial ? "Edit banner" : "Add banner"}</h3>

      <ImagePicker
        label="Banner image (wide images work best)"
        value={img}
        onChange={setImg}
        maxWidth={1800}
        quality={0.75}
      />

      <label className="block">
        <span className="text-sm">Headline</span>
        <input
          required
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={`${field} mt-1.5`}
        />
      </label>
      <label className="block">
        <span className="text-sm">Supporting text (optional)</span>
        <textarea
          maxLength={600}
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={`${field} mt-1.5 resize-none`}
        />
      </label>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm">Button text (optional)</span>
          <input
            maxLength={80}
            value={linkLabel}
            onChange={(e) => setLinkLabel(e.target.value)}
            placeholder="e.g. Book a site visit"
            className={`${field} mt-1.5`}
          />
        </label>
        <label className="block">
          <span className="text-sm">Button link</span>
          <input
            maxLength={1000}
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="/contact or https://…"
            className={`${field} mt-1.5`}
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-sm">
          Order
          <input
            type="number"
            min={0}
            max={10000}
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className={`${field} w-24`}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="h-4 w-4 accent-[var(--maroon)]"
          />
          Show on the home page
        </label>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button type="submit" disabled={saving} className="btn-lux btn-solid disabled:opacity-60">
          {saving ? "Saving" : "Save banner"}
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
