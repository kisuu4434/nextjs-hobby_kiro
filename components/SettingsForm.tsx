"use client";

import { useState } from "react";
import { useToast } from "./Toast";

export default function SettingsForm(props: { ownerName: string; caption: string }) {
  const toast = useToast();
  const [name, setName] = useState(props.ownerName);
  const [caption, setCaption] = useState(props.caption);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner_name: name, caption }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      toast("success", "Settings saved.");
    } catch (err) {
      setError((err as Error).message);
      toast("error", (err as Error).message);
    }
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="glass glass-solid max-w-xl p-6 sm:p-8">
      <div className="mb-5">
        <label htmlFor="name" className="label">Name (home page heading)</label>
        <input id="name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className="field" required />
      </div>
      <div className="mb-5">
        <label htmlFor="cap" className="label">Caption</label>
        <textarea id="cap" rows={3} value={caption} maxLength={300} onChange={(e) => setCaption(e.target.value)} className="field" required />
      </div>
      <p role="alert" className="error-text mb-3">{error}</p>
      <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>
    </form>
  );
}
