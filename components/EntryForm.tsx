"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SECTIONS } from "@/lib/categories";
import type { Category, Entry } from "@/lib/data";
import { useToast } from "./Toast";

const MAX = 5 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const slugOf = (c: Category) =>
  Object.entries(SECTIONS).find(([, s]) => s.category === c)![0];

export default function EntryForm({
  category,
  entry,
}: {
  category: Category;
  entry?: Entry;
}) {
  const router = useRouter();
  const toast = useToast();
  const [caption, setCaption] = useState(entry?.caption ?? "");
  const [published, setPublished] = useState(entry?.is_published ?? true);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ photo?: string; caption?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  function onFile(f: File | null) {
    setFile(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    if (!f) return;
    if (!TYPES.includes(f.type)) {
      setErrors((e) => ({ ...e, photo: "Photo must be a JPG, PNG or WebP image." }));
      return;
    }
    if (f.size > MAX) {
      setErrors((e) => ({ ...e, photo: "Photo must be 5 MB or smaller." }));
      return;
    }
    setErrors((e) => ({ ...e, photo: undefined }));
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const errs: typeof errors = {};
    if (!entry && !file) errs.photo = errors.photo ?? "Photo is required.";
    if (!caption.trim()) errs.caption = "Caption is required.";
    else if (caption.trim().length > 300) errs.caption = "Caption must be 300 characters or fewer.";
    if (errs.photo || errs.caption) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    const fd = new FormData();
    fd.set("caption", caption);
    fd.set("is_published", String(published));
    if (file) fd.set("photo", file);
    if (!entry) fd.set("category", category);
    try {
      const res = await fetch(entry ? `/api/admin/entries/${entry.id}` : "/api/admin/entries", {
        method: entry ? "PUT" : "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      toast("success", entry ? "Entry updated." : "Entry added.");
      router.push(`/admin/${slugOf(category)}`);
      router.refresh();
    } catch (e) {
      const msg = (e as Error).message;
      setErrors({ form: msg });
      toast("error", msg);
      setBusy(false);
    }
  }

  const shown = preview ?? entry?.image_url;

  return (
    <form onSubmit={onSubmit} className="glass glass-solid max-w-xl p-6 sm:p-8" noValidate>
      <div className="mb-5">
        <label htmlFor="photo" className="label">Photo {entry ? "(leave empty to keep current)" : ""}</label>
        {shown && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="Photo preview" className="mb-3 aspect-[4/3] w-full rounded-2xl object-cover" />
        )}
        <input
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="field"
          aria-describedby="photo-hint photo-err"
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
        />
        <p id="photo-hint" className="hint mt-1">JPG, PNG or WebP, up to 5 MB.</p>
        <p id="photo-err" role="alert" className="error-text">{errors.photo}</p>
      </div>

      <div className="mb-5">
        <label htmlFor="caption" className="label">Caption</label>
        <textarea
          id="caption"
          rows={3}
          maxLength={400}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          className="field"
          aria-describedby="caption-count caption-err"
        />
        <p id="caption-count" className="hint mt-1">{caption.trim().length}/300</p>
        <p id="caption-err" role="alert" className="error-text">{errors.caption}</p>
      </div>

      <label className="mb-6 flex items-center gap-3">
        <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="size-5 accent-[var(--violet-500)]" />
        <span>Published (visible on the home page)</span>
      </label>

      <p role="alert" className="error-text mb-3">{errors.form}</p>
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Saving…" : entry ? "Save changes" : "Add entry"}
        </button>
        <button type="button" className="btn" onClick={() => router.back()} disabled={busy}>Cancel</button>
      </div>
    </form>
  );
}

