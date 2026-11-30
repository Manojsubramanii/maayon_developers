import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { compressImage } from "@/lib/image-utils";
import { field } from "./ui";

export function ImagePicker({
  label,
  value,
  onChange,
  onRemove,
  maxWidth = 1600,
  quality = 0.78,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onRemove?: () => void;
  maxWidth?: number;
  quality?: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      onChange(await compressImage(file, maxWidth, quality));
    } catch (e) {
      toast(e instanceof Error ? e.message : "That image couldn't be used.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div>
      <span className="text-sm">{label}</span>
      <div className="mt-1.5 flex flex-wrap items-start gap-4">
        <div className="grid h-28 w-44 shrink-0 place-items-center overflow-hidden border border-dashed border-border bg-ivory">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-6 w-6 text-olive/40" />
          )}
        </div>
        <div className="min-w-[220px] flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => input.current?.click()}
              disabled={busy}
              className="border border-border px-3.5 py-2 text-sm hover:border-olive disabled:opacity-60"
            >
              {busy ? "Processing" : value ? "Replace image" : "Upload image"}
            </button>
            {onRemove && (
              <button
                type="button"
                onClick={onRemove}
                className="border border-border px-3.5 py-2 text-sm hover:border-maroon hover:text-maroon"
              >
                Remove
              </button>
            )}
          </div>
          <input
            type="url"
            placeholder="Or paste an image link (https://…)"
            value={value.startsWith("data:") ? "" : value}
            onChange={(e) => onChange(e.target.value.trim())}
            className={field}
            aria-label={`${label} link`}
          />
          <input
            ref={input}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </div>
      </div>
    </div>
  );
}
