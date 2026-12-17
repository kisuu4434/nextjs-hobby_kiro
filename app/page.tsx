import { SECTIONS, getSettings, listEntries } from "@/lib/data";
import type { Entry } from "@/lib/data";

// Always read fresh from the database so dashboard changes show on refresh.
export const dynamic = "force-dynamic";

const ORDER = ["projects", "events", "certifications"] as const;

function Card({ entry, priority }: { entry: Entry; priority: boolean }) {
  const alt = entry.image_alt || entry.caption;
  return (
    <li className="reveal">
      <figure className="glass glass-card m-0 h-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={entry.image_url}
          srcSet={
            entry.thumbnail_url
              ? `${entry.thumbnail_url} 480w, ${entry.image_url} 1600w`
              : undefined
          }
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 92vw"
          alt={alt}
          width={1600}
          height={1200}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="block aspect-[4/3] w-full object-cover"
        />
        <figcaption className="p-5 text-[0.98rem] leading-relaxed text-[var(--text-primary)]">
          {entry.caption}
        </figcaption>
      </figure>
    </li>
  );
}

export default async function Home() {
  const [settings, entries] = await Promise.all([
    getSettings(),
    listEntries({}),
  ]);

  return (
    <>
      <nav
        aria-label="Sections"
        className="glass fixed left-1/2 top-4 z-50 flex -translate-x-1/2 gap-1 rounded-full px-2 py-1.5"
        style={{ borderRadius: 9999 }}
      >
        {ORDER.map((key) => (
          <a
            key={key}
            href={`#${key}`}
            className="rounded-full px-3 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-white/10 sm:px-4"
          >
            {SECTIONS[key].title}
          </a>
        ))}
      </nav>

      <main className="mx-auto w-full max-w-[1200px] px-4 pb-16 pt-28 sm:px-6">
        <header className="py-8 text-center sm:py-12">
          <h1 className="gradient-text text-[clamp(2.5rem,8vw,4rem)] font-bold leading-tight tracking-tight">
            {settings.owner_name}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[clamp(1rem,2.4vw,1.25rem)] text-[var(--violet-300)]">
            {settings.caption}
          </p>
        </header>

        {ORDER.map((key, si) => {
          const sec = SECTIONS[key];
          const items = entries.filter((e) => e.category === sec.category);
          return (
            <section
              key={key}
              id={key}
              aria-labelledby={`${key}-h`}
              className="pt-14 md:pt-24"
            >
              <h2
                id={`${key}-h`}
                className="mb-8 text-3xl font-bold tracking-tight"
              >
                {sec.title}
              </h2>
              {items.length === 0 ? (
                <p className="glass px-6 py-10 text-center text-[var(--text-muted)]">
                  Nothing here yet
                </p>
              ) : (
                <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((e, i) => (
                    <Card key={e.id} entry={e} priority={si === 0 && i < 2} />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </main>

      <footer className="px-4 pb-10 pt-6 text-center text-sm text-[var(--text-muted)]">
        © {new Date().getFullYear()} {settings.owner_name}
      </footer>
    </>
  );
}
