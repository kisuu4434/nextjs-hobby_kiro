"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Category, Entry } from "@/lib/data";
import { useToast } from "./Toast";

export default function EntryManager({
  category,
  initial,
}: {
  category: Category;
  initial: Entry[];
}) {
  const toast = useToast();
  const [items, setItems] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [toDelete, setToDelete] = useState<Entry | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  async function api(url: string, init: RequestInit) {
    const res = await fetch(url, init);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
    return data;
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= items.length || busy) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const prev = items;
    setItems(next);
    setBusy(true);
    try {
      await api("/api/admin/entries/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, ids: next.map((e) => e.id) }),
      });
      toast("success", "Order saved.");
    } catch (e) {
      setItems(prev);
      toast("error", (e as Error).message);
    }
    setBusy(false);
  }

  async function togglePublished(entry: Entry) {
    setBusy(true);
    const fd = new FormData();
    fd.set("is_published", String(!entry.is_published));
    try {
      await api(`/api/admin/entries/${entry.id}`, { method: "PUT", body: fd });
      setItems((xs) =>
        xs.map((x) => (x.id === entry.id ? { ...x, is_published: !x.is_published } : x)),
      );
      toast("success", entry.is_published ? "Entry hidden." : "Entry published.");
    } catch (e) {
      toast("error", (e as Error).message);
    }
    setBusy(false);
  }

  function askDelete(entry: Entry) {
    setToDelete(entry);
    dialog.current?.showModal();
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await api(`/api/admin/entries/${toDelete.id}`, { method: "DELETE" });
      setItems((xs) => xs.filter((x) => x.id !== toDelete.id));
      toast("success", "Entry deleted.");
    } catch (e) {
      toast("error", (e as Error).message);
    }
    setBusy(false);
    dialog.current?.close();
    setToDelete(null);
  }

  if (items.length === 0) {
    return <p className="glass glass-solid px-6 py-10 text-center text-[var(--text-muted)]">Nothing here yet. Add your first entry.</p>;
  }

  return (
    <>
      <ul className="m-0 grid list-none gap-3 p-0">
        {items.map((e, i) => (
          <li key={e.id} className="glass glass-solid flex flex-wrap items-center gap-4 p-3 sm:p-4" style={{ borderRadius: 20 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={e.thumbnail_url ?? e.image_url}
              alt=""
              width={96}
              height={72}
              className="h-[72px] w-24 rounded-xl object-cover"
            />
            <div className="min-w-[10rem] flex-1">
              <p className="line-clamp-2 font-medium">{e.caption}</p>
              <p className="hint">
                <span
                  className="mr-2 rounded-full border px-2 py-0.5 text-xs"
                  style={{
                    color: e.is_published ? "var(--success)" : "var(--text-muted)",
                    borderColor: "currentColor",
                  }}
                >
                  {e.is_published ? "Published" : "Hidden"}
                </span>
                Updated {new Date(e.updated_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-sm" onClick={() => move(i, -1)} disabled={busy || i === 0} aria-label={`Move up: ${e.caption}`}>↑</button>
              <button className="btn btn-sm" onClick={() => move(i, 1)} disabled={busy || i === items.length - 1} aria-label={`Move down: ${e.caption}`}>↓</button>
              <button className="btn btn-sm" onClick={() => togglePublished(e)} disabled={busy}>
                {e.is_published ? "Hide" : "Publish"}
              </button>
              <Link href={`/admin/entries/${e.id}/edit`} className="btn btn-sm">Edit</Link>
              <button className="btn btn-sm btn-danger" onClick={() => askDelete(e)} disabled={busy}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        onClose={() => setToDelete(null)}
        aria-labelledby="del-title"
        className="glass glass-solid m-auto w-[min(28rem,calc(100vw-2rem))] p-6 text-[var(--text-primary)] backdrop:bg-black/70"
      >
        <h2 id="del-title" className="text-xl font-semibold">Delete this entry?</h2>
        <p className="mt-2 text-[var(--text-muted)]">
          “{toDelete?.caption}” and its photo will be permanently removed.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn" onClick={() => dialog.current?.close()}>Cancel</button>
          <button className="btn btn-danger" onClick={confirmDelete} disabled={busy}>Delete</button>
        </div>
      </dialog>
    </>
  );
}
