"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/admin", "Overview"],
  ["/admin/projects", "Projects"],
  ["/admin/events", "Events"],
  ["/admin/certifications", "Certifications"],
  ["/admin/settings", "Settings"],
] as const;

export default function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/");
  }

  return (
    <header className="glass glass-solid mx-auto mb-8 flex max-w-[1100px] flex-wrap items-center gap-2 px-4 py-3" style={{ borderRadius: 24 }}>
      <nav aria-label="Admin" className="flex flex-1 flex-wrap gap-1">
        {LINKS.map(([href, label]) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10 ${
                active ? "bg-[var(--violet-700)]" : ""
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <Link href="/" className="px-2 text-sm text-[var(--violet-300)] underline">
        View site
      </Link>
      <span className="hidden text-sm text-[var(--text-muted)] md:inline">{email}</span>
      <button onClick={logout} className="btn btn-sm">Log out</button>
    </header>
  );
}
