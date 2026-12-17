import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-4">
      <div className="glass max-w-md p-10 text-center">
        <h1 className="gradient-text text-4xl font-bold">Page not found</h1>
        <p className="mt-3 text-[var(--text-muted)]">
          The page you are looking for does not exist.
        </p>
        <Link href="/" className="btn btn-primary mt-6">
          Back home
        </Link>
      </div>
    </main>
  );
}
